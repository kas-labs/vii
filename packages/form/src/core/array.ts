import { batch, computed, createScope, state, type Scope } from "@vii-labs/core";
import { notifyArrayMutation, notifyUnregisteredChild } from "../diagnostics/runtime.js";
import type { ServerIssue } from "../submission/types.js";
import type { FieldIssue, ValidationTriggerMode } from "../validation/types.js";
import {
  commitArrayItemsAdoption,
  commitItemAdoption,
  preflightArrayItems,
} from "./array-adoption.js";
import { ArrayBaselineTracker } from "./array-baseline.js";
import { assertIntegerIndex, validateNode } from "./array-operations.js";
import type { CreateFieldArrayOptions, FieldArray, FieldArrayItem } from "./array-types.js";
import { attachInternalNode, type FormNodeInternal, type NodeOwnership } from "./internal.js";
import type { FormNode, FormRawValueFor, FormValueFor } from "./tree-types.js";

/**
 * Creates a reactive repeatable collection node with stable item identity.
 */
export function createFieldArray<TItemNode extends FormNode = FormNode>(
  options?: CreateFieldArrayOptions<TItemNode>,
): FieldArray<TItemNode> {
  const scope = options?.scope;
  const keyExtractor = options?.keyExtractor;
  let disposed = false;
  let ownership: NodeOwnership = scope ? "external-scope" : "standalone";

  const assertActive = (): void => {
    if (disposed) {
      throw new Error("Array is disposed");
    }
  };

  const arrayScope = scope ? scope.createChild({ name: "array" }) : createScope({ name: "array" });
  const serverIssuesState = state<readonly ServerIssue[]>([]);
  const scopesMap = new Map<string, Scope>();

  // Phase 1: Preflight entire initial items list without mutating any candidate node
  const rawItems = options?.items ?? [];
  const preparedInitial = preflightArrayItems(rawItems, new Set(), keyExtractor);

  // Phase 2: Commit adoption for all pre-validated items
  const { items: initialItems, scopes: initialScopes } = commitArrayItemsAdoption(
    arrayScope,
    preparedInitial,
    () => {
      internal.notifyMutation?.();
    },
  );
  for (let i = 0; i < initialScopes.length; i++) {
    const [id, itemScope] = initialScopes[i]!;
    scopesMap.set(id, itemScope);
  }

  const baselineTracker = new ArrayBaselineTracker<TItemNode>(initialItems);
  const itemsState = state<readonly FieldArrayItem<TItemNode>[]>(Object.freeze(initialItems));
  let detachFromParent: (() => void) | undefined;

  const performDisposal = (): void => {
    if (disposed) return;
    disposed = true;
    ownership = "disposed";
    internal.ownership = "disposed";
    detachFromParent?.();
    for (const itemScope of scopesMap.values()) {
      itemScope.dispose();
    }
    scopesMap.clear();
    arrayScope.dispose();
  };

  const dispose = (): void => {
    if (internal.ownership === "tree") {
      throw new Error("Cannot dispose an adopted array directly; dispose its owning form or group");
    }
    performDisposal();
  };

  if (scope) {
    detachFromParent = scope.use(() => {
      performDisposal();
    });
  }

  const valueComputed = arrayScope.run(() =>
    computed(() => {
      const items = itemsState.get();
      const result: FormValueFor<TItemNode>[] = new Array(items.length);
      for (let i = 0; i < items.length; i++) {
        result[i] = items[i]!.node.value.get() as FormValueFor<TItemNode>;
      }
      return result;
    }),
  );

  const rawValueComputed = arrayScope.run(() =>
    computed(() => {
      const items = itemsState.get();
      const result: FormRawValueFor<TItemNode>[] = new Array(items.length);
      for (let i = 0; i < items.length; i++) {
        result[i] = items[i]!.node.rawValue.get() as FormRawValueFor<TItemNode>;
      }
      return result;
    }),
  );

  const dirtyComputed = arrayScope.run(() =>
    computed(() => {
      const items = itemsState.get();
      return baselineTracker.isDirty(items);
    }),
  );

  const touchedComputed = arrayScope.run(() =>
    computed(() => {
      const items = itemsState.get();
      for (let i = 0; i < items.length; i++) {
        if (items[i]!.node.touched.get()) return true;
      }
      return false;
    }),
  );

  const pendingComputed = arrayScope.run(() =>
    computed(() => {
      const items = itemsState.get();
      for (let i = 0; i < items.length; i++) {
        if (items[i]!.node.pending.get()) return true;
      }
      return false;
    }),
  );

  const validComputed = arrayScope.run(() =>
    computed(() => {
      if (serverIssuesState.get().length > 0) return false;
      const items = itemsState.get();
      for (let i = 0; i < items.length; i++) {
        if (!items[i]!.node.valid.get()) return false;
      }
      return true;
    }),
  );

  const invalidComputed = arrayScope.run(() => computed(() => !validComputed.get()));

  const issuesComputed = arrayScope.run(() =>
    computed(() => {
      const collected: FieldIssue[] = [];
      const items = itemsState.get();
      for (let i = 0; i < items.length; i++) {
        const childIssues = items[i]!.node.issues.get();
        for (let j = 0; j < childIssues.length; j++) {
          const iss = childIssues[j]!;
          const prefix = [i, ...(iss.path ?? [])];
          collected.push({ ...iss, path: Object.freeze(prefix) });
        }
      }
      const ownServer = serverIssuesState.get();
      for (let i = 0; i < ownServer.length; i++) {
        collected.push(ownServer[i]!);
      }
      return Object.freeze(collected);
    }),
  );

  const insert = (
    index: number,
    node: TItemNode,
    operation: "append" | "prepend" | "insert" = "insert",
  ): FieldArrayItem<TItemNode> => {
    assertActive();
    const current = itemsState.get();
    assertIntegerIndex(index, current.length, true);

    // Phase 1: Preflight single candidate against active/retained keys without mutation
    const existingKeys = new Set(scopesMap.keys());
    const [prepared] = preflightArrayItems([node], existingKeys, keyExtractor);

    // Phase 2: Commit adoption
    const { item, itemScope } = commitItemAdoption(arrayScope, prepared!, () => {
      internal.notifyMutation?.();
    });
    scopesMap.set(item.id, itemScope);

    batch(() => {
      const next = [...itemsState.get()];
      next.splice(index, 0, item);
      itemsState.set(Object.freeze(next));
    });
    noteArray(operation);
    return item;
  };

  const remove = (index: number): void => {
    assertActive();
    const current = itemsState.get();
    assertIntegerIndex(index, current.length, false);
    const item = current[index]!;
    const itemScope = scopesMap.get(item.id);

    batch(() => {
      const next = [...itemsState.get()];
      next.splice(index, 1);
      itemsState.set(Object.freeze(next));
      baselineTracker.handleItemRemoval(item, itemScope, scopesMap);
    });
    notifyUnregisteredChild(item.node);
    noteArray("remove");
  };

  const move = (fromIndex: number, toIndex: number): void => {
    assertActive();
    const current = itemsState.get();
    assertIntegerIndex(fromIndex, current.length, false);
    assertIntegerIndex(toIndex, current.length, false);
    if (fromIndex === toIndex) return;
    batch(() => {
      const next = [...itemsState.get()];
      const item = next.splice(fromIndex, 1)[0]!;
      next.splice(toIndex, 0, item);
      itemsState.set(Object.freeze(next));
    });
    noteArray("move");
  };

  const swap = (indexA: number, indexB: number): void => {
    assertActive();
    const current = itemsState.get();
    assertIntegerIndex(indexA, current.length, false);
    assertIntegerIndex(indexB, current.length, false);
    if (indexA === indexB) return;
    batch(() => {
      const next = [...itemsState.get()];
      const itemA = next[indexA]!;
      next[indexA] = next[indexB]!;
      next[indexB] = itemA;
      itemsState.set(Object.freeze(next));
    });
    noteArray("swap");
  };

  const clear = (): void => {
    assertActive();
    const current = itemsState.get();
    if (current.length === 0) return;
    batch(() => {
      itemsState.set(Object.freeze([]));
      for (let i = 0; i < current.length; i++) {
        const item = current[i]!;
        baselineTracker.handleItemRemoval(item, scopesMap.get(item.id), scopesMap);
        notifyUnregisteredChild(item.node);
      }
    });
    noteArray("clear");
  };

  const validate = (
    trigger: ValidationTriggerMode = "manual",
  ): Promise<readonly FieldIssue[]> | readonly FieldIssue[] => {
    assertActive();
    const current = itemsState.get();
    const promises: Promise<readonly FieldIssue[]>[] = [];
    for (let i = 0; i < current.length; i++) {
      const res = validateNode(current[i]!.node, trigger);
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
    const current = itemsState.get();
    batch(() => {
      serverIssuesState.set([]);
      const restored = baselineTracker.performReset(current, scopesMap);
      itemsState.set(restored);
    });
    for (let i = 0; i < current.length; i++) notifyUnregisteredChild(current[i]!.node);
    notifyArrayMutation(arrayState);
  };

  const noteArray = (operation: string): void => {
    internal.notifyMutation?.();
    notifyArrayMutation(arrayState, operation);
  };

  const reinitialize = (): void => {
    assertActive();
    serverIssuesState.set([]);
    const current = itemsState.get();
    baselineTracker.performReinitialize(current, scopesMap);
  };

  const arrayState: FieldArray<TItemNode> = {
    kind: "array",
    items: itemsState,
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
    append: (node) => insert(itemsState.get().length, node, "append"),
    prepend: (node) => insert(0, node, "prepend"),
    insert,
    remove,
    move,
    swap,
    clear,
    validate,
    reset,
    dispose,
  };

  const internal: FormNodeInternal<unknown> = {
    kind: "array",
    scope: arrayScope,
    ownership,
    assertActive,
    reinitialize,
    getDirectChildNodes: () => itemsState.get().map((it) => it.node),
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

  attachInternalNode(arrayState, internal);
  return arrayState;
}
