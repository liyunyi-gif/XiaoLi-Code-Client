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

export interface ClientState {
  runState: ClientRunState;
  messages: ConversationMessageVM[];
  streamingText: string;
  error: string | null;
  toolCalls: ToolCallVM[];
  readFiles: ReadFileVM[];
  codeGraphResults: CodeGraphResultVM[];
  diffs: DiffVM[];
  testResults: TestResultVM[];
  tokenUsage: TokenUsageVM;
  rollbackSnapshots: RollbackSnapshotVM[];
  activePermissionRequest: PermissionRequestVM | null;
  plan: PlanVM;
  sessions: SessionSummaryVM[];
  mcp: McpStatusVM;
  selectedToolCallId: string | null;
}

export const emptyTokenUsage = (): TokenUsageVM => ({
  currentTurnInputTokens: 0,
  currentTurnOutputTokens: 0,
  currentTurnCacheReadTokens: 0,
  currentTurnCacheCreationTokens: 0,
  totalInputTokens: 0,
  totalOutputTokens: 0,
  totalCacheReadTokens: 0,
  totalCacheCreationTokens: 0,
});

export const emptyPlan = (): PlanVM => ({
  mode: "inactive",
  content: "",
  relatedToolCallIds: [],
});

export function createInitialClientState(): ClientState {
  return {
    runState: "idle",
    messages: [],
    streamingText: "",
    error: null,
    toolCalls: [],
    readFiles: [],
    codeGraphResults: [],
    diffs: [],
    testResults: [],
    tokenUsage: emptyTokenUsage(),
    rollbackSnapshots: [],
    activePermissionRequest: null,
    plan: emptyPlan(),
    sessions: [],
    mcp: { servers: [], toolCount: 0, errors: [] },
    selectedToolCallId: null,
  };
}

export function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
  const index = items.findIndex((existing) => existing.id === item.id);
  if (index === -1) return [...items, item];
  const next = [...items];
  next[index] = item;
  return next;
}

export function patchById<T extends { id: string }>(items: T[], id: string, patch: Partial<T>): T[] {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function makeId(prefix: string, seed: string | number): string {
  return `${prefix}:${seed}`;
}
