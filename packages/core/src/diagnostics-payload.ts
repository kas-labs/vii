import type { DiagnosticsMode } from "./diagnostics.js";

const securityMetadataLimit = 128;

export function redactPayload(
  mode: DiagnosticsMode,
  type: string,
  payload: Readonly<Record<string, unknown>>,
): Readonly<Record<string, unknown>> {
  if (mode !== "production-safe" || type !== "scope.created" || !("name" in payload)) {
    return { ...payload };
  }

  const redactedPayload = { ...payload };
  delete redactedPayload["name"];
  return redactedPayload;
}

export function normalizeSecurityMetadata(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.replace(/[\r\n]/g, "").slice(0, securityMetadataLimit);
  return normalized.length === 0 ? undefined : normalized;
}
