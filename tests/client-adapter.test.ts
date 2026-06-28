import { describe, expect, it } from "bun:test";
import { createInitialClientState } from "../src/client/stores/client-state.js";
import { reduceAgentEvent, parseUnifiedDiff, isTestCommand } from "../src/client/adapters/agentEventAdapter.js";

const NOW = 1_700_000_000_000;

describe("client agent event adapter", () => {
  it("appends stream_text into streamingText and marks streaming", () => {
    const state = reduceAgentEvent(createInitialClientState(), { type: "stream_text", text: "hello" }, NOW);
    expect(state.streamingText).toBe("hello");
    expect(state.runState).toBe("streaming");
  });

  it("creates a running tool call from tool_use", () => {
    const state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "t1", toolName: "ReadFile", args: { file_path: "src/main.tsx" } },
      NOW,
    );
    expect(state.toolCalls).toHaveLength(1);
    expect(state.toolCalls[0].status).toBe("running");
    expect(state.toolCalls[0].category).toBe("read");
    expect(state.toolCalls[0].argsSummary).toBe("src/main.tsx");
  });

  it("updates a tool call from tool_result", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "t1", toolName: "Bash", args: { command: "ls" } },
      NOW,
    );
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "t1", toolName: "Bash", output: "ok", isError: false, elapsed: 0.2 },
      NOW + 1,
    );
    expect(state.toolCalls[0].status).toBe("success");
    expect(state.toolCalls[0].outputSummary).toBe("ok");
    expect(state.toolCalls[0].elapsed).toBe(0.2);
  });

  it("marks permission denied tool results as denied", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "t1", toolName: "Bash", args: { command: "rm file" } },
      NOW,
    );
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "t1", toolName: "Bash", output: "Permission denied by user", isError: true, elapsed: 0 },
      NOW + 1,
    );
    expect(state.toolCalls[0].status).toBe("denied");
  });

  it("accumulates usage including cache tokens", () => {
    const state = reduceAgentEvent(
      createInitialClientState(),
      {
        type: "usage",
        usage: { inputTokens: 10, outputTokens: 3, cacheReadInputTokens: 4, cacheCreationInputTokens: 5 },
      },
      NOW,
    );
    expect(state.tokenUsage.currentTurnInputTokens).toBe(10);
    expect(state.tokenUsage.totalOutputTokens).toBe(3);
    expect(state.tokenUsage.totalCacheReadTokens).toBe(4);
    expect(state.tokenUsage.totalCacheCreationTokens).toBe(5);
  });

  it("turn_complete clears current turn usage while preserving totals", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "usage", usage: { inputTokens: 10, outputTokens: 3, cacheReadInputTokens: 4, cacheCreationInputTokens: 5 } },
      NOW,
    );
    state = reduceAgentEvent(state, { type: "turn_complete" }, NOW + 1);
    expect(state.tokenUsage.currentTurnInputTokens).toBe(0);
    expect(state.tokenUsage.totalInputTokens).toBe(10);
    expect(state.runState).toBe("completed");
  });

  it("moves streaming text to assistant message on loop_complete", () => {
    let state = reduceAgentEvent(createInitialClientState(), { type: "stream_text", text: "done" }, NOW);
    state = reduceAgentEvent(state, { type: "loop_complete", stopReason: "end_turn" }, NOW + 1);
    expect(state.streamingText).toBe("");
    expect(state.messages.at(-1)?.role).toBe("assistant");
    expect(state.messages.at(-1)?.content).toBe("done");
  });

  it("records error events", () => {
    const state = reduceAgentEvent(createInitialClientState(), { type: "error", error: new Error("boom") }, NOW);
    expect(state.runState).toBe("error");
    expect(state.error).toBe("boom");
  });

  it("detects test commands", () => {
    expect(isTestCommand("bun test --coverage")).toBe(true);
    expect(isTestCommand("npm run test:unit")).toBe(false);
    expect(isTestCommand("ls tests")).toBe(false);
  });

  it("parses unified diff files and statistics", () => {
    const diff = parseUnifiedDiff("diff --git a/a.ts b/a.ts\n@@\n-old\n+new", "t1", NOW);
    expect(diff.filesChanged).toEqual(["a.ts"]);
    expect(diff.insertions).toBe(1);
    expect(diff.deletions).toBe(1);
  });
});
