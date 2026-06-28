import { describe, expect, it } from "bun:test";
import { createInitialClientState, patchById, upsertById } from "../src/client/stores/client-state.js";
import { reduceAgentEvent } from "../src/client/adapters/agentEventAdapter.js";

const NOW = 1_700_000_000_000;

describe("client derived panel state", () => {
  it("derives ReadFile records from tool events", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "r1", toolName: "ReadFile", args: { file_path: "src/agent/agent.ts" } },
      NOW,
    );
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "r1", toolName: "ReadFile", output: "file content", isError: false, elapsed: 0.1 },
      NOW + 1,
    );
    expect(state.readFiles).toHaveLength(1);
    expect(state.readFiles[0].path).toBe("src/agent/agent.ts");
    expect(state.readFiles[0].sourceTool).toBe("ReadFile");
    expect(state.readFiles[0].status).toBe("success");
  });

  it("derives Grep search hits", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "g1", toolName: "Grep", args: { pattern: "Agent" } },
      NOW,
    );
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "g1", toolName: "Grep", output: "src/agent/agent.ts:1:class Agent", isError: false, elapsed: 0.1 },
      NOW + 1,
    );
    expect(state.readFiles[0].path).toBe("src/agent/agent.ts");
    expect(state.readFiles[0].sourceTool).toBe("Grep");
  });

  it("keeps CodeGraph empty until matching output appears", () => {
    const state = createInitialClientState();
    expect(state.codeGraphResults).toHaveLength(0);
  });

  it("derives CodeGraph raw output", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "cg1", toolName: "mcp__codegraph__query", args: { query: "deps" } },
      NOW,
    );
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "cg1", toolName: "mcp__codegraph__query", output: "CodeGraph: A -> B", isError: false, elapsed: 0.2 },
      NOW + 1,
    );
    expect(state.codeGraphResults).toHaveLength(1);
    expect(state.codeGraphResults[0].rawOutput).toContain("A -> B");
  });

  it("derives passed test results from Bash", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "b1", toolName: "Bash", args: { command: "bun test" } },
      NOW,
    );
    expect(state.testResults[0].status).toBe("running");
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "b1", toolName: "Bash", output: "10 pass", isError: false, elapsed: 1.5 },
      NOW + 1,
    );
    expect(state.testResults[0].status).toBe("passed");
    expect(state.testResults[0].elapsed).toBe(1.5);
  });

  it("derives failed test results from Bash errors", () => {
    let state = reduceAgentEvent(
      createInitialClientState(),
      { type: "tool_use", toolId: "b1", toolName: "Bash", args: { command: "npm test" } },
      NOW,
    );
    state = reduceAgentEvent(
      state,
      { type: "tool_result", toolId: "b1", toolName: "Bash", output: "failed", isError: true, elapsed: 1.5 },
      NOW + 1,
    );
    expect(state.testResults[0].status).toBe("failed");
    expect(state.testResults[0].rawOutput).toBe("failed");
  });

  it("upserts and patches records by id", () => {
    const inserted = upsertById([], { id: "x", value: 1 });
    const updated = upsertById(inserted, { id: "x", value: 2 });
    expect(updated).toHaveLength(1);
    expect(updated[0].value).toBe(2);
    expect(patchById(updated, "x", { value: 3 })[0].value).toBe(3);
  });
});
