export type DiagnosticsMode = "off" | "development" | "production-safe";

export type SecurityDiagnosticCode =
  | "VII-SEC-001"
  | "VII-SEC-002"
  | "VII-SEC-003"
  | "VII-SEC-004"
  | "VII-SEC-005"
  | "VII-SEC-006"
  | "VII-SEC-007"
  | "VII-SEC-008"
  | "VII-SEC-009"
  | "VII-SEC-010"
  | "VII-SEC-011"
  | "VII-SEC-012"
  | "VII-SEC-013"
  | "VII-SEC-014"
  | "VII-SEC-015";

export type SecurityDiagnosticSurface =
  | "input"
  | "template"
  | "url"
  | "serialization"
  | "command"
  | "path"
  | "filesystem"
  | "registry"
  | "capability"
  | "request";

export type SecurityDiagnosticReason =
  | "rejected"
  | "blocked"
  | "truncated"
  | "malformed"
  | "denied"
  | "integrity_mismatch"
  | "isolation_violation"
  | "unsupported_policy";

export interface SecurityDiagnosticInput {
  readonly code: SecurityDiagnosticCode;
  readonly surface: SecurityDiagnosticSurface;
  readonly reason: SecurityDiagnosticReason;
  readonly field?: string;
  readonly route?: string;
  readonly causeId?: string;
}

export type DiagnosticEventPackage = "@vii-labs/core" | "@vii-labs/form";

export interface DiagnosticEvent {
  protocolVersion: "0.1";
  id: string;
  type: string;
  timestamp: number;
  traceId?: string;
  package: DiagnosticEventPackage;
  causeId?: string;
  payload: Readonly<Record<string, unknown>>;
}

export interface DiagnosticSink {
  emit(event: DiagnosticEvent): void;
}

export interface DiagnosticTrace {
  protocol: "vii.trace";
  version: "0.1";
  createdAt: string;
  events: readonly DiagnosticEvent[];
  droppedEvents: number;
  traceId?: string;
}

export interface DiagnosticsOptions {
  mode?: DiagnosticsMode;
  maxEvents?: number;
  traceId?: string;
  sink?: DiagnosticSink;
  clock?: () => number;
}

export interface Diagnostics {
  readonly mode: DiagnosticsMode;
  readonly droppedEvents: number;
  /**
   * Runs the provided work function synchronously within this diagnostics context.
   * Asynchronous functions returning thenables or Promises are rejected.
   */
  run<T>(work: () => T): T;
  recordSecurity(input: SecurityDiagnosticInput): void;
  getEvents(): readonly DiagnosticEvent[];
  exportTrace(): DiagnosticTrace;
  clear(): void;
}

export interface DiagnosticsRuntime extends Diagnostics {
  allocateId(prefix: string): string;
  record(
    type: string,
    payload: Readonly<Record<string, unknown>>,
    causeId?: string,
    producerPackage?: DiagnosticEventPackage,
  ): void;
}

import { isThenable, suppressUnhandledRejection } from "./async-guard.js";
import { normalizeSecurityMetadata, redactPayload } from "./diagnostics-payload.js";

let activeDiagnostics: DiagnosticsRuntime | undefined;
const diagnosticsRuntimes = new WeakMap<Diagnostics, DiagnosticsRuntime>();

export function getActiveDiagnostics(): DiagnosticsRuntime | undefined {
  return activeDiagnostics;
}

export function getDiagnosticsRuntime(diagnostics: Diagnostics): DiagnosticsRuntime | undefined {
  return diagnosticsRuntimes.get(diagnostics);
}

export function recordChannelEvent(
  runtime: DiagnosticsRuntime,
  producerPackage: DiagnosticEventPackage,
  type: string,
  payload: Readonly<Record<string, unknown>>,
): void {
  runtime.record(type, payload, undefined, producerPackage);
}

export function withDiagnostics<T>(diagnostics: DiagnosticsRuntime, work: () => T): T {
  const previousDiagnostics = activeDiagnostics;
  activeDiagnostics = diagnostics;

  try {
    const result = work();
    if (isThenable(result)) {
      suppressUnhandledRejection(result);
      throw new TypeError(
        "Diagnostics.run does not support asynchronous execution. Diagnostics context cannot be preserved across await.",
      );
    }
    return result;
  } finally {
    activeDiagnostics = previousDiagnostics;
  }
}

export function createDiagnostics(options: DiagnosticsOptions = {}): Diagnostics {
  const mode = options.mode ?? "development";
  const maxEvents = options.maxEvents ?? 1000;

  if (!Number.isInteger(maxEvents) || maxEvents < 1) {
    throw new RangeError("Diagnostics maxEvents must be a positive integer");
  }

  const events: DiagnosticEvent[] = [];
  const clock = options.clock ?? Date.now;
  const traceId = mode === "production-safe" ? undefined : options.traceId;
  const sink = options.sink;
  let nextEventId = 1;
  let nextEntityId = 1;
  let droppedEvents = 0;

  const diagnostics: DiagnosticsRuntime = {
    mode,
    get droppedEvents() {
      return droppedEvents;
    },
    run: <T>(work: () => T): T => withDiagnostics(diagnostics, work),
    recordSecurity: (input) => {
      if (mode === "off") {
        return;
      }

      const field = normalizeSecurityMetadata(input.field);
      const route = normalizeSecurityMetadata(input.route);
      const metadata =
        mode === "development"
          ? {
              ...(field === undefined ? {} : { field }),
              ...(route === undefined ? {} : { route }),
            }
          : {};

      diagnostics.record(
        "security.event",
        {
          code: input.code,
          surface: input.surface,
          reason: input.reason,
          ...metadata,
        },
        input.causeId,
      );
    },
    allocateId: (prefix) => `${prefix}-${nextEntityId++}`,
    getEvents: () => events.slice(),
    exportTrace: () => {
      let timestamp = 0;
      try {
        const raw = clock();
        timestamp = typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
      } catch {
        // Trace timestamps are observers and must not affect runtime behavior.
      }

      let createdAt = new Date(0).toISOString();
      try {
        createdAt = new Date(timestamp).toISOString();
      } catch {
        // Invalid diagnostic timestamps fall back to the Unix epoch.
      }

      return {
        protocol: "vii.trace",
        version: "0.1",
        createdAt,
        events: Object.freeze(events.slice()),
        droppedEvents,
        ...(traceId === undefined ? {} : { traceId }),
      };
    },
    clear: () => {
      events.length = 0;
      droppedEvents = 0;
    },
    record: (type, payload, causeId, producerPackage = "@vii-labs/core") => {
      if (mode === "off") {
        return;
      }

      let timestamp = 0;
      try {
        const raw = clock();
        timestamp = typeof raw === "number" && Number.isFinite(raw) ? raw : 0;
      } catch {
        // Diagnostic clocks are observers and must not affect runtime behavior.
      }

      const event: DiagnosticEvent = {
        protocolVersion: "0.1",
        id: `diagnostic-${nextEventId++}`,
        type,
        timestamp,
        ...(traceId === undefined ? {} : { traceId }),
        package: producerPackage,
        payload: Object.freeze(redactPayload(mode, type, payload)),
        ...(causeId === undefined ? {} : { causeId }),
      };

      if (events.length === maxEvents) {
        events.shift();
        droppedEvents += 1;
      }
      events.push(Object.freeze(event));

      if (sink !== undefined) {
        try {
          sink.emit(event);
        } catch {
          // Diagnostic sinks are observers and must not affect runtime behavior.
        }
      }
    },
  };

  diagnosticsRuntimes.set(diagnostics, diagnostics);
  return diagnostics;
}
