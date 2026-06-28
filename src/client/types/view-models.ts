import type { UsageInfo } from "../../llm/events.js";

export type ClientRunState =
  | "idle"
  | "initializing"
  | "waiting_input"
  | "streaming"
  | "tool_running"
  | "awaiting_permission"
  | "awaiting_plan_approval"
  | "completed"
  | "interrupted"
  | "error";

export type ConversationRole = "user" | "assistant" | "system" | "turn_summary" | "error";

export interface ConversationMessageVM {
  id: string;
  role: ConversationRole;
  content: string;
  createdAt: number;
  relatedToolCallIds?: string[];
}

export type ToolCallStatus = "pending" | "running" | "success" | "error" | "denied" | "interrupted";
export type ToolCategoryVM = "read" | "write" | "command" | "mcp" | "system" | "unknown";

export interface ToolCallVM {
  id: string;
  toolName: string;
  category: ToolCategoryVM;
  argsSummary: string;
  argsRaw: Record<string, unknown>;
  status: ToolCallStatus;
  outputSummary?: string;
  outputRaw?: string;
  isError?: boolean;
  elapsed?: number;
  turnId: string;
  createdAt: number;
  completedAt?: number;
}

export type ReadFileSource = "ReadFile" | "Grep" | "Glob" | "MCP" | "Unknown";

export interface ReadFileVM {
  id: string;
  path: string;
  sourceTool: ReadFileSource;
  sourceToolCallId: string;
  matchPattern?: string;
  summary: string;
  status: "success" | "error" | "discovered";
  turnId: string;
  firstSeenAt: number;
}

export interface CodeGraphNodeVM {
  id: string;
  label: string;
  kind?: string;
}

export interface CodeGraphEdgeVM {
  source: string;
  target: string;
  label?: string;
}

export interface CodeGraphResultVM {
  id: string;
  query?: string;
  sourceToolCallId: string;
  status: "empty" | "success" | "error";
  summary: string;
  nodes: CodeGraphNodeVM[];
  edges: CodeGraphEdgeVM[];
  rawOutput: string;
  createdAt: number;
}

export interface DiffFileVM {
  path: string;
  lines: string[];
  additions: number;
  deletions: number;
}

export interface DiffVM {
  id: string;
  source: "git" | "fileHistory" | "toolOutput" | "unknown";
  filesChanged: string[];
  insertions: number;
  deletions: number;
  fileDiffs: DiffFileVM[];
  rawDiff: string;
  relatedToolCallIds: string[];
  relatedRollbackId?: string;
  updatedAt: number;
}

export type TestStatus = "running" | "passed" | "failed" | "unknown";

export interface TestResultVM {
  id: string;
  command: string;
  sourceToolCallId: string;
  status: TestStatus;
  summary: string;
  rawOutput: string;
  elapsed?: number;
  startedAt: number;
  completedAt?: number;
}

export interface TokenUsageVM {
  currentTurnInputTokens: number;
  currentTurnOutputTokens: number;
  currentTurnCacheReadTokens: number;
  currentTurnCacheCreationTokens: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCacheReadTokens: number;
  totalCacheCreationTokens: number;
  estimatedCost?: number;
}

export interface RollbackSnapshotVM {
  id: string;
  snapshotIndex: number;
  messageIndex: number;
  label: string;
  timestamp: string;
  changedFileCount: number;
  changedFiles: string[];
  availableActions: Array<"conversationOnly" | "codeAndConversation">;
}

export interface PermissionRequestVM {
  id: string;
  toolName: string;
  argsSummary: string;
  reason: string;
  createdAt: number;
}

export interface PlanVM {
  mode: "inactive" | "planning" | "awaitingApproval" | "approved" | "executing" | "completed";
  planPath?: string;
  content: string;
  lastUpdatedAt?: number;
  approvalState?: "pending" | "approved" | "feedback" | "rejected";
  relatedToolCallIds: string[];
}

export interface SessionSummaryVM {
  id: string;
  firstMessage: string;
  messageCount: number;
  size: number;
  modTime: string;
}

export interface McpStatusVM {
  servers: string[];
  toolCount: number;
  errors: string[];
}

export type UsageInfoLike = UsageInfo;
