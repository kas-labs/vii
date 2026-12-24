import * as ViiCore from "@vii-labs/core";
import type { Diagnostics, DiagnosticsChannel } from "@vii-labs/core";
import type { FieldArray } from "../core/array-types.js";
import { getInternalNode } from "../core/internal.js";
import type { FormInstance, FormNode } from "../core/tree-types.js";
import type { ValidationTriggerMode } from "../validation/types.js";

const COUNT = { kind: "count" as const, min: 0, max: 1_000_000 };
const REVISION = { kind: "count" as const, min: 1, max: 1_000_000_000 };
const TRIGGER = { kind: "enum" as const, values: ["change", "blur", "submit", "manual"] };
const REASON = {
  kind: "enum" as const,
  values: ["validation_error", "snapshot_error", "action_error", "server_validation"],
};
const OPERATION = {
  kind: "enum" as const,
  values: ["append", "prepend", "insert", "remove", "move", "swap", "clear"],
};

const EVENTS = {
  "submission.started": { required: { revision: REVISION } },
  "submission.validation_blocked": { required: { issueCount: COUNT } },
  "submission.submitting": { required: { revision: REVISION } },
  "submission.succeeded": { required: { revision: REVISION } },
  "submission.failed": { required: { reason: REASON }, optional: { issueCount: COUNT } },
  "submission.cancelled": { required: { revision: REVISION } },
  "tree.registered": { required: { fieldCount: COUNT } },
  "tree.unregistered": { required: { fieldCount: COUNT } },
  "tree.reinitialized": { required: { fieldCount: COUNT } },
  "tree.reset": { required: { fieldCount: COUNT } },
  "tree.disposed": { required: { fieldCount: COUNT } },
  "validation.started": { required: { trigger: TRIGGER } },
  "validation.completed": {
    required: { trigger: TRIGGER, issueCount: COUNT, pendingCount: COUNT },
  },
  "validation.cancelled": { required: { trigger: TRIGGER } },
  "array.mutated": { required: { operation: OPERATION, count: COUNT } },
};

const INACTIVE: DiagnosticsChannel = { isActive: false, emit() {} };
const ARRAY_METHODS = OPERATION.values;

export class FormDiagnosticsEmitter {
  waveDepth = 0;
  activeRevision = 0;
  terminal = true;
  disposed = false;

  constructor(readonly channel: DiagnosticsChannel) {}

  get isActive(): boolean {
    return this.channel.isActive && !this.disposed;
  }

  emit(name: string, payload: Record<string, boolean | number | string>): void {
    if (!this.isActive) return;
    try {
      this.channel.emit(name, payload);
    } catch {
      // Diagnostics remain observational.
    }
  }

  terminalEmit(name: string, payload: Record<string, boolean | number | string>): void {
    if (this.terminal) return;
    this.terminal = true;
    this.emit(name, payload);
  }

  start(revision: number): void {
    this.activeRevision = revision;
    this.terminal = false;
    this.emit("submission.started", { revision });
  }

  cancel(revision: number): void {
    if (revision === this.activeRevision) {
      this.terminalEmit("submission.cancelled", { revision });
    }
  }

  fail(reason: string, issueCount?: number): void {
    this.terminalEmit(
      "submission.failed",
      reason === "server_validation" ? { reason, issueCount: issueCount ?? 0 } : { reason },
    );
  }

  tree(event: string, fieldCount: number): void {
    if (event === "disposed" && this.disposed) return;
    this.emit(`tree.${event}`, { fieldCount });
    if (event === "disposed") this.disposed = true;
  }

  runWave<T>(
    trigger: ValidationTriggerMode,
    run: () => T,
    issues: () => number,
    pending: () => number,
  ): T {
    if (!this.isActive || this.waveDepth > 0) return run();
    this.waveDepth += 1;
    this.emit("validation.started", { trigger });
    const finish = (ok: boolean) => {
      if (ok) {
        this.emit("validation.completed", {
          trigger,
          issueCount: issues(),
          pendingCount: pending(),
        });
      } else {
        this.emit("validation.cancelled", { trigger });
      }
      this.waveDepth = Math.max(0, this.waveDepth - 1);
    };
    try {
      const result = run();
      if (result !== null && typeof result === "object" && "then" in result) {
        return (result as unknown as Promise<unknown>).then(
          (value) => {
            finish(true);
            return value;
          },
          (error: unknown) => {
            finish(false);
            throw error;
          },
        ) as T;
      }
      finish(true);
      return result;
    } catch (error) {
      finish(false);
      throw error;
    }
  }
}

export function bindFormDiagnostics(diagnostics: Diagnostics | undefined): FormDiagnosticsEmitter {
  if (diagnostics === undefined) return new FormDiagnosticsEmitter(INACTIVE);
  try {
    const factory = (ViiCore as { createDiagnosticsChannel?: unknown }).createDiagnosticsChannel;
    if (typeof factory !== "function") return new FormDiagnosticsEmitter(INACTIVE);
    return new FormDiagnosticsEmitter(
      (factory as (d: Diagnostics, o: object) => DiagnosticsChannel)(diagnostics, {
        package: "@vii-labs/form",
        namespace: "form",
        events: EVENTS,
      }) ?? INACTIVE,
    );
  } catch {
    return new FormDiagnosticsEmitter(INACTIVE);
  }
}

function walkCount(node: FormNode, pending: boolean): number {
  if (node.kind === "field") return pending ? (node.pending.get() ? 1 : 0) : 1;
  const internal = getInternalNode(node);
  if (!internal) return 0;
  let count = 0;
  for (const child of internal.getDirectChildNodes()) count += walkCount(child, pending);
  return count;
}

export function countLeafFields(node: FormNode): number {
  return walkCount(node, false);
}

export function observeValidation<T>(
  node: FormNode,
  trigger: ValidationTriggerMode,
  run: () => T,
): T {
  const emitter = getInternalNode(node)?.diagnosticsHost;
  if (!emitter?.isActive) return run();
  return emitter.runWave(
    trigger,
    run,
    () => node.issues.get().length,
    () => walkCount(node, true),
  );
}

export function bindDiagnosticsHost(node: FormNode, emitter: FormDiagnosticsEmitter): void {
  const internal = getInternalNode(node);
  if (!internal) return;
  internal.diagnosticsHost = emitter;
  if (internal.kind === "array") wrapArray(node as FieldArray, emitter);
  for (const child of internal.getDirectChildNodes()) bindDiagnosticsHost(child, emitter);
}

function wrapArray(array: FieldArray, emitter: FormDiagnosticsEmitter): void {
  const marked = array as FieldArray & { __viiDiag?: boolean };
  if (marked.__viiDiag) return;
  marked.__viiDiag = true;
  for (const method of ARRAY_METHODS) {
    const original = array[method as keyof FieldArray] as (...args: never[]) => unknown;
    (array as unknown as Record<string, unknown>)[method] = (...args: never[]) => {
      const result = original.apply(array, args);
      emitter.emit("array.mutated", { operation: method, count: array.items.get().length });
      return result;
    };
  }
}

export function attachFormDiagnostics<TFields extends Record<string, unknown>>(
  form: FormInstance<TFields>,
  diagnostics: Diagnostics | undefined,
): { form: FormInstance<TFields>; emitter: FormDiagnosticsEmitter } {
  const emitter = bindFormDiagnostics(diagnostics);
  if (!emitter.isActive) return { form, emitter };
  bindDiagnosticsHost(form, emitter);
  return { form, emitter };
}
