import type { AgentEventLike } from "../types/agent-events.js";
import { errorMessage } from "../types/agent-events.js";
import type { ClientState } from "../stores/client-state.js";
import { makeId, patchById, upsertById } from "../stores/client-state.js";
import { addSystemMessage, onToolResult, onToolUse, onUsage, resetCurrentTurnUsage, summarizeOutput } from "./toolEventAdapter.js";

export function reduceAgentEvent(state: ClientState, event: AgentEventLike, now = Date.now()): ClientState {
  switch (event.type) {
    case "stream_text":
      return { ...state, runState: "streaming", streamingText: state.streamingText + event.text };
    case "thinking_text":
      return addSystemMessage(state, `Thinking: ${event.text}`, now);
    case "thinking_complete":
      return addSystemMessage(state, `Thinking complete (${event.signature || "no-signature"})`, now);
    case "tool_use":
      return applyDerivedFromToolUse(onToolUse(state, event, now), event, now);
    case "tool_result":
      return applyDerivedFromToolResult(onToolResult(state, event, now), event, now);
    case "usage":
      return onUsage(state, event.usage);
    case "compact":
      return addSystemMessage(state, `Compact: ${event.message}`, now);
    case "retry":
      return addSystemMessage(state, `Retry: ${event.reason} (${Math.round(event.delay / 1000)}s)`, now);
    case "turn_complete":
      return { ...resetCurrentTurnUsage(state), streamingText: "", runState: "completed" };
    case "loop_complete":
      return completeLoop(state, event.stopReason, now);
    case "error":
      return { ...state, runState: "error", error: errorMessage(event.error) };
  }
}

function completeLoop(state: ClientState, stopReason: string, now: number): ClientState {
  const nextMessages = state.streamingText
    ? [
        ...state.messages,
        { id: makeId("msg", `${now}-${state.messages.length}`), role: "assistant" as const, content: state.streamingText, createdAt: now },
      ]
    : state.messages;
  return {
    ...state,
    runState: stopReason === "interrupted" ? "interrupted" : "completed",
    messages: nextMessages,
    streamingText: "",
  };
}

function applyDerivedFromToolUse(
  state: ClientState,
  event: { toolName: string; toolId: string; args: Record<string, unknown> },
  now: number,
): ClientState {
  if (event.toolName === "Bash" && isTestCommand(String(event.args.command ?? ""))) {
    return {
      ...state,
      testResults: upsertById(state.testResults, {
        id: event.toolId,
        command: String(event.args.command ?? ""),
        sourceToolCallId: event.toolId,
        status: "running",
        summary: "Test command is running",
        rawOutput: "",
        startedAt: now,
      }),
    };
  }
  return state;
}

function applyDerivedFromToolResult(
  state: ClientState,
  event: { toolName: string; toolId: string; output: string; isError: boolean; elapsed: number },
  now: number,
): ClientState {
  let next = deriveReadFiles(state, event, now);
  next = deriveTestResult(next, event, now);
  next = deriveCodeGraph(next, event, now);
  next = deriveDiff(next, event, now);
  return next;
}

export function deriveReadFiles(
  state: ClientState,
  event: { toolName: string; toolId: string; output: string; isError: boolean },
  now = Date.now(),
): ClientState {
  const call = state.toolCalls.find((tool) => tool.id === event.toolId);
  const args = call?.argsRaw ?? {};
  if (event.toolName === "ReadFile") {
    const filePath = String(args.file_path ?? "");
    if (!filePath) return state;
    return {
      ...state,
      readFiles: upsertById(state.readFiles, {
        id: `read:${filePath}`,
        path: filePath,
        sourceTool: "ReadFile",
        sourceToolCallId: event.toolId,
        summary: summarizeOutput(event.output),
        status: event.isError ? "error" : "success",
        turnId: call?.turnId ?? "unknown",
        firstSeenAt: now,
      }),
    };
  }

  if (event.toolName === "Glob" || event.toolName === "Grep") {
    const paths = extractFilePaths(event.output).slice(0, 50);
    if (paths.length === 0) return state;
    return {
      ...state,
      readFiles: paths.reduce(
        (items, path) =>
          upsertById(items, {
            id: `${event.toolName.toLowerCase()}:${path}`,
            path,
            sourceTool: event.toolName as "Grep" | "Glob",
            sourceToolCallId: event.toolId,
            matchPattern: String(args.pattern ?? ""),
            summary: event.toolName === "Grep" ? "Search hit" : "Discovered file",
            status: "discovered",
            turnId: call?.turnId ?? "unknown",
            firstSeenAt: now,
          }),
        state.readFiles,
      ),
    };
  }
  return state;
}

