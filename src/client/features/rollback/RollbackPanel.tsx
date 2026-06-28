import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function RollbackPanel() {
  const snapshots = useClientStore((s) => s.rollbackSnapshots);
  return (
    <section aria-label="Rollback points">
      <h2>Rollback</h2>
      {snapshots.length === 0 ? <p>No rollback points.</p> : null}
      <ul>
        {snapshots.map((snapshot) => (
          <li key={snapshot.id}>#{snapshot.snapshotIndex} {snapshot.label} · {snapshot.changedFileCount} files</li>
        ))}
      </ul>
    </section>
  );
}
