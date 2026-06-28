import { describe, expect, it } from "bun:test";
import { reduceAgentEvent } from "../src/client/adapters/agentEventAdapter.js";
import { createInitialClientState, emptyPlan, emptyTokenUsage, makeId } from "../src/client/stores/client-state.js";
import { useClientStore } from "../src/client/stores/useClientStore.js";
import { MockClientBridge } from "../src/client/bridge/mockClientBridge.js";

describe("client coverage completion", () => {
  it("covers system-style agent events", () => {
    let state = createInitialClientState();
    state = reduceAgentEvent(state, { type: "thinking_text", text: "considering" }, 10);
    state = reduceAgentEvent(state, { type: "thinking_complete", thinking: "done", signature: "sig" }, 11);
    state = reduceAgentEvent(state, { type: "compact", message: "shortened" }, 12);
    state = reduceAgentEvent(state, { type: "retry", reason: "rate limited", delay: 2000 }, 13);
    expect(state.messages.map((m) => m.content).join("\n")).toContain("Thinking");
    expect(state.messages.map((m) => m.content).join("\n")).toContain("Compact");
    expect(state.messages.map((m) => m.content).join("\n")).toContain("Retry");
  });

  it("covers helper constructors", () => {
    expect(emptyTokenUsage().totalInputTokens).toBe(0);
    expect(emptyPlan().mode).toBe("inactive");
    expect(makeId("x", 1)).toBe("x:1");
  });

  it("covers store setter actions", () => {
    const store = useClientStore.getState();
    store.resetClientState();
    store.setRunState("initializing");
    store.addMessage({ id: "m1", role: "user", content: "hi", createdAt: 1 });
    store.selectToolCall("t1");
    store.setReadFiles([{ id: "r", path: "a.ts", sourceTool: "ReadFile", sourceToolCallId: "t1", summary: "", status: "success", turnId: "turn", firstSeenAt: 1 }]);
    store.setCodeGraphResults([{ id: "cg", sourceToolCallId: "t1", status: "success", summary: "", nodes: [], edges: [], rawOutput: "CodeGraph", createdAt: 1 }]);
    store.setDiffs([{ id: "d", source: "toolOutput", filesChanged: ["a.ts"], insertions: 1, deletions: 0, fileDiffs: [], rawDiff: "", relatedToolCallIds: [], updatedAt: 1 }]);
    store.setTestResults([{ id: "test", command: "bun test", sourceToolCallId: "t1", status: "passed", summary: "ok", rawOutput: "ok", startedAt: 1 }]);
    store.setTokenUsage({ currentTurnInputTokens: 1, currentTurnOutputTokens: 2, currentTurnCacheReadTokens: 3, currentTurnCacheCreationTokens: 4, totalInputTokens: 1, totalOutputTokens: 2, totalCacheReadTokens: 3, totalCacheCreationTokens: 4 });
    const next = useClientStore.getState();
    expect(next.runState).toBe("initializing");
    expect(next.messages).toHaveLength(1);
    expect(next.selectedToolCallId).toBe("t1");
    expect(next.readFiles).toHaveLength(1);
    expect(next.codeGraphResults).toHaveLength(1);
    expect(next.diffs).toHaveLength(1);
    expect(next.testResults).toHaveLength(1);
    expect(next.tokenUsage.totalCacheCreationTokens).toBe(4);
  });

  it("covers no-op and action methods on mock bridge", async () => {
    const bridge = new MockClientBridge();
    const seen: string[] = [];
    bridge.onEvent((event) => seen.push(event.type));
    await bridge.interrupt();
    await bridge.approvePermission("p", "allow");
    await bridge.answerQuestion("q", { answers: { a: "b" } });
    await bridge.approvePlan("feedback", "revise");
    await bridge.resumeSession("s1");
    const rollback = await bridge.rollback(0, "conversationOnly");
    expect(rollback.message).toContain("rollback");
    expect(seen).toContain("agent_event");
  });
});
