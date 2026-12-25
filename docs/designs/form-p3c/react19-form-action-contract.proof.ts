/**
 * P3c documentation proof. Not production code and not a package export.
 *
 * Uses repository-pinned `@types/react@19.2.17` from `packages/form`.
 * No casts and no type augmentation.
 *
 * Run:
 *   pnpm exec tsc -p docs/designs/form-p3c/tsconfig.proof.json
 */
import type { FormHTMLAttributes, RefCallback } from "react";

type FormSubmitResult =
  | { readonly status: "succeeded"; readonly result: void }
  | { readonly status: "invalid"; readonly issues: readonly unknown[] }
  | { readonly status: "server-invalid"; readonly issues: readonly unknown[] }
  | { readonly status: "cancelled" };

type NativeFormActionProp = NonNullable<FormHTMLAttributes<HTMLFormElement>["action"]>;
type NativeFunctionAction = Extract<
  NativeFormActionProp,
  (formData: FormData) => void | Promise<void>
>;

/** Proposed P3c bridge. Matches the native React 19 function-action contract. */
type ProposedFormAction = (formData: FormData) => Promise<void>;

/** Previous P3c sketch. Rejected because the Action return is not void. */
type RejectedResultAction = (formData?: FormData) => Promise<FormSubmitResult>;

export function assignProposedToNativeContract(action: ProposedFormAction): NativeFunctionAction {
  return action;
}

export function assignProposedToFormAttribute(
  action: ProposedFormAction,
): FormHTMLAttributes<HTMLFormElement> {
  return { action };
}

export function rejectedResultActionIsNotNative(
  action: RejectedResultAction,
): NativeFunctionAction {
  // @ts-expect-error Promise<FormSubmitResult> is not assignable to void | Promise<void>
  return action;
}

export function rejectedResultActionIsNotFormAttribute(
  action: RejectedResultAction,
): FormHTMLAttributes<HTMLFormElement> {
  // @ts-expect-error Promise<FormSubmitResult> does not satisfy the React 19 form action prop
  return { action };
}

export function requiredFormDataResultStillRejected(
  action: (formData: FormData) => Promise<FormSubmitResult>,
): NativeFunctionAction {
  // @ts-expect-error required FormData does not repair a non-void Action return
  return action;
}

/** Callback ref returned by the third review. React 18 and 19 both accept a void return. */
export type ProposedFormElementRef = (node: HTMLFormElement | null) => void;

export interface ProposedUseFormActionResult {
  readonly action: ProposedFormAction;
  readonly formRef: ProposedFormElementRef;
}

export function resultActionKeepsNativeContract(
  result: ProposedUseFormActionResult,
): NativeFunctionAction {
  return result.action;
}

export function resultObjectIsNotFormAction(
  result: ProposedUseFormActionResult,
): FormHTMLAttributes<HTMLFormElement> {
  // @ts-expect-error the hook result object is not a React 19 form action
  return { action: result };
}

export function callbackRefAssignsToReactRef(
  formRef: ProposedFormElementRef,
): RefCallback<HTMLFormElement> {
  return formRef;
}
