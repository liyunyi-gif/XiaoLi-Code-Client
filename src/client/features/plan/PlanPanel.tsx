import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function PlanPanel() {
  const plan = useClientStore((s) => s.plan);
  return (
    <section aria-label="Plan">
      <h2>Plan</h2>
      <p>{plan.mode}</p>
      {plan.planPath ? <p>{plan.planPath}</p> : null}
      <pre>{plan.content || "No active plan."}</pre>
    </section>
  );
}
