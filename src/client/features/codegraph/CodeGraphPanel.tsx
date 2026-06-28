import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function CodeGraphPanel() {
  const results = useClientStore((s) => s.codeGraphResults);
  return (
    <section aria-label="CodeGraph">
      <h2>CodeGraph</h2>
      {results.length === 0 ? <p>当前后端未产生 CodeGraph 查询结果。</p> : null}
      {results.map((result) => (
        <article key={result.id}>
          <strong>{result.status}</strong>
          <p>{result.summary}</p>
          <pre>{result.rawOutput}</pre>
        </article>
      ))}
    </section>
  );
}
