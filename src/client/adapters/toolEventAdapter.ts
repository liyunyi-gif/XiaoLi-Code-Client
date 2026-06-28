import type { UsageInfoLike } from "../types/view-models.js";
import type { ClientState } from "../stores/client-state.js";
import { patchById, upsertById, makeId } from "../stores/client-state.js";

export function summarizeArgs(args: Record<string, unknown>): string {
  const value = args.command ?? args.file_path ?? args.pattern ?? args.path ?? args.query;
  if (typeof value === "string") return truncate(value, 100);
  const first = Object.entries(args)[0];
  if (!first) return "";
  return truncate(`${first[0]}=${String(first[1])}`, 100);
}

export function summarizeOutput(output: string, max = 240): string {
  return truncate(output.replace(/\s+/g, " ").trim(), max);
}

export function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

export function categorizeTool(toolName: string): "read" | "write" | "command" | "mcp" | "system" | "unknown" {
  if (["ReadFile", "Glob", "Grep", "ToolSearch"].includes(toolName)) return "read";
  if (["WriteFile", "EditFile"].includes(toolName)) return "write";
  if (toolName === "Bash") return "command";
  if (["ExitPlanMode", "AskUserQuestion", "TaskCreate", "TaskGet", "TaskList", "TaskUpdate"].includes(toolName)) return "system";
  if (toolName.includes(":") || toolName.startsWith("mcp__")) return "mcp";
  return "unknown";
}

export function onToolUse(
  state: ClientState,
  event: { toolName: string; toolId: string; args: Record<string, unknown> },
  now = Date.now(),
): ClientState {
  return {
    ...state,
    runState: "tool_running",
    toolCalls: upsertById(state.toolCalls, {
      id: event.toolId,
      toolName: event.toolName,
      category: categorizeTool(event.toolName),
      argsSummary: summarizeArgs(event.args),
      argsRaw: event.args,
      status: "running",
      turnId: currentTurnId(state),
      createdAt: now,
    }),
  };
}

export function onToolResult(
  state: ClientState,
  event: { toolName: string; toolId: string; output: string; isError: boolean; elapsed: number },
  now = Date.now(),
): ClientState {
  const status = event.isError
    ? event.output.toLowerCase().includes("permission denied")
      ? "denied"
      : "error"
    : "success";
  return {
    ...state,
    toolCalls: patchById(state.toolCalls, event.toolId, {
      status,
      outputSummary: summarizeOutput(event.output),
      outputRaw: event.output,
      isError: event.isError,
      elapsed: event.elapsed,
      completedAt: now,
    }),
  };
}

export function onUsage(state: ClientState, usage: UsageInfoLike): ClientState {
  const currentTurnInputTokens = state.tokenUsage.currentTurnInputTokens + usage.inputTokens;
  const currentTurnOutputTokens = state.tokenUsage.currentTurnOutputTokens + usage.outputTokens;
  const currentTurnCacheReadTokens = state.tokenUsage.currentTurnCacheReadTokens + usage.cacheReadInputTokens;
  const currentTurnCacheCreationTokens = state.tokenUsage.currentTurnCacheCreationTokens + usage.cacheCreationInputTokens;
  return {
    ...state,
    tokenUsage: {
      currentTurnInputTokens,
      currentTurnOutputTokens,
      currentTurnCacheReadTokens,
      currentTurnCacheCreationTokens,
      totalInputTokens: state.tokenUsage.totalInputTokens + usage.inputTokens,
      totalOutputTokens: state.tokenUsage.totalOutputTokens + usage.outputTokens,
      totalCacheReadTokens: state.tokenUsage.totalCacheReadTokens + usage.cacheReadInputTokens,
      totalCacheCreationTokens: state.tokenUsage.totalCacheCreationTokens + usage.cacheCreationInputTokens,
    },
  };
}

export function resetCurrentTurnUsage(state: ClientState): ClientState {
  return {
    ...state,
    tokenUsage: {
      ...state.tokenUsage,
      currentTurnInputTokens: 0,
      currentTurnOutputTokens: 0,
      currentTurnCacheReadTokens: 0,
      currentTurnCacheCreationTokens: 0,
    },
  };
}

export function currentTurnId(state: ClientState): string {
  return `turn-${state.messages.length}`;
}

export function addSystemMessage(state: ClientState, content: string, now = Date.now()): ClientState {
  return {
    ...state,
    messages: [
      ...state.messages,
      { id: makeId("msg", `${now}-${state.messages.length}`), role: "system", content, createdAt: now },
    ],
  };
}
