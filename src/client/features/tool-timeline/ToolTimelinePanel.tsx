import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function ToolTimelinePanel() {
  const toolCalls = useClientStore((s) => s.toolCalls);
  const selectToolCall = useClientStore((s) => s.selectToolCall);
  return (
    <section aria-label="Tool timeline">
      <h2>Tools</h2>
      <ol>
        {toolCalls.map((tool) => (
          <li key={tool.id}>
            <button type="button" onClick={() => selectToolCall(tool.id)}>
              {tool.toolName} · {tool.status} · {tool.argsSummary}
            </button>
            {tool.outputSummary ? <p>{tool.outputSummary}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
