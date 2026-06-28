import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function DiffPanel() {
  const diffs = useClientStore((s) => s.diffs);
  return (
    <section aria-label="Diff">
      <h2>Diff</h2>
      {diffs.length === 0 ? <p>No diff available.</p> : null}
      {diffs.map((diff) => (
        <article key={diff.id}>
          <p>{diff.filesChanged.length} files · +{diff.insertions} -{diff.deletions}</p>
          {diff.fileDiffs.map((file) => (
            <details key={file.path} open>
              <summary>{file.path}</summary>
              <pre>{file.lines.join("\n")}</pre>
            </details>
          ))}
        </article>
      ))}
    </section>
  );
}
