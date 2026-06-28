import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function ReadFilesPanel() {
  const readFiles = useClientStore((s) => s.readFiles);
  return (
    <section aria-label="Read files">
      <h2>Read Files</h2>
      {readFiles.length === 0 ? <p>No files read yet.</p> : null}
      <ul>
        {readFiles.map((file) => (
          <li key={file.id}>{file.path} · {file.sourceTool} · {file.status}</li>
        ))}
      </ul>
    </section>
  );
}
