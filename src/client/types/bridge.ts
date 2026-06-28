import type {
  McpStatusVM,
  PermissionRequestVM,
  RollbackSnapshotVM,
  SessionSummaryVM,
} from "./view-models.js";
import type { AgentEventLike } from "./agent-events.js";

export type PermissionAction = "allow" | "deny" | "allowAlways";
export type PlanApprovalAction = "manual" | "yolo" | "feedback";
export type RollbackAction = "conversationOnly" | "codeAndConversation";

export interface InitializeResult {
  model?: string;
  provider?: string;
  sessionId?: string;
  workDir?: string;
  mcp?: McpStatusVM;
}

export interface AskUserAnswers {
  answers: Record<string, string>;
}

export interface RollbackResult {
  changedFiles: string[];
  message: string;
}

export type ClientBridgeEvent =
  | { type: "agent_event"; event: AgentEventLike }
  | { type: "permission_request"; request: PermissionRequestVM }
  | { type: "snapshot_update"; snapshots: RollbackSnapshotVM[] }
  | { type: "mcp_update"; mcp: McpStatusVM }
  | { type: "session_update"; sessions: SessionSummaryVM[] }
  | { type: "error"; error: string };

export interface ClientBridge {
  initialize(): Promise<InitializeResult>;
  submitPrompt(prompt: string): Promise<void>;
  interrupt(): Promise<void>;
  approvePermission(requestId: string, action: PermissionAction): Promise<void>;
  answerQuestion(requestId: string, answers: AskUserAnswers): Promise<void>;
  approvePlan(action: PlanApprovalAction, feedback?: string): Promise<void>;
  listSessions(): Promise<SessionSummaryVM[]>;
  resumeSession(sessionId: string): Promise<void>;
  listRollbackSnapshots(): Promise<RollbackSnapshotVM[]>;
  rollback(snapshotIndex: number, action: RollbackAction): Promise<RollbackResult>;
  onEvent(handler: (event: ClientBridgeEvent) => void): () => void;
}
