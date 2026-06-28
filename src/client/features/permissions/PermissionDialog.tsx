import React from "react";
import { useClientStore } from "../../stores/useClientStore.js";

export function PermissionDialog() {
  const request = useClientStore((s) => s.activePermissionRequest);
  if (!request) return null;
  return (
    <dialog open aria-label="Permission request">
      <h2>Permission required</h2>
      <p>{request.toolName}</p>
      <p>{request.argsSummary}</p>
      <p>{request.reason}</p>
    </dialog>
  );
}
