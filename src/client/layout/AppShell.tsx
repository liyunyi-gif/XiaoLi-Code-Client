import React from "react";
import { StatusHeader } from "../features/run-status/StatusHeader.js";
import { ConversationPanel } from "../features/conversation/ConversationPanel.js";
import { PlanPanel } from "../features/plan/PlanPanel.js";
import { ToolTimelinePanel } from "../features/tool-timeline/ToolTimelinePanel.js";
import { ReadFilesPanel } from "../features/read-files/ReadFilesPanel.js";
import { CodeGraphPanel } from "../features/codegraph/CodeGraphPanel.js";
import { DiffPanel } from "../features/diff/DiffPanel.js";
import { TestResultsPanel } from "../features/test-results/TestResultsPanel.js";
import { TokenUsagePanel } from "../features/token-usage/TokenUsagePanel.js";
import { RollbackPanel } from "../features/rollback/RollbackPanel.js";
import { SessionPanel } from "../features/session/SessionPanel.js";
import { McpPanel } from "../features/mcp/McpPanel.js";
import { PermissionDialog } from "../features/permissions/PermissionDialog.js";
import "../styles/app.css";

export function AppShell() {
  return (
    <div className="appShell">
      <StatusHeader />
      <main className="mainGrid">
        <ConversationPanel />
        <div className="panelGrid">
          <PlanPanel />
          <ToolTimelinePanel />
          <ReadFilesPanel />
          <DiffPanel />
          <TestResultsPanel />
          <TokenUsagePanel />
          <CodeGraphPanel />
          <RollbackPanel />
          <SessionPanel />
          <McpPanel />
        </div>
      </main>
      <PermissionDialog />
    </div>
  );
}
