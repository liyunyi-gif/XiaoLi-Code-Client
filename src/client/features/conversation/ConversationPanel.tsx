import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function ConversationPanel() {
  const messages = useClientStore((s) => s.messages);
  const streamingText = useClientStore((s) => s.streamingText);
  const error = useClientStore((s) => s.error);
  return (
    <section aria-label="Conversation">
      <h2>Conversation</h2>
      <div>
        {messages.map((message) => (
          <article key={message.id} data-role={message.role}>
            <strong>{message.role}</strong>
            <p>{message.content}</p>
          </article>
        ))}
        {streamingText ? <article data-role="assistant-streaming">{streamingText}</article> : null}
        {error ? <article data-role="error">{error}</article> : null}
      </div>
    </section>
  );
}
