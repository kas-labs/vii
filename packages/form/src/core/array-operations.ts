import type { FieldIssue, ValidationTriggerMode } from "../validation/types.js";
import { collectThenable, settleValidation } from "./internal.js";
import type { FormFieldsRecord, FormNode } from "./tree-types.js";

/**
 * Asserts that an index is an integer within bounds.
 */
export function assertIntegerIndex(index: number, max: number, inclusive: boolean): void {
  if (typeof index !== "number" || !Number.isInteger(index)) {
    throw new TypeError(
      `Index must be an integer, received ${typeof index === "number" ? index : typeof index}`,
    );
  }
  const upper = inclusive ? max : max - 1;
  if (index < 0 || index > upper) {
    throw new RangeError(`Index ${index} is out of bounds for FieldArray of length ${max}`);
  }
}

/**
 * Recursively validates a form node (field, group, or array).
 */
export function validateNode(
  node: FormNode,
  trigger?: ValidationTriggerMode,
): Promise<readonly FieldIssue[]> | readonly FieldIssue[] {
  if ("validate" in node && typeof (node as { validate?: unknown }).validate === "function") {
    return (
      node as {
        validate: (
          t?: ValidationTriggerMode,
        ) => Promise<readonly FieldIssue[]> | readonly FieldIssue[];
      }
    ).validate(trigger);
  }
  if (node.kind === "group") {
    const group = node as unknown as {
      fields: FormFieldsRecord;
      issues: { get(): readonly FieldIssue[] };
    };
    const keys = Object.keys(group.fields);
    const promises: Promise<readonly FieldIssue[]>[] = [];
    for (let i = 0; i < keys.length; i++) {
      collectThenable(promises, validateNode(group.fields[keys[i]!]!, trigger));
    }
    return settleValidation(promises, group.issues);
  }
  return [];
}
