import type { UsageInfoLike } from "./view-models.js";

export type AgentEventLike =
  | { type: "stream_text"; text: string }
  | { type: "thinking_text"; text: string }
  | { type: "thinking_complete"; thinking: string; signature: string }
  | { type: "tool_use"; toolName: string; toolId: string; args: Record<string, unknown> }
  | { type: "tool_result"; toolName: string; toolId: string; output: string; isError: boolean; elapsed: number }
  | { type: "turn_complete" }
  | { type: "loop_complete"; stopReason: string }
  | { type: "usage"; usage: UsageInfoLike }
  | { type: "compact"; message: string }
  | { type: "retry"; reason: string; delay: number }
  | { type: "error"; error: string | Error };

export function errorMessage(error: string | Error): string {
  return typeof error === "string" ? error : error.message;
}
