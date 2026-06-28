import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function TokenUsagePanel() {
  const usage = useClientStore((s) => s.tokenUsage);
  return (
    <section aria-label="Token usage">
      <h2>Tokens</h2>
      <dl>
        <dt>Total input</dt><dd>{usage.totalInputTokens}</dd>
        <dt>Total output</dt><dd>{usage.totalOutputTokens}</dd>
        <dt>Cache read</dt><dd>{usage.totalCacheReadTokens}</dd>
        <dt>Cache creation</dt><dd>{usage.totalCacheCreationTokens}</dd>
      </dl>
    </section>
  );
}
