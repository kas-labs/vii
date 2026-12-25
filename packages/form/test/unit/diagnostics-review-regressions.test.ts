import { createDiagnostics } from "@vii-labs/core";
import { describe, expect, it } from "vitest";
import { createFieldArray } from "../../src/core/array.js";
import { createField } from "../../src/core/field.js";
import { createFieldGroup } from "../../src/core/group.js";
import { createForm } from "../../src/core/form.js";
import { getInternalNode } from "../../src/core/internal.js";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function formTypes(diagnostics: ReturnType<typeof createDiagnostics>): string[] {
  return diagnostics
    .getEvents()
    .filter((event) => event.package === "@vii-labs/form")
    .map((event) => event.type);
}

describe("P3b review regressions", () => {
  it("does not monkey-patch FieldArray public methods and observes nested dynamic mutations", () => {
    const diagnostics = createDiagnostics();
    const nested = createFieldArray({ items: [createField({ initialValue: "n1" })] });
    const items = createFieldArray();
    const appendBefore = items.append;
    const nestedAppendBefore = nested.append;

    items.append(createFieldGroup({ fields: { nested } }));

    const form = createForm({
      diagnostics,
      fields: { items },
    });

    expect(items.append).toBe(appendBefore);
    expect(nested.append).toBe(nestedAppendBefore);

    nested.append(createField({ initialValue: "n2" }));
    const addedField = createField({ initialValue: "y" });
    const added = createFieldArray({ items: [createField({ initialValue: "x" })] });
    items.append(createFieldGroup({ fields: { added } }));
    added.append(addedField);
    expect(addedField.validate("manual")).toEqual([]);
    expect(getInternalNode(addedField)?.diag).toBeDefined();
    items.remove(0);
    expect(getInternalNode(nested)?.diag).toBeUndefined();
    form.reset();
    form.dispose();
    expect(getInternalNode(addedField)?.diag).toBeUndefined();

    const mutations = diagnostics
      .getEvents()
      .filter((event) => event.type === "form.array.mutated")
      .map((event) => event.payload);
    expect(mutations).toEqual(
      expect.arrayContaining([
        { operation: "append", count: 2 },
        { operation: "append", count: 2 },
        { operation: "append", count: 2 },
        { operation: "remove", count: 1 },
      ]),
    );
    expect(formTypes(diagnostics)).toEqual(
      expect.arrayContaining([
        "form.validation.started",
        "form.validation.completed",
        "form.tree.reset",
        "form.tree.disposed",
      ]),
    );
  });

  it("does not suppress an independent field wave while a parent async wave is in flight", async () => {
    const diagnostics = createDiagnostics();
    const left = createField({
      initialValue: "L",
      rules: [
        async () => {
          await delay(30);
          return null;
        },
      ],
    });
    const form = createForm({ diagnostics, fields: { left } });
    const pending = Promise.resolve(form.validate("manual"));
    await delay(5);
    await Promise.resolve(left.validate("manual"));
    await pending;
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.started"),
    ).toHaveLength(2);
  });

  it("tracks independent concurrent validation waves separately", async () => {
    const diagnostics = createDiagnostics();
    const left = createField({
      initialValue: "L",
      rules: [
        async () => {
          await delay(20);
          return null;
        },
      ],
    });
    const right = createField({
      initialValue: "R",
      rules: [
        async () => {
          await delay(20);
          return null;
        },
      ],
    });
    createForm({ diagnostics, fields: { left, right } });

    await Promise.all([left.validate("manual"), right.validate("manual")]);

    const started = formTypes(diagnostics).filter((type) => type === "form.validation.started");
    const completed = formTypes(diagnostics).filter((type) => type === "form.validation.completed");
    expect(started).toHaveLength(2);
    expect(completed).toHaveLength(2);
  });

  it("emits cancelled for a superseded validation revision and completed for the current wave", async () => {
    const diagnostics = createDiagnostics();
    const field = createField({
      initialValue: "v",
      rules: [
        async () => {
          await delay(25);
          return null;
        },
      ],
    });
    createForm({ diagnostics, fields: { field } });

    const first = Promise.resolve(field.validate("manual"));
    await delay(5);
    const second = Promise.resolve(field.validate("manual"));
    await Promise.all([first, second]);

    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(2);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(1);
  });

  it("emits one form validation wave and suppresses nested field waves", async () => {
    const diagnostics = createDiagnostics();
    const left = createField({ initialValue: "L" });
    const right = createField({ initialValue: "R" });
    const form = createForm({ diagnostics, fields: { left, right } });
    await form.validate("manual");
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(1);
  });

  it("emits completed for a successful synchronous validation wave", () => {
    const diagnostics = createDiagnostics();
    const field = createField({ initialValue: "ok" });
    createForm({ diagnostics, fields: { field } });
    expect(field.validate("manual")).toEqual([]);
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(0);
  });

  it("does not let diagnostics counting failures change validation results or errors", async () => {
    const diagnostics = createDiagnostics();
    const field = createField({
      initialValue: "v",
      rules: [
        () => {
          throw new Error("rule boom");
        },
      ],
    });
    const form = createForm({ diagnostics, fields: { field } });
    expect(() => field.validate("manual")).toThrow("rule boom");

    const ok = createField({ initialValue: "ok" });
    const okForm = createForm({ diagnostics, fields: { ok } });
    const host = getInternalNode(okForm)?.diag;
    if (host) {
      host.emit = () => {
        throw new Error("emit boom");
      };
    }
    expect(ok.validate("manual")).toEqual([]);
    expect(form.submissionStatus.get()).toBe("idle");
  });

  it("does not emit submission.cancelled when reinitialize preflight fails", async () => {
    const diagnostics = createDiagnostics();
    const form = createForm({
      diagnostics,
      fields: { name: createField({ initialValue: "a" }) },
    });

    let release: (() => void) | undefined;
    const pending = form.submit(
      () =>
        new Promise<string>((resolve) => {
          release = () => resolve("done");
        }),
    );
    await delay(0);
    expect(form.submissionStatus.get()).toBe("submitting");

    expect(() =>
      form.reinitialize({
        value: {},
        rawValue: {},
      } as never),
    ).toThrow();

    expect(form.submissionStatus.get()).toBe("submitting");
    expect(
      formTypes(diagnostics).filter((type) => type === "form.submission.cancelled"),
    ).toHaveLength(0);

    release?.();
    await expect(pending).resolves.toMatchObject({ status: "succeeded" });
  });

  it("does not bind diagnostics hosts when diagnostics are omitted, off, or unsupported", () => {
    const omitted = createForm({
      fields: { name: createField({ initialValue: "a" }) },
    });
    expect(getInternalNode(omitted)?.diag).toBeUndefined();
    expect(getInternalNode(omitted.fields.name)?.validationCtrl?.wave).toBeUndefined();

    const off = createForm({
      diagnostics: createDiagnostics({ mode: "off" }),
      fields: { name: createField({ initialValue: "a" }) },
    });
    expect(getInternalNode(off)?.diag).toBeUndefined();

    const unsupported = createForm({
      diagnostics: { mode: "development" } as never,
      fields: { name: createField({ initialValue: "a" }) },
    });
    expect(getInternalNode(unsupported)?.diag).toBeUndefined();
    expect(getInternalNode(omitted.fields.name)?.diag).toBeUndefined();

    omitted.validate("manual");
    omitted.reset();
    omitted.dispose();
    const offDiagnostics = createDiagnostics({ mode: "off" });
    const offForm = createForm({
      diagnostics: offDiagnostics,
      fields: { name: createField({ initialValue: "a" }) },
    });
    offForm.validate("manual");
    offForm.dispose();
    expect(offDiagnostics.getEvents()).toEqual([]);
    expect(getInternalNode(offForm)?.diag).toBeUndefined();
  });

  it("emits cancelled when disposal supersedes an in-flight validation wave", async () => {
    const diagnostics = createDiagnostics();
    const field = createField({
      initialValue: "v",
      rules: [
        async () => {
          await delay(25);
          return null;
        },
      ],
    });
    const form = createForm({ diagnostics, fields: { field } });
    const pending = Promise.resolve(field.validate("manual"));
    await delay(5);
    form.dispose();
    await pending;
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(0);
  });

  it("cancels a root validation wave on reset, reinitialize, supersede, and field revision cancel", async () => {
    const diagnostics = createDiagnostics();
    const field = createField({
      initialValue: "v",
      rules: [
        async () => {
          await delay(30);
          return null;
        },
      ],
    });
    const form = createForm({ diagnostics, fields: { field } });

    const resetPending = Promise.resolve(form.validate("manual"));
    await delay(5);
    form.reset();
    await expect(resetPending).resolves.toEqual([]);
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.cancelled"),
    ).toHaveLength(1);
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.completed"),
    ).toHaveLength(0);

    const reinitPending = Promise.resolve(form.validate("manual"));
    await delay(5);
    form.reinitialize({
      value: { field: "next" },
      rawValue: { field: "next" },
    });
    await expect(reinitPending).resolves.toEqual([]);
    expect(form.getValue()).toEqual({ field: "next" });
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.cancelled"),
    ).toHaveLength(2);

    const first = Promise.resolve(form.validate("manual"));
    await delay(5);
    const second = Promise.resolve(form.validate("manual"));
    await Promise.all([first, second]);
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.started"),
    ).toHaveLength(4);
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.cancelled"),
    ).toHaveLength(3);
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.completed"),
    ).toHaveLength(1);

    const fieldCancelPending = Promise.resolve(form.validate("manual"));
    await delay(5);
    field.setValue("edited");
    await expect(fieldCancelPending).resolves.toEqual([]);
    expect(field.getValue()).toBe("edited");
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.cancelled"),
    ).toHaveLength(4);
    expect(
      formTypes(diagnostics).filter((type) => type === "form.validation.completed"),
    ).toHaveLength(1);
  });

  it("completes a root wave when an already finished synchronous field is validated independently", async () => {
    const diagnostics = createDiagnostics();
    const pendingField = createField({
      initialValue: "async",
      rules: [
        async () => {
          await delay(30);
          return null;
        },
      ],
    });
    const syncField = createField({
      initialValue: "sync",
      rules: [() => null],
    });
    const form = createForm({ diagnostics, fields: { pendingField, syncField } });
    const pending = Promise.resolve(form.validate("manual"));
    await delay(5);
    expect(syncField.validate("manual")).toEqual([]);
    await expect(pending).resolves.toEqual([]);
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(2);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(0);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(2);
  });

  it("completes a root wave when a finished participating async field is validated independently", async () => {
    const diagnostics = createDiagnostics();
    const slowField = createField({
      initialValue: "slow",
      rules: [
        async () => {
          await delay(40);
          return null;
        },
      ],
    });
    const fastField = createField({
      initialValue: "fast",
      rules: [
        async () => {
          await delay(10);
          return null;
        },
      ],
    });
    const form = createForm({ diagnostics, fields: { slowField, fastField } });
    const pending = Promise.resolve(form.validate("manual"));
    await delay(20);
    await expect(Promise.resolve(fastField.validate("manual"))).resolves.toEqual([]);
    await expect(pending).resolves.toEqual([]);
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(2);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(0);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(2);
  });

  it("does not cancel a root validation wave when reinitialize preflight fails", async () => {
    const diagnostics = createDiagnostics();
    const field = createField({
      initialValue: "v",
      rules: [
        async () => {
          await delay(25);
          return null;
        },
      ],
    });
    const form = createForm({ diagnostics, fields: { field } });
    const pending = Promise.resolve(form.validate("manual"));
    await delay(5);
    expect(() =>
      form.reinitialize({
        value: {},
        rawValue: {},
      } as never),
    ).toThrow();
    await expect(pending).resolves.toEqual([]);
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(0);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(1);
  });

  it("clears diagnostics hosts on direct form disposal and still emits pending cancellation", async () => {
    const diagnostics = createDiagnostics();
    const field = createField({
      initialValue: "v",
      rules: [
        async () => {
          await delay(25);
          return null;
        },
      ],
    });
    const nested = createField({ initialValue: "n" });
    const form = createForm({ diagnostics, fields: { field, nested } });
    const pending = Promise.resolve(form.validate("manual"));
    await delay(5);
    form.dispose();
    await pending.catch(() => undefined);
    expect(getInternalNode(form)?.diag).toBeUndefined();
    expect(getInternalNode(field)?.diag).toBeUndefined();
    expect(getInternalNode(nested)?.diag).toBeUndefined();
    const types = formTypes(diagnostics);
    expect(types.filter((type) => type === "form.validation.started")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.cancelled")).toHaveLength(1);
    expect(types.filter((type) => type === "form.validation.completed")).toHaveLength(0);
    expect(types.filter((type) => type === "form.tree.disposed")).toHaveLength(1);
  });

  it("does not traverse diagnostics subtrees when diagnostics are omitted, off, or unsupported", () => {
    const nestedField = createField({ initialValue: "n" });
    const nested = createFieldGroup({ fields: { nestedField } });
    const item = createFieldGroup({ fields: { nested } });
    const items = createFieldArray({ items: [item] });
    const omitted = createForm({ fields: { items } });

    const spyWalks = (node: object): (() => number) => {
      const host = getInternalNode(node)!;
      const original = host.getDirectChildNodes.bind(host);
      let calls = 0;
      host.getDirectChildNodes = () => {
        calls += 1;
        return original();
      };
      return () => calls;
    };

    const itemWalks = spyWalks(item);
    const nestedWalks = spyWalks(nested);
    items.reset();
    const removed = createFieldGroup({
      fields: {
        nested: createFieldGroup({ fields: { nestedField: createField({ initialValue: "z" }) } }),
      },
    });
    items.append(removed);
    const removedWalks = spyWalks(removed);
    items.remove(items.items.get().length - 1);
    omitted.dispose();
    expect(itemWalks()).toBe(0);
    expect(nestedWalks()).toBe(0);
    expect(removedWalks()).toBe(0);

    const offItem = createFieldGroup({
      fields: {
        nested: createFieldGroup({ fields: { leaf: createField({ initialValue: "x" }) } }),
      },
    });
    const offArray = createFieldArray({ items: [offItem] });
    const offForm = createForm({
      diagnostics: createDiagnostics({ mode: "off" }),
      fields: { offArray },
    });
    const offWalks = spyWalks(offItem);
    offArray.reset();
    offForm.dispose();
    expect(offWalks()).toBe(0);

    const unsupportedItem = createFieldGroup({
      fields: { leaf: createField({ initialValue: "y" }) },
    });
    const unsupportedArray = createFieldArray({ items: [unsupportedItem] });
    const unsupportedForm = createForm({
      diagnostics: { mode: "development" } as never,
      fields: { unsupportedArray },
    });
    const unsupportedWalks = spyWalks(unsupportedItem);
    unsupportedArray.reset();
    unsupportedForm.dispose();
    expect(unsupportedWalks()).toBe(0);
  });
});
