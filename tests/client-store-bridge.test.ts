import { describe, expect, it } from "bun:test";
import { MockClientBridge } from "../src/client/bridge/mockClientBridge.js";
import { useClientStore } from "../src/client/stores/useClientStore.js";
import type { ToolCallVM } from "../src/client/types/view-models.js";

const toolCall: ToolCallVM = {
  id: "t1",
  toolName: "ReadFile",
  category: "read",
  argsSummary: "src/main.tsx",
  argsRaw: { file_path: "src/main.tsx" },
  status: "running",
  turnId: "turn-1",
  createdAt: 1,
};

describe("client store and bridge", () => {
  it("updates store through handleAgentEvent", () => {
    useClientStore.getState().resetClientState();
    useClientStore.getState().handleAgentEvent({ type: "stream_text", text: "hello" }, 1);
    expect(useClientStore.getState().streamingText).toBe("hello");
  });

  it("upserts tool calls in zustand store", () => {
    useClientStore.getState().resetClientState();
    useClientStore.getState().upsertToolCall(toolCall);
    useClientStore.getState().upsertToolCall({ ...toolCall, status: "success" });
    expect(useClientStore.getState().toolCalls).toHaveLength(1);
    expect(useClientStore.getState().toolCalls[0].status).toBe("success");
  });

  it("sets permission request lifecycle", () => {
    useClientStore.getState().resetClientState();
    useClientStore.getState().setPermissionRequest({
      id: "p1",
      toolName: "Bash",
      argsSummary: "bun test",
      reason: "Mode: default",
      createdAt: 1,
    });
    expect(useClientStore.getState().activePermissionRequest?.toolName).toBe("Bash");
    useClientStore.getState().setPermissionRequest(null);
    expect(useClientStore.getState().activePermissionRequest).toBeNull();
  });

  it("sets plan, sessions, mcp and rollback snapshots", () => {
    useClientStore.getState().resetClientState();
    useClientStore.getState().setPlan({ mode: "awaitingApproval", content: "plan", relatedToolCallIds: [] });
    useClientStore.getState().setSessions([{ id: "s1", firstMessage: "hi", messageCount: 1, size: 10, modTime: "now" }]);
    useClientStore.getState().setMcp({ servers: ["fs"], toolCount: 2, errors: [] });
    useClientStore.getState().setRollbackSnapshots([
      { id: "rb1", snapshotIndex: 0, messageIndex: 1, label: "done", timestamp: "now", changedFileCount: 0, changedFiles: [], availableActions: ["conversationOnly"] },
    ]);
    expect(useClientStore.getState().plan.mode).toBe("awaitingApproval");
    expect(useClientStore.getState().sessions[0].id).toBe("s1");
    expect(useClientStore.getState().mcp.toolCount).toBe(2);
    expect(useClientStore.getState().rollbackSnapshots[0].label).toBe("done");
  });

  it("mock bridge emits events and supports session/snapshot updates", async () => {
    const bridge = new MockClientBridge();
    const seen: string[] = [];
    const unsubscribe = bridge.onEvent((event) => seen.push(event.type));
    await bridge.initialize();
    await bridge.submitPrompt("hello");
    bridge.setSessions([{ id: "s1", firstMessage: "hi", messageCount: 1, size: 10, modTime: "now" }]);
    bridge.setSnapshots([{ id: "rb1", snapshotIndex: 0, messageIndex: 1, label: "done", timestamp: "now", changedFileCount: 0, changedFiles: [], availableActions: ["conversationOnly"] }]);
    unsubscribe();
    expect(seen).toContain("mcp_update");
    expect(seen).toContain("agent_event");
    expect(seen).toContain("session_update");
    expect(seen).toContain("snapshot_update");
    expect(await bridge.listSessions()).toHaveLength(1);
    expect(await bridge.listRollbackSnapshots()).toHaveLength(1);
  });
});
