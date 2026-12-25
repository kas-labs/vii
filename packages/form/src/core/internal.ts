import type { Scope } from "@vii-labs/core";
import type { FormDiagnosticsEmitter } from "../diagnostics/runtime.js";
import type { ServerIssue } from "../submission/types.js";
import type { FieldIssue, ValidationTriggerMode } from "../validation/types.js";
import type { FieldState, FormFieldsRecord, FormNode } from "./types.js";

/**
 * Unique symbol used to attach and retrieve internal node lifecycle metadata.
 * Module-local to prevent accidental global symbol registry collision.
 */
export const FORM_NODE_INTERNAL = Symbol("vii.form.node.internal");

/**
 * Explicit internal lifecycle ownership state.
 */
export type NodeOwnership = "standalone" | "external-scope" | "tree" | "disposed";

/**
 * Internal interface implemented by all form tree nodes (fields, groups, arrays, and root form).
 */
export interface FormNodeInternal<T = unknown> {
  readonly kind: "field" | "group" | "form" | "array";
  readonly scope: Scope;
  ownership: NodeOwnership;
  assertActive(): void;
  reinitialize(nextBaseline: T): void;
  getDirectChildNodes(): readonly FormNode[];
  disposeFromOwner(): void;
  getOwnershipHandleCount?(): number;
  clearServerIssues?(): void;
  setServerIssues?(issues: readonly ServerIssue[]): void;
  notifyMutation?(): void;
  onMutation?: () => void;
  dependencies?: Set<FieldState<unknown, unknown>>;
  dependents?: Set<FieldState<unknown, unknown>>;
  scheduleDependentValidation?: (trigger: ValidationTriggerMode) => void;
  cancelActiveValidation?: () => void;
  treeRoot?: unknown;
  diag?: FormDiagnosticsEmitter | undefined;
  validationCtrl?: { wave?: number[] | undefined };
}

/**
 * Attaches internal lifecycle metadata to a public form node instance.
 */
export function attachInternalNode<T>(node: object, internal: FormNodeInternal<T>): void {
  Object.defineProperty(node, FORM_NODE_INTERNAL, {
    value: internal,
    writable: false,
    enumerable: false,
    configurable: false,
  });
}

/**
 * Retrieves internal lifecycle metadata from a candidate form node instance.
 */
export function getInternalNode<T = unknown>(node: unknown): FormNodeInternal<T> | undefined {
  if (node === null || typeof node !== "object") {
    return undefined;
  }
  return (node as Record<symbol, FormNodeInternal<T>>)[FORM_NODE_INTERNAL];
}

/**
 * Safely defines an own property on a target object without invoking prototype setters.
 * Protects against prototype pollution when handling keys like "__proto__", "constructor", "prototype".
 */
export function safeDefineProperty(target: object, propertyKey: string, value: unknown): void {
  Object.defineProperty(target, propertyKey, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });
}

/**
 * Safely checks whether target object has an own property matching propertyKey.
 */
export function safeHasProperty(target: unknown, propertyKey: string): boolean {
  return (
    target !== null &&
    typeof target === "object" &&
    Object.prototype.hasOwnProperty.call(target, propertyKey)
  );
}

export function collectThenable<T>(promises: Promise<T>[], result: unknown): void {
  if (result && typeof (result as Promise<unknown>).then === "function") {
    promises.push(result as Promise<T>);
  }
}

export function appendIssues(collected: FieldIssue[], issues: readonly FieldIssue[]): void {
  for (let i = 0; i < issues.length; i++) collected.push(issues[i]!);
}

export function settleValidation<T>(
  promises: Promise<unknown>[],
  issues: { get(): T },
): Promise<T> | T {
  return promises.length > 0 ? Promise.all(promises).then(() => issues.get()) : issues.get();
}

export function prefixIssues(
  collected: FieldIssue[],
  prefix: string | number,
  childIssues: readonly FieldIssue[],
): void {
  for (let j = 0; j < childIssues.length; j++) {
    const iss = childIssues[j]!;
    collected.push({ ...iss, path: Object.freeze([prefix, ...(iss.path ?? [])]) });
  }
}

