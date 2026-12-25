/**
 * @vitest-environment happy-dom
 */
import { createElement, StrictMode, useLayoutEffect, useState, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { describe, expect, it } from "vitest";
import { createField, createForm, type FormInstance } from "../../src/index.js";
import { useForm, useFormAction } from "../../src/adapters/react/index.js";

const reactTestGlobal = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean;
};
reactTestGlobal.IS_REACT_ACT_ENVIRONMENT = true;

type TitleForm = FormInstance<{ title: ReturnType<typeof createField<string>> }>;

function render(element: ReactElement): ReactTestRenderer {
  let renderer!: ReactTestRenderer;
  act(() => {
    renderer = create(element);
  });
  return renderer;
}

function createTitleForm(initialValue = "initial-title"): TitleForm {
  return createForm({
    fields: {
      title: createField({
        initialValue,
        rules: [
          (value: string) =>
            value.length === 0 ? { code: "required", message: "Required" } : null,
        ],
      }),
    },
  });
}

function mountAction(form: TitleForm, extra?: Record<string, unknown>) {
  const captured: {
    action?: (formData: FormData) => Promise<void>;
    formRef?: (node: HTMLFormElement | null) => void;
  } = {};

  function Probe() {
    const result = useFormAction({ form, ...extra });
    captured.action = result.action;
    captured.formRef = result.formRef;
    return createElement("span", null, "probe");
  }

  const renderer = render(createElement(Probe));
  return { renderer, captured };
}

