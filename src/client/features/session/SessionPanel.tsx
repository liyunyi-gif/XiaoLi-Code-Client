import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function SessionPanel() {
  const sessions = useClientStore((s) => s.sessions);
  return (
    <section aria-label="Sessions">
      <h2>Sessions</h2>
      <ul>{sessions.map((session) => <li key={session.id}>{session.id} · {session.messageCount}</li>)}</ul>
    </section>
  );
}
