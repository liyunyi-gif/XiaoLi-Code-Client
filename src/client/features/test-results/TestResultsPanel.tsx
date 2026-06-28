import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function TestResultsPanel() {
  const results = useClientStore((s) => s.testResults);
  return (
    <section aria-label="Test results">
      <h2>Tests</h2>
      {results.length === 0 ? <p>No tests detected.</p> : null}
      <ul>
        {results.map((result) => (
          <li key={result.id}>{result.command} · {result.status} · {result.summary}</li>
        ))}
      </ul>
    </section>
  );
}