/**
 * Validates that a candidate child node is adoptable without mutating its ownership.
 */
export function validateAdoptableChild(child: unknown, label = "node"): FormNodeInternal {
  const kind =
    child !== null && typeof child === "object" ? (child as { kind?: unknown }).kind : undefined;
  if (kind !== "field" && kind !== "group" && kind !== "array") {
    throw new TypeError(
      `Invalid form node at "${label}": expected a FieldState, FieldGroup, or FieldArray`,
    );
  }

  const childInternal = getInternalNode(child);
  if (!childInternal) {
    throw new TypeError(`Invalid form node at "${label}": missing internal lifecycle metadata`);
  }

  if (childInternal.ownership === "disposed") {
    throw new Error(`Cannot adopt node at "${label}": node is disposed`);
  }

  if (childInternal.ownership === "tree") {
    throw new Error(
      `Cannot adopt node at "${label}": node is already part of another form or group`,
    );
  }

  if (childInternal.ownership === "external-scope") {
    throw new Error(`Cannot adopt node at "${label}": node already has an external Scope owner`);
  }

  return childInternal;
}

/**
 * Commits adoption of a pre-validated child node to a parent scope.
 */
export function commitChildAdoption(
  parentScope: Scope,
  childInternal: FormNodeInternal,
  onMutation?: () => void,
): () => void {
  if (childInternal.dependencies) {
    for (const dep of childInternal.dependencies) {
      const depInternal = getInternalNode(dep);
      if (
        depInternal &&
        depInternal.treeRoot !== undefined &&
        depInternal.treeRoot !== parentScope
      ) {
        throw new Error("Cannot adopt field: dependency belongs to a different form tree");
      }
    }
  }
  if (childInternal.dependents) {
    for (const dep of childInternal.dependents) {
      const depInternal = getInternalNode(dep);
      if (
        depInternal &&
        depInternal.treeRoot !== undefined &&
        depInternal.treeRoot !== parentScope
      ) {
        throw new Error("Cannot adopt field: dependent belongs to a different form tree");
      }
    }
  }

  childInternal.ownership = "tree";
  childInternal.treeRoot = parentScope;
  if (onMutation) {
    childInternal.onMutation = onMutation;
  }
  const detachFromScope = parentScope.use(() => {
    childInternal.treeRoot = undefined;
    childInternal.disposeFromOwner();
  });
  return (): void => {
    detachFromScope();
    childInternal.treeRoot = undefined;
    childInternal.disposeFromOwner();
  };
}

/**
 * Validates and attaches a single child node to a parent scope transactionally.
 */
export function adoptChildNode(
  parentScope: Scope,
  child: unknown,
  label = "node",
  onMutation?: () => void,
): { internal: FormNodeInternal; detach: () => void } {
  const childInternal = validateAdoptableChild(child, label);
  const detach = commitChildAdoption(parentScope, childInternal, onMutation);
  return { internal: childInternal, detach };
}

/**
 * Validates and attaches child nodes to a parent scope transactionally in two phases.
 * If any child validation fails, zero child ownership mutations occur.
 */
export function adoptChildNodes<TFields extends FormFieldsRecord>(
  parentScope: Scope,
  fields: TFields,
  fieldKeys: readonly string[],
  onMutation?: () => void,
): (() => void)[] {
  // Phase 1: Validate all children without mutating any ownership state
  const childInternals: FormNodeInternal[] = [];
  for (let i = 0; i < fieldKeys.length; i++) {
    const key = fieldKeys[i]!;
    const child = fields[key] as unknown;
    childInternals.push(validateAdoptableChild(child, key));
  }

  // Phase 2: Commit all adoptions transactionally
  const detachFns: (() => void)[] = [];
  for (let i = 0; i < childInternals.length; i++) {
    detachFns.push(commitChildAdoption(parentScope, childInternals[i]!, onMutation));
  }
  return detachFns;
}
