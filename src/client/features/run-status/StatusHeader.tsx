import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function StatusHeader() {
  const runState = useClientStore((s) => s.runState);
  const tokenUsage = useClientStore((s) => s.tokenUsage);
  const mcp = useClientStore((s) => s.mcp);
  return (
    <header>
      <strong>XiaoLiCode Client</strong>
      <span>State: {runState}</span>
      <span>Tokens: {tokenUsage.totalInputTokens}/{tokenUsage.totalOutputTokens}</span>
      <span>MCP: {mcp.servers.length} servers / {mcp.toolCount} tools</span>
    </header>
  );
}
