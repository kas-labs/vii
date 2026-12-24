import { batch, computed, createScope, state } from "@vii-labs/core";
import { notifyRegisteredChild, notifyUnregisteredChild } from "../diagnostics/runtime.js";
import type { ServerIssue } from "../submission/types.js";
import type { FieldIssue, ValidationTriggerMode } from "../validation/types.js";
import type { InternalGroupReinitializeInput } from "./baseline-types.js";
import {
  adoptChildNodes,
  adoptChildNode,
  attachInternalNode,
  safeDefineProperty,
  type FormNodeInternal,
  type NodeOwnership,
} from "./internal.js";
import { commitReinitializePlan, prepareReinitializePlan } from "./reinitialize-tree.js";
import type {
  CreateFieldGroupOptions,
  FieldGroup,
  FormFieldsRecord,
  FormRawValues,
  FormValues,
  OptionalKeys,
} from "./types.js";

/**
 * Creates a reactive nested field group aggregating child field and group nodes.
 *
 * Exposes typed child access, aggregate domain and raw presentation values,
 * recursive dirty/touched tracking, aggregate validation validity/pending/issues,
 * batched reset, and deterministic Scope lifecycle ownership.
 */
export function createFieldGroup<TFields extends FormFieldsRecord>(
  options: CreateFieldGroupOptions<TFields>,
): FieldGroup<TFields> {
  const { scope } = options;
  const fields = { ...options.fields } as TFields;
  const fieldKeysState = state<readonly string[]>(Object.keys(fields));
  let disposed = false;
  let ownership: NodeOwnership = scope ? "external-scope" : "standalone";

  const assertActive = (): void => {
    if (disposed) {
      throw new Error("Group is disposed");
    }
  };

  const groupScope = scope ? scope.createChild({ name: "group" }) : createScope({ name: "group" });
  const serverIssuesState = state<readonly ServerIssue[]>([]);

  const detachFns = new Map<string, () => void>();

  const initialDetachFns = adoptChildNodes(groupScope, fields, fieldKeysState.get(), () => {
    internal.notifyMutation?.();
  });

  const keys = fieldKeysState.get();
  for (let i = 0; i < keys.length; i++) {
    detachFns.set(keys[i]!, initialDetachFns[i]!);
  }

  let detachFromParent: (() => void) | undefined;

  const performDisposal = (): void => {
    if (disposed) {
      return;
    }
    disposed = true;
    ownership = "disposed";
    internal.ownership = "disposed";
    detachFromParent?.();
    groupScope.dispose();
  };

  const dispose = (): void => {
    if (internal.ownership === "tree") {
      throw new Error("Cannot dispose an adopted group directly; dispose its owning form or group");
    }
    performDisposal();
  };

  if (scope) {
    detachFromParent = scope.use(() => {
      performDisposal();
    });
  }

  const valueComputed = groupScope.run(() =>
    computed(() => {
      const result: Record<string, unknown> = {};
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        const key = fieldKeysState.get()[i]!;
        safeDefineProperty(result, key, fields[key]!.value.get());
      }
      return result as FormValues<TFields>;
    }),
  );

  const rawValueComputed = groupScope.run(() =>
    computed(() => {
      const result: Record<string, unknown> = {};
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        const key = fieldKeysState.get()[i]!;
        safeDefineProperty(result, key, fields[key]!.rawValue.get());
      }
      return result as FormRawValues<TFields>;
    }),
  );

  const dirtyComputed = groupScope.run(() =>
    computed(() => {
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        if (fields[fieldKeysState.get()[i]!]!.dirty.get()) {
          return true;
        }
      }
      return false;
    }),
  );

  const touchedComputed = groupScope.run(() =>
    computed(() => {
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        if (fields[fieldKeysState.get()[i]!]!.touched.get()) {
          return true;
        }
      }
      return false;
    }),
  );

  const pendingComputed = groupScope.run(() =>
    computed(() => {
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        if (fields[fieldKeysState.get()[i]!]!.pending.get()) {
          return true;
        }
      }
      return false;
    }),
  );

  const validComputed = groupScope.run(() =>
    computed(() => {
      if (serverIssuesState.get().length > 0) {
        return false;
      }
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        if (!fields[fieldKeysState.get()[i]!]!.valid.get()) {
          return false;
        }
      }
      return true;
    }),
  );

  const invalidComputed = groupScope.run(() => computed(() => !validComputed.get()));

  const issuesComputed = groupScope.run(() =>
    computed(() => {
      const collected: FieldIssue[] = [];
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        const key = fieldKeysState.get()[i]!;
        const childIssues = fields[key]!.issues.get();
        for (let j = 0; j < childIssues.length; j++) {
          const iss = childIssues[j]!;
          const prefix = [key, ...(iss.path ?? [])];
          collected.push({
            ...iss,
            path: Object.freeze(prefix),
          });
        }
      }
      const ownServer = serverIssuesState.get();
      for (let i = 0; i < ownServer.length; i++) {
        collected.push(ownServer[i]!);
      }
      return Object.freeze(collected);
    }),
  );

  const validate = (
    trigger: ValidationTriggerMode = "manual",
  ): Promise<readonly FieldIssue[]> | readonly FieldIssue[] => {
    assertActive();
    const promises: Promise<readonly FieldIssue[]>[] = [];
    for (let i = 0; i < fieldKeysState.get().length; i++) {
      const child = fields[fieldKeysState.get()[i]!]!;
      const res = child.validate(trigger);
      if (res && typeof (res as Promise<unknown>).then === "function") {
        promises.push(res as Promise<readonly FieldIssue[]>);
      }
    }
    if (promises.length > 0) {
      return Promise.all(promises).then(() => issuesComputed.get());
    }
    return issuesComputed.get();
  };

  const reset = (): void => {
    assertActive();
    batch(() => {
      serverIssuesState.set([]);
      for (let i = 0; i < fieldKeysState.get().length; i++) {
        fields[fieldKeysState.get()[i]!]!.reset();
      }
    });
  };

  const register = <K extends OptionalKeys<TFields>>(
    key: K,
    node: NonNullable<TFields[K]>,
  ): void => {
    assertActive();
    const strKey = String(key);
    const keys = fieldKeysState.get();
    if (keys.includes(strKey)) {
      throw new Error(`Duplicate child key "${strKey}" in group`);
    }

    const { detach: childDetach } = adoptChildNode(groupScope, node, strKey, () => {
      internal.notifyMutation?.();
    });

    batch(() => {
      fields[key] = node as TFields[K];
      const nextKeys = [...keys, strKey];
      fieldKeysState.set(Object.freeze(nextKeys));
      detachFns.set(strKey, childDetach);
    });

    internal.notifyMutation?.();
    notifyRegisteredChild(groupState, node);
  };

  const unregister = <K extends OptionalKeys<TFields>>(key: K): void => {
    assertActive();
    const strKey = String(key);
    const keys = fieldKeysState.get();
    const index = keys.indexOf(strKey);
    if (index === -1) return; // Idempotent teardown

    const detach = detachFns.get(strKey);
    const removed = fields[key];

    batch(() => {
      if (detach) {
        detach();
        detachFns.delete(strKey);
      }

      delete fields[key];
      const nextKeys = [...keys];
      nextKeys.splice(index, 1);
      fieldKeysState.set(Object.freeze(nextKeys));
    });

    internal.notifyMutation?.();
    if (removed) notifyUnregisteredChild(removed);
  };

  const reinitialize = (nextBaseline: InternalGroupReinitializeInput<TFields>): void => {
    assertActive();
    const plan = prepareReinitializePlan(fields, fieldKeysState.get(), nextBaseline);
    batch(() => {
      serverIssuesState.set([]);
      commitReinitializePlan(plan);
    });
  };

  const groupState: FieldGroup<TFields> = {
    kind: "group",
    fields,
    value: valueComputed,
    rawValue: rawValueComputed,
    touched: touchedComputed,
    dirty: dirtyComputed,
    pending: pendingComputed,
    valid: validComputed,
    invalid: invalidComputed,
    issues: issuesComputed,
    serverIssues: serverIssuesState,
    getValue: () => {
      assertActive();
      return valueComputed.get();
    },
    getRawValue: () => {
      assertActive();
      return rawValueComputed.get();
    },
    validate,
    reset,
    register,
    unregister,
    dispose,
  };

  const internal: FormNodeInternal<InternalGroupReinitializeInput<TFields>> = {
    kind: "group",
    scope: groupScope,
    ownership,
    assertActive,
    reinitialize,

    getDirectChildNodes: () => fieldKeysState.get().map((k) => fields[k]!),
    getOwnershipHandleCount: () => detachFns.size,
    disposeFromOwner: () => {
      performDisposal();
    },
    clearServerIssues: () => {
      serverIssuesState.set([]);
    },
    setServerIssues: (sIssues) => {
      serverIssuesState.set(Object.freeze(sIssues));
    },
    notifyMutation: () => {
      internal.onMutation?.();
    },
  };

  attachInternalNode(groupState, internal);

  return groupState;
}
