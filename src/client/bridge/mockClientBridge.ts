import type {
  AskUserAnswers,
  ClientBridge,
  ClientBridgeEvent,
  InitializeResult,
  PermissionAction,
  PlanApprovalAction,
  RollbackAction,
  RollbackResult,
} from "../types/bridge.js";
import type { RollbackSnapshotVM, SessionSummaryVM } from "../types/view-models.js";

export class MockClientBridge implements ClientBridge {
  private handlers = new Set<(event: ClientBridgeEvent) => void>();
  private sessions: SessionSummaryVM[] = [];
  private snapshots: RollbackSnapshotVM[] = [];

  async initialize(): Promise<InitializeResult> {
    const result = {
      model: "mock-model",
      provider: "mock-provider",
      sessionId: "mock-session",
      workDir: process.cwd(),
      mcp: { servers: [], toolCount: 0, errors: [] },
    };
    this.emit({ type: "mcp_update", mcp: result.mcp });
    return result;
  }

  async submitPrompt(prompt: string): Promise<void> {
    this.emit({ type: "agent_event", event: { type: "stream_text", text: `Mock response for: ${prompt}` } });
    this.emit({ type: "agent_event", event: { type: "loop_complete", stopReason: "end_turn" } });
  }

  async interrupt(): Promise<void> {
    this.emit({ type: "agent_event", event: { type: "loop_complete", stopReason: "interrupted" } });
  }

  async approvePermission(_requestId: string, _action: PermissionAction): Promise<void> {}

  async answerQuestion(_requestId: string, _answers: AskUserAnswers): Promise<void> {}

  async approvePlan(_action: PlanApprovalAction, _feedback?: string): Promise<void> {}

  async listSessions(): Promise<SessionSummaryVM[]> {
    return this.sessions;
  }

  async resumeSession(sessionId: string): Promise<void> {
    this.emit({ type: "agent_event", event: { type: "compact", message: `Resumed ${sessionId}` } });
  }

  async listRollbackSnapshots(): Promise<RollbackSnapshotVM[]> {
    return this.snapshots;
  }

  async rollback(snapshotIndex: number, action: RollbackAction): Promise<RollbackResult> {
    return { changedFiles: [], message: `rollback ${snapshotIndex} ${action}` };
  }

  onEvent(handler: (event: ClientBridgeEvent) => void): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  emit(event: ClientBridgeEvent): void {
    for (const handler of this.handlers) handler(event);
  }

  setSessions(sessions: SessionSummaryVM[]): void {
    this.sessions = sessions;
    this.emit({ type: "session_update", sessions });
  }

  setSnapshots(snapshots: RollbackSnapshotVM[]): void {
    this.snapshots = snapshots;
    this.emit({ type: "snapshot_update", snapshots });
  }
}
