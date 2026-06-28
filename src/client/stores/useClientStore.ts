import { create } from "zustand";
import type { AgentEventLike } from "../types/agent-events.js";
import type {
  ClientRunState,
  ConversationMessageVM,
  ToolCallVM,
  ReadFileVM,
  CodeGraphResultVM,
  DiffVM,
  TestResultVM,
  TokenUsageVM,
  RollbackSnapshotVM,
  PermissionRequestVM,
  PlanVM,
  SessionSummaryVM,
  McpStatusVM,
} from "../types/view-models.js";
import { createInitialClientState, type ClientState, upsertById } from "./client-state.js";
import { reduceAgentEvent } from "../adapters/agentEventAdapter.js";

export interface ClientStore extends ClientState {
  handleAgentEvent: (event: AgentEventLike, now?: number) => void;
  setRunState: (runState: ClientRunState) => void;
  addMessage: (message: ConversationMessageVM) => void;
  upsertToolCall: (toolCall: ToolCallVM) => void;
  selectToolCall: (id: string | null) => void;
  setReadFiles: (readFiles: ReadFileVM[]) => void;
  setCodeGraphResults: (results: CodeGraphResultVM[]) => void;
  setDiffs: (diffs: DiffVM[]) => void;
  setTestResults: (results: TestResultVM[]) => void;
  setTokenUsage: (usage: TokenUsageVM) => void;
  setRollbackSnapshots: (snapshots: RollbackSnapshotVM[]) => void;
  setPermissionRequest: (request: PermissionRequestVM | null) => void;
  setPlan: (plan: PlanVM) => void;
  setSessions: (sessions: SessionSummaryVM[]) => void;
  setMcp: (mcp: McpStatusVM) => void;
  resetClientState: () => void;
}

export const useClientStore = create<ClientStore>()((set) => ({
  ...createInitialClientState(),
  handleAgentEvent: (event, now) => set((state) => reduceAgentEvent(state, event, now)),
  setRunState: (runState) => set({ runState }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  upsertToolCall: (toolCall) => set((state) => ({ toolCalls: upsertById(state.toolCalls, toolCall) })),
  selectToolCall: (id) => set({ selectedToolCallId: id }),
  setReadFiles: (readFiles) => set({ readFiles }),
  setCodeGraphResults: (codeGraphResults) => set({ codeGraphResults }),
  setDiffs: (diffs) => set({ diffs }),
  setTestResults: (testResults) => set({ testResults }),
  setTokenUsage: (tokenUsage) => set({ tokenUsage }),
  setRollbackSnapshots: (rollbackSnapshots) => set({ rollbackSnapshots }),
  setPermissionRequest: (activePermissionRequest) => set({ activePermissionRequest }),
  setPlan: (plan) => set({ plan }),
  setSessions: (sessions) => set({ sessions }),
  setMcp: (mcp) => set({ mcp }),
  resetClientState: () => set(createInitialClientState()),
}));