describe("useFormAction", () => {
  it("ignores FormData and keeps FormSubmitResult on form.submit", async () => {
    const form = createTitleForm();
    const { captured } = mountAction(form, {
      action: async () => ({ ok: true }),
    });
    const hostile = new FormData();
    hostile.set("title", "injected");
    hostile.set("__proto__", "polluted");

    await captured.action!(hostile);

    expect(form.fields.title.value.get()).toBe("initial-title");
    const result = await form.submit(async () => ({ ok: true }));
    expect(result.status).toBe("succeeded");
    form.dispose();
  });

  it("resolves void after invalid and cancelled submissions", async () => {
    const form = createTitleForm("");
    const { captured } = mountAction(form, { action: async () => ({ ok: true }) });
    await expect(captured.action!(new FormData())).resolves.toBeUndefined();
    expect(form.submissionStatus.get()).toBe("idle");

    form.fields.title.setValue("ready");
    const pending = mountAction(form, {
      action: async (_value: unknown, { signal }: { signal: AbortSignal }) => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        if (signal.aborted) {
          return { ok: true };
        }
        return { ok: true };
      },
    });
    const inflight = pending.captured.action!(new FormData());
    await expect.poll(() => form.submitting.get()).toBe(true);
    form.cancelSubmit();
    await expect(inflight).resolves.toBeUndefined();
    expect(form.submissionStatus.get()).toBe("cancelled");
    form.dispose();
  });

  it("rethrows unexpected errors unless onSubmitException contains them", async () => {
    const form = createTitleForm();
    const exploding = mountAction(form, {
      action: async () => {
        throw new Error("save failed");
      },
    });
    await expect(exploding.captured.action!(new FormData())).rejects.toThrow("save failed");

    const contained: unknown[] = [];
    const containedMount = mountAction(form, {
      action: async () => {
        throw new Error("save failed");
      },
      onSubmitException: (error: unknown) => {
        contained.push(error);
        throw new Error("callback failed");
      },
    });
    await expect(containedMount.captured.action!(new FormData())).resolves.toBeUndefined();
    expect(contained).toHaveLength(1);
    expect(form.submissionStatus.get()).toBe("failed");
    form.dispose();
  });

  it("keeps formRef identity constant and does not drop the reset listener on null", () => {
    const form = createTitleForm();
    const identities: Array<(node: HTMLFormElement | null) => void> = [];

    function Probe({ tick }: { tick: number }) {
      const { formRef } = useFormAction({
        form,
        action: async () => ({ ok: true }),
      });
      identities.push(formRef);
      return createElement("span", null, String(tick));
    }

    const renderer = render(createElement(Probe, { tick: 0 }));
    act(() => {
      renderer.update(createElement(Probe, { tick: 1 }));
    });
    expect(identities[0]).toBe(identities[1]);

    const node = document.createElement("form");
    identities[0]!(node);
    identities[0]!(node);
    identities[0]!(null);
    const reset = new Event("reset", { cancelable: true });
    node.dispatchEvent(reset);
    expect(reset.defaultPrevented).toBe(true);
    form.dispose();
  });

  it("runs a React 19 consumer ref cleanup instead of calling the ref with null", () => {
    const form = createTitleForm();
    const calls: Array<HTMLFormElement | null> = [];
    let cleaned = 0;
    const consumerRef = (node: HTMLFormElement | null) => {
      calls.push(node);
      if (node) {
        return () => {
          cleaned += 1;
        };
      }
      return undefined;
    };
    const nodeHolder: { formRef?: (node: HTMLFormElement | null) => void } = {};
    const node = document.createElement("form");

    function Probe() {
      const { formRef } = useFormAction({ form, formRef: consumerRef });
      nodeHolder.formRef = formRef;
      return createElement("span", null, "probe");
    }

    render(createElement(Probe));
    act(() => {
      nodeHolder.formRef?.(node);
    });
    expect(calls).toEqual([node]);
    expect(nodeHolder.formRef?.(null)).toBeUndefined();
    act(() => {
      nodeHolder.formRef?.(null);
    });
    expect(cleaned).toBe(1);
    expect(calls).toEqual([node]);
    form.dispose();
  });

  it("calls a consumer callback ref with null when it returns no cleanup", () => {
    const form = createTitleForm();
    const calls: Array<HTMLFormElement | null> = [];
    const consumerRef = (node: HTMLFormElement | null) => {
      calls.push(node);
    };
    const nodeHolder: { formRef?: (node: HTMLFormElement | null) => void } = {};
    const node = document.createElement("form");

    function Probe() {
      const { formRef } = useFormAction({ form, formRef: consumerRef });
      nodeHolder.formRef = formRef;
      return createElement("span", null, "probe");
    }

    render(createElement(Probe));
    act(() => {
      nodeHolder.formRef?.(node);
      nodeHolder.formRef?.(null);
    });
    expect(calls).toEqual([node, null]);
    form.dispose();
  });

  it("runs the previous consumer ref cleanup when options.formRef changes", () => {
    const form = createTitleForm();
    let firstCleaned = 0;
    const first = (node: HTMLFormElement | null) => {
      if (node) {
        return () => {
          firstCleaned += 1;
        };
      }
      return undefined;
    };
    const secondCalls: Array<HTMLFormElement | null> = [];
    const second = (node: HTMLFormElement | null) => {
      secondCalls.push(node);
    };
    let currentRef: typeof first | typeof second = first;
    const nodeHolder: { formRef?: (node: HTMLFormElement | null) => void } = {};
    const node = document.createElement("form");

    function Probe() {
      const [, setTick] = useState(0);
      const { formRef } = useFormAction({ form, formRef: currentRef });
      nodeHolder.formRef = formRef;
      return createElement("button", {
        type: "button",
        onClick: () => {
          currentRef = second;
          setTick(1);
        },
      });
    }

    const renderer = render(createElement(Probe));
    act(() => {
      nodeHolder.formRef?.(node);
    });
    act(() => {
      (renderer.root.findByType("button").props as { onClick: () => void })["onClick"]();
    });
    expect(firstCleaned).toBe(1);
    expect(secondCalls).toEqual([node]);
    form.dispose();
  });

  it("keeps action identity aligned with its inputs and uses current options in layout effects", async () => {
    const form = createTitleForm();
    const calls: string[] = [];
    const actionA = async () => {
      calls.push("A");
      return { ok: true as const, result: undefined };
    };
    const actionB = async () => {
      calls.push("B");
      return { ok: true as const, result: undefined };
    };
    const identities: Array<(formData: FormData) => Promise<void>> = [];

    function Child({
      action,
      tick,
    }: {
      action: (formData: FormData) => Promise<void>;
      tick: number;
    }) {
      useLayoutEffect(() => {
        void action(new FormData());
      }, [action, tick]);
      return null;
    }

    function Probe({ submitAction, tick }: { submitAction: typeof actionA; tick: number }) {
      const { action } = useFormAction({ form, action: submitAction });
      identities.push(action);
      return createElement(Child, { action, tick });
    }

    const renderer = render(createElement(Probe, { submitAction: actionA, tick: 0 }));
    await expect.poll(() => calls).toEqual(["A"]);
    act(() => {
      renderer.update(createElement(Probe, { submitAction: actionA, tick: 0 }));
    });
    expect(identities[0]).toBe(identities[1]);
    act(() => {
      renderer.update(createElement(Probe, { submitAction: actionB, tick: 1 }));
    });
    expect(identities[identities.length - 1]).not.toBe(identities[0]);
    await expect.poll(() => calls.at(-1)).toBe("B");
    form.dispose();
  });

  it("reads the latest consumer formRef from an effect", () => {
    const form = createTitleForm();
    const first = { current: null as HTMLFormElement | null };
    const second = { current: null as HTMLFormElement | null };
    let currentRef = first;
    const nodeHolder: { formRef?: (node: HTMLFormElement | null) => void } = {};
    const node = document.createElement("form");

    function Probe() {
      const [, setTick] = useState(0);
      const { formRef } = useFormAction({ form, formRef: currentRef });
      nodeHolder.formRef = formRef;
      return createElement("button", {
        type: "button",
        onClick: () => {
          currentRef = second;
          setTick(1);
        },
      });
    }

    const renderer = render(createElement(Probe));
    act(() => {
      nodeHolder.formRef?.(node);
    });
    expect(first.current).toBe(node);
    act(() => {
      (renderer.root.findByType("button").props as { onClick: () => void })["onClick"]();
    });
    expect(first.current).toBeNull();
    expect(second.current).toBe(node);
    form.dispose();
  });

  it("does not dispose the form on unmount during submit", async () => {
    const form = createTitleForm();
    const { renderer, captured } = mountAction(form, {
      action: async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        return { ok: true };
      },
    });
    const inflight = captured.action!(new FormData());
    act(() => {
      renderer.unmount();
    });
    await inflight;
    expect(form.fields.title.value.get()).toBe("initial-title");
    form.fields.title.setValue("after-unmount");
    expect(form.fields.title.value.get()).toBe("after-unmount");
    form.dispose();
  });

  it("renders on the server without touching DOM form listeners", () => {
    const form = createTitleForm("SSR Title");
    function SsrApp() {
      useFormAction({ form });
      const snapshot = useForm(form);
      return createElement("form", null, createElement("span", null, snapshot.value.title));
    }

    const html = renderToStaticMarkup(createElement(StrictMode, null, createElement(SsrApp)));
    expect(html).toContain("SSR Title");
    form.dispose();
  });

  it("does not import react-dom from the React adapter sources", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const source = readFileSync(resolve("src/adapters/react/use-form-action.ts"), "utf8");
    expect(source).not.toContain("react-dom");
  });
});
