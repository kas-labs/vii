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

function writeFormRef(ref: Ref<HTMLFormElement> | undefined, node: HTMLFormElement | null): void {
  if (typeof ref === "function") ref(node);
  else if (ref) ref.current = node;
}

export function useFormAction<TFields extends FormFieldsRecord, TResult = void>(
  options: UseFormActionOptions<TFields, TResult>,
): UseFormActionResult {
  const latest = useRef(options);
  const consumerRef = useRef(options.formRef);
  const nodeRef = useRef<HTMLFormElement | null>(null);
  const formRef = useCallback((node: HTMLFormElement | null): void => {
    if (node) node.addEventListener("reset", preventFormReset);
    writeFormRef(consumerRef.current, node);
    nodeRef.current = node;
  }, []);

  useEffect(() => {
    latest.current = options;
    const previous = consumerRef.current;
    const next = options.formRef;
    if (previous === next) return;
    const node = nodeRef.current;
    if (node) {
      writeFormRef(previous, null);
      writeFormRef(next, node);
    }
    consumerRef.current = next;
  }, [options, options.formRef]);

  const action = useCallback(async (formData: FormData): Promise<void> => {
    void formData;
    const current = latest.current;
    try {
      await current.form.submit(current.action, current.submitOptions);
    } catch (error) {
      const contain = current.onSubmitException;
      if (!contain) throw error;
      try {
        contain(error);
      } catch {
        // Contain callback exceptions, matching Vanilla bindForm.
      }
    }
  }, []);

  return { action, formRef };
}
