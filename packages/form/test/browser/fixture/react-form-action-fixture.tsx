import React, { Component, StrictMode, useMemo, useRef, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createField, createForm, type FormInstance } from "@vii-labs/form";
import { useField, useForm, useFormAction } from "@vii-labs/form/react";

type P3cForm = FormInstance<{
  title: ReturnType<typeof createField<string>>;
  notes: ReturnType<typeof createField<string>>;
  agree: ReturnType<typeof createField<boolean>>;
  plan: ReturnType<typeof createField<string>>;
  color: ReturnType<typeof createField<string>>;
}>;

interface P3cOptions {
  outcome: string;
  contain: boolean;
  boundary: boolean;
  late: boolean;
  strict: boolean;
  inline: string;
  timing: string;
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    return this.state.failed ? <p id="p3c-boundary">boundary</p> : this.props.children;
  }
}

function createP3cForm(): P3cForm {
  return createForm({
    fields: {
      title: createField({
        initialValue: "initial-title",
        rules: [
          (value: string) =>
            value.length === 0 ? { code: "required", message: "Required" } : null,
        ],
      }),
      notes: createField({ initialValue: "initial-notes" }),
      agree: createField({ initialValue: false }),
      plan: createField({ initialValue: "basic" }),
      color: createField({ initialValue: "red" }),
    },
  });
}

function P3cFormView({
  form,
  options,
  formKey,
}: {
  form: P3cForm;
  options: P3cOptions;
  formKey: number;
}) {
  const title = useField(form.fields.title);
  const notes = useField(form.fields.notes);
  const agree = useField(form.fields.agree);
  const plan = useField(form.fields.plan);
  const color = useField(form.fields.color);
  const snapshot = useForm(form);
  const ownRef = useRef<HTMLFormElement>(null);
  const [busyLabel, setBusyLabel] = useState("idle");

  const submitAction = async () => {
    if (options.timing === "before") setBusyLabel("before");
    await new Promise((resolve) => setTimeout(resolve, 30));
    if (options.timing === "after") setBusyLabel("after");
    if (options.outcome === "throw" || options.outcome === "duplicate") {
      await new Promise((resolve) =>
        setTimeout(resolve, options.outcome === "duplicate" ? 800 : 80),
      );
      if (options.outcome === "throw") throw new Error("save failed");
    }
    if (options.outcome === "server-invalid") {
      return {
        ok: false as const,
        issues: [{ code: "server", message: "Rejected", path: ["title"] }],
      };
    }
    return { ok: true as const, result: undefined };
  };

  const hook = useFormAction({
    form,
    action: options.inline === "action" ? () => submitAction() : submitAction,
    formRef:
      options.inline === "formRef"
        ? (node) => {
            ownRef.current = node;
          }
        : ownRef,
    submitOptions: options.outcome === "duplicate" ? { duplicatePolicy: "reject" } : undefined,
    onSubmitException: options.contain ? () => undefined : undefined,
  });

  const formNode = (
    <form
      key={formKey}
      id="p3c-form"
      ref={
        options.inline === "compose"
          ? (node) => {
              hook.formRef(node);
              ownRef.current = node;
            }
          : hook.formRef
      }
      action={options.inline === "action" ? (formData) => hook.action(formData) : hook.action}
    >
      <label htmlFor="p3c-title">Title</label>
      <input
        id="p3c-title"
        name="title"
        value={title.rawValue}
        onChange={(e) => title.setRawValue(e.target.value)}
      />
      <label htmlFor="p3c-notes">Notes</label>
      <textarea
        id="p3c-notes"
        name="notes"
        value={notes.rawValue}
        onChange={(e) => notes.setRawValue(e.target.value)}
      />
      <label htmlFor="p3c-agree">Agree</label>
      <input
        id="p3c-agree"
        name="agree"
        type="checkbox"
        checked={agree.value}
        onChange={(e) => agree.setValue(e.target.checked)}
      />
      <label>
        <input
          id="p3c-color-red"
          name="color"
          type="radio"
          checked={color.value === "red"}
          onChange={() => color.setValue("red")}
        />{" "}
        red
      </label>
      <label>
        <input
          id="p3c-color-blue"
          name="color"
          type="radio"
          checked={color.value === "blue"}
          onChange={() => color.setValue("blue")}
        />{" "}
        blue
      </label>
      <label htmlFor="p3c-plan">Plan</label>
      <select
        id="p3c-plan"
        name="plan"
        value={plan.rawValue}
        onChange={(e) => plan.setRawValue(e.target.value)}
      >
        <option value="basic">basic</option>
        <option value="pro">pro</option>
      </select>
      <button id="p3c-submit" type="submit">
        Save
      </button>
      <button id="p3c-restore" type="reset">
        Restore
      </button>
      <button id="p3c-vii-reset" type="button" onClick={() => form.reset()}>
        Vii reset
      </button>
      <p id="p3c-status">{snapshot.submissionStatus}</p>
      <p id="p3c-busy">{busyLabel}</p>
      {snapshot.submissionStatus === "failed" ? <p id="p3c-failed">Save failed</p> : null}
    </form>
  );

  return options.boundary ? <Boundary>{formNode}</Boundary> : formNode;
}

function P3cApp({ form, options }: { form: P3cForm; options: P3cOptions }) {
  const [mounted, setMounted] = useState(!options.late);
  const [formKey, setFormKey] = useState(0);
  const view = useMemo(
    () =>
      mounted ? (
        <P3cFormView form={form} options={options} formKey={formKey} />
      ) : (
        <p id="p3c-waiting">waiting</p>
      ),
    [form, formKey, mounted, options],
  );

  (window as Window & { __viiP3c?: Record<string, unknown> }).__viiP3c = {
    mountForm: () => setMounted(true),
    replaceForm: () => setFormKey((key) => key + 1),
    form,
  };

  return (
    <div>
      <button id="p3c-mount" type="button" onClick={() => setMounted(true)}>
        Mount
      </button>
      <button id="p3c-replace" type="button" onClick={() => setFormKey((key) => key + 1)}>
        Replace
      </button>
      {view}
    </div>
  );
}

export function mountReactFormAction(app: HTMLElement): void {
  app.innerHTML = `<div id="p3c-root"></div>`;
  const params = new URLSearchParams(window.location.search);
  const options: P3cOptions = {
    outcome: params.get("outcome") ?? "succeeded",
    contain: params.get("contain") === "1",
    boundary: params.get("boundary") === "1",
    late: params.get("late") === "1",
    strict: params.get("strict") === "1",
    inline: params.get("inline") ?? "",
    timing: params.get("timing") ?? "",
  };
  const form = createP3cForm();
  const tree = options.strict ? (
    <StrictMode>
      <P3cApp form={form} options={options} />
    </StrictMode>
  ) : (
    <P3cApp form={form} options={options} />
  );
  const root: Root = createRoot(document.getElementById("p3c-root")!);
  root.render(tree);
}
