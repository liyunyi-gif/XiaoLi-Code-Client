import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function McpPanel() {
  const mcp = useClientStore((s) => s.mcp);
  return (
    <section aria-label="MCP">
      <h2>MCP</h2>
      <p>{mcp.toolCount} tools</p>
      <ul>{mcp.servers.map((server) => <li key={server}>{server}</li>)}</ul>
      {mcp.errors.map((error) => <p key={error}>{error}</p>)}
    </section>
  );
}