export function deriveTestResult(
  state: ClientState,
  event: { toolName: string; toolId: string; output: string; isError: boolean; elapsed: number },
  now = Date.now(),
): ClientState {
  if (event.toolName !== "Bash") return state;
  const call = state.toolCalls.find((tool) => tool.id === event.toolId);
  const command = String(call?.argsRaw.command ?? "");
  if (!isTestCommand(command)) return state;
  return {
    ...state,
    testResults: upsertById(state.testResults, {
      id: event.toolId,
      command,
      sourceToolCallId: event.toolId,
      status: event.isError ? "failed" : inferPassed(event.output),
      summary: summarizeOutput(event.output) || (event.isError ? "Test command failed" : "Test command completed"),
      rawOutput: event.output,
      elapsed: event.elapsed,
      startedAt: call?.createdAt ?? now,
      completedAt: now,
    }),
  };
}

export function deriveCodeGraph(
  state: ClientState,
  event: { toolName: string; toolId: string; output: string; isError: boolean },
  now = Date.now(),
): ClientState {
  const haystack = `${event.toolName}\n${event.output}`.toLowerCase();
  if (!haystack.includes("codegraph") && !haystack.includes("code graph")) return state;
  return {
    ...state,
    codeGraphResults: upsertById(state.codeGraphResults, {
      id: event.toolId,
      sourceToolCallId: event.toolId,
      status: event.isError ? "error" : "success",
      summary: summarizeOutput(event.output) || "CodeGraph result",
      nodes: [],
      edges: [],
      rawOutput: event.output,
      createdAt: now,
    }),
  };
}

export function deriveDiff(
  state: ClientState,
  event: { toolName: string; toolId: string; output: string },
  now = Date.now(),
): ClientState {
  if (!event.output.includes("diff --git") && !event.output.includes("@@")) return state;
  const diff = parseUnifiedDiff(event.output, event.toolId, now);
  return { ...state, diffs: upsertById(state.diffs, diff) };
}

export function parseUnifiedDiff(rawDiff: string, sourceToolCallId = "manual", now = Date.now()) {
  const fileDiffs = [] as Array<{ path: string; lines: string[]; additions: number; deletions: number }>;
  let current: { path: string; lines: string[]; additions: number; deletions: number } | null = null;
  for (const line of rawDiff.split("\n")) {
    if (line.startsWith("diff --git")) {
      if (current) fileDiffs.push(current);
      const parts = line.trim().split(/\s+/);
      const path = (parts[3] ?? parts[2] ?? "unknown").replace(/^b\//, "").replace(/^a\//, "");
      current = { path, lines: [line], additions: 0, deletions: 0 };
      continue;
    }
    if (!current) current = { path: "unknown", lines: [], additions: 0, deletions: 0 };
    current.lines.push(line);
    if (line.startsWith("+") && !line.startsWith("+++")) current.additions++;
    if (line.startsWith("-") && !line.startsWith("---")) current.deletions++;
  }
  if (current) fileDiffs.push(current);
  return {
    id: `diff:${sourceToolCallId}`,
    source: "toolOutput" as const,
    filesChanged: fileDiffs.map((file) => file.path),
    insertions: fileDiffs.reduce((sum, file) => sum + file.additions, 0),
    deletions: fileDiffs.reduce((sum, file) => sum + file.deletions, 0),
    fileDiffs,
    rawDiff,
    relatedToolCallIds: [sourceToolCallId],
    updatedAt: now,
  };
}

export function isTestCommand(command: string): boolean {
  const normalized = command.trim().toLowerCase();
  return /^(bun test|npm test|npm run test|pnpm test|yarn test|go test|pytest|vitest|jest)(\s|$)/.test(normalized);
}

function inferPassed(output: string): "passed" | "unknown" {
  const lower = output.toLowerCase();
  if (lower.includes("fail") || lower.includes("error")) return "unknown";
  return "passed";
}

function extractFilePaths(output: string): string[] {
  const candidates = output.split(/\r?\n/).map((line) => line.trim().split(/[:\t]/)[0]?.trim()).filter(Boolean);
  return [...new Set(candidates.filter((line) => /[\\/]/.test(line) || /\.[a-z0-9]+$/i.test(line)))] as string[];
}
