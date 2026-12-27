"use client";

/**
 * Vii Form React adapter entrypoint (`@vii-labs/form/react`).
 *
 * Exposes React hooks over Vii Form reactive nodes using useSyncExternalStore:
 * - useField (fine-grained leaf field state & actions)
 * - useForm (root form aggregate state & submission lifecycle)
 * - useFieldArray (repeatable collection state & stable identity actions)
 * - useFormAction (React 19 form action bridge)
 */

export { useField } from "./use-field.js";
export { useForm } from "./use-form.js";
export { useFieldArray } from "./use-field-array.js";
export { FormProvider, useFormContext } from "./context.js";
export { useController, Controller } from "./use-controller.js";
export { useFormAction } from "./use-form-action.js";

export type {
  ControllerFieldState,
  ControllerProps,
  ControllerRenderProps,
  FormProviderProps,
  ReactArrayBinding,
  ReactArraySnapshot,
  ReactFieldBinding,
  ReactFieldSnapshot,
  ReactFormBinding,
  ReactFormSnapshot,
  UseControllerOptions,
  UseControllerReturn,
} from "./types.js";

export type {
  FormAction,
  FormElementRef,
  UseFormActionOptions,
  UseFormActionResult,
} from "./use-form-action.js";
