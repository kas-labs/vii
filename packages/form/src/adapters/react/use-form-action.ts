import { useCallback, useEffect, useRef, type Ref } from "react";
import type {
  FormFieldsRecord,
  FormInstance,
  FormValues,
  SubmitAction,
  SubmitOptions,
} from "../../core/types.js";

export interface UseFormActionOptions<TFields extends FormFieldsRecord, TResult = void> {
  readonly form: FormInstance<TFields>;
  readonly formRef?: Ref<HTMLFormElement>;
  readonly action?: SubmitAction<FormValues<TFields>, TResult>;
  readonly submitOptions?: SubmitOptions;
  readonly onSubmitException?: (error: unknown) => void;
}

export type FormAction = (formData: FormData) => Promise<void>;
export type FormElementRef = (node: HTMLFormElement | null) => void;
export interface UseFormActionResult {
  readonly action: FormAction;
  readonly formRef: FormElementRef;
}

function preventFormReset(event: Event): void {
  event.preventDefault();
}

function attachConsumerRef(ref: Ref<HTMLFormElement> | undefined, node: HTMLFormElement) {
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : null;
  }
  if (ref) ref.current = node;
  return null;
}

function detachConsumerRef(ref: Ref<HTMLFormElement> | undefined, cleanup: (() => void) | null) {
  if (cleanup) cleanup();
  else if (typeof ref === "function") ref(null);
  else if (ref) ref.current = null;
}

export function useFormAction<TFields extends FormFieldsRecord, TResult = void>(
  options: UseFormActionOptions<TFields, TResult>,
): UseFormActionResult {
  const consumerRef = useRef(options.formRef);
  const cleanupRef = useRef<(() => void) | null>(null);
  const nodeRef = useRef<HTMLFormElement | null>(null);
  const formRef = useCallback((node: HTMLFormElement | null): void => {
    if (node) {
      node.addEventListener("reset", preventFormReset);
      if (nodeRef.current !== node) {
        if (nodeRef.current) detachConsumerRef(consumerRef.current, cleanupRef.current);
        cleanupRef.current = attachConsumerRef(consumerRef.current, node);
      }
    } else if (nodeRef.current) {
      detachConsumerRef(consumerRef.current, cleanupRef.current);
      cleanupRef.current = null;
    }
    nodeRef.current = node;
  }, []);

  useEffect(() => {
    const next = options.formRef;
    if (consumerRef.current === next) return;
    const node = nodeRef.current;
    if (node) {
      detachConsumerRef(consumerRef.current, cleanupRef.current);
      cleanupRef.current = attachConsumerRef(next, node);
    }
    consumerRef.current = next;
  }, [options.formRef]);

  const { form, action: submitAction, submitOptions, onSubmitException } = options;
  const action = useCallback(
    async (formData: FormData): Promise<void> => {
      void formData;
      try {
        await form.submit(submitAction, submitOptions);
      } catch (error) {
        if (!onSubmitException) throw error;
        try {
          onSubmitException(error);
        } catch {
          // Contain callback exceptions.
        }
      }
    },
    [form, submitAction, submitOptions, onSubmitException],
  );

  return { action, formRef };
}
