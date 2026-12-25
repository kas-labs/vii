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
const REV = { required: { revision: REVISION } };
const TREE = { required: { fieldCount: COUNT } };
const TRIG = { required: { trigger: TRIGGER } };
const EVENTS = {
  "submission.started": REV,
  "submission.validation_blocked": { required: { issueCount: COUNT } },
  "submission.submitting": REV,
  "submission.succeeded": REV,
  "submission.failed": { required: { reason: REASON }, optional: { issueCount: COUNT } },
  "submission.cancelled": REV,
  "tree.registered": TREE,
  "tree.unregistered": TREE,
  "tree.reinitialized": TREE,
  "tree.reset": TREE,
  "tree.disposed": TREE,
  "validation.started": TRIG,
  "validation.completed": {
    required: { trigger: TRIGGER, issueCount: COUNT, pendingCount: COUNT },
  },
  "validation.cancelled": TRIG,
  "array.mutated": { required: { operation: OPERATION, count: COUNT } },
};

export class FormDiagnosticsEmitter {
  walking = 0;
  wave = 0;
  activeRevision = 0;
  terminal = true;
  disposed = false;
  constructor(readonly channel: DiagnosticsChannel) {}
  get isActive(): boolean {
    return this.channel.isActive && !this.disposed;
  }
  emit(name: string, payload: Record<string, boolean | number | string>): void {
    if (!this.channel.isActive || (this.disposed && name[0] !== "v")) return;
    try {
      this.channel.emit(name, payload);
    } catch {
      /* observational */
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
    if (revision === this.activeRevision) this.terminalEmit("submission.cancelled", { revision });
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
}

export function walkCount(node: FormNode, pending: boolean): number {
  if (node.kind === "field") return pending ? +node.pending.get() : 1;
  const kids = getInternalNode(node)?.getDirectChildNodes();
  let count = 0;
  if (kids) for (let i = 0; i < kids.length; i++) count += walkCount(kids[i]!, pending);
  return count;
}

function bindHost(node: FormNode, emitter: FormDiagnosticsEmitter): void {
  const internal = getInternalNode(node);
  if (internal) {
    internal.diag = emitter;
    const kids = internal.getDirectChildNodes();
    for (let i = 0; i < kids.length; i++) bindHost(kids[i]!, emitter);
  }
}

export function notifyUnregisteredChild(node: FormNode): void {
  const internal = getInternalNode(node);
  if (!internal?.diag) return;
  for (const child of internal.getDirectChildNodes()) notifyUnregisteredChild(child);
  internal.diag = undefined;
}

function hostOf(node: FormNode): FormDiagnosticsEmitter | undefined {
  const emitter = getInternalNode(node)?.diag;
  return emitter?.isActive ? emitter : undefined;
}

export function notifyRegisteredChild(parent: FormNode, child: FormNode): void {
  const emitter = hostOf(parent);
  if (emitter) bindHost(child, emitter);
}

export function notifyArrayMutation(array: FieldArray, operation?: string): void {
  const emitter = hostOf(array);
  if (!emitter) return;
  bindHost(array, emitter);
  if (operation) emitter.emit("array.mutated", { operation, count: array.items.get().length });
}

export function attachFormDiagnostics<TFields extends Record<string, unknown>>(
  form: FormInstance<TFields>,
  diagnostics: Diagnostics | undefined,
): FormDiagnosticsEmitter | undefined {
  if (diagnostics === undefined) return undefined;
  try {
    if (diagnostics.mode === "off") return undefined;
    const factory = (ViiCore as { createDiagnosticsChannel?: unknown }).createDiagnosticsChannel;
    if (typeof factory !== "function") return undefined;
    const channel = (factory as (d: Diagnostics, o: object) => DiagnosticsChannel)(diagnostics, {
      package: "@vii-labs/form",
      namespace: "form",
      events: EVENTS,
    });
    if (!channel?.isActive) return undefined;
    const emitter = new FormDiagnosticsEmitter(channel);
    bindHost(form, emitter);
    return emitter;
  } catch {
    return undefined;
  }
}

export function observeValidation<T>(
  node: FormNode,
  trigger: ValidationTriggerMode,
  run: () => T,
  isCancelled: (asyncWave: boolean) => boolean,
  pendingCount?: () => number,
): T {
  const emitter = hostOf(node);
  if (!emitter || emitter.walking) return run();
  emitter.walking = 1;
  try {
    emitter.emit("validation.started", { trigger });
  } catch {
    /* observational */
  }
  let wave = 0;
  const finish = (failed: boolean, asyncWave: boolean): void => {
    try {
      if (failed || isCancelled(asyncWave) || (node.kind === "form" && emitter.wave !== wave))
        emitter.emit("validation.cancelled", { trigger });
      else
        emitter.emit("validation.completed", {
          trigger,
          issueCount: node.issues.get().length,
          pendingCount: pendingCount ? pendingCount() : +node.pending.get(),
        });
    } catch {
      /* observational */
    }
  };
  try {
    const result = run();
    wave = emitter.wave;
    emitter.walking = 0;
    if (result !== null && typeof result === "object" && "then" in result) {
      return (result as unknown as Promise<unknown>).then(
        (value) => (finish(false, true), value),
        (error: unknown) => {
          finish(true, true);
          throw error;
        },
      ) as T;
    }
    finish(false, false);
    return result;
  } catch (error) {
    emitter.walking = 0;
    finish(true, false);
    throw error;
  }
}
