import { createDiagnostics } from "@vii-labs/core";
import { describe, expect, it } from "vitest";
import { createField } from "../../src/core/field.js";
import { createFieldArray } from "../../src/core/array.js";
import { createForm } from "../../src/core/form.js";

describe("Form diagnostics channel integration", () => {
  it("attributes value-free submission events and keeps inspectTrace 0.1 compatible", async () => {
    const diagnostics = createDiagnostics({ mode: "development" });
    diagnostics.run(() => undefined);
    const form = createForm({
      diagnostics,
      fields: { name: createField({ initialValue: "secret-name" }) },
    });

    await form.submit();

    const events = diagnostics.getEvents();
    const formEvents = events.filter((event) => event.package === "@vii-labs/form");
    expect(formEvents.map((event) => event.type)).toEqual(
      expect.arrayContaining([
        "form.validation.started",
        "form.validation.completed",
        "form.submission.started",
        "form.submission.submitting",
        "form.submission.succeeded",
      ]),
    );
    expect(JSON.stringify(events)).not.toContain("secret-name");
    expect(formEvents.every((event) => event.causeId === undefined)).toBe(true);

    const trace = diagnostics.exportTrace();
    expect(trace.protocol).toBe("vii.trace");
    expect(trace.version).toBe("0.1");
    expect(trace.events.some((event) => event.type === "form.submission.succeeded")).toBe(true);
  });

  it("does not emit for duplicate drop or reject and emits one cancel on supersede", async () => {
    const diagnostics = createDiagnostics();
    const form = createForm({
      diagnostics,
      fields: { name: createField({ initialValue: "a" }) },
    });

    let release: (() => void) | undefined;
    const first = form.submit(
      () =>
        new Promise<string>((resolve) => {
          release = () => resolve("done");
        }),
    );

    await Promise.resolve();
    const dropped = await form.submit(async () => "done", {
      duplicatePolicy: "drop",
    });
    expect(dropped.status).toBe("cancelled");

    await expect(form.submit(async () => "done", { duplicatePolicy: "reject" })).rejects.toThrow(
      /already in progress/,
    );

    const cancelledTypes = diagnostics
      .getEvents()
      .filter((event) => event.type === "form.submission.cancelled");
    expect(cancelledTypes).toHaveLength(0);

    const second = form.submit(async () => "done", {
      duplicatePolicy: "supersede",
    });
    release?.();
    await first;
    await second;

    const types = diagnostics.getEvents().map((event) => event.type);
    expect(types.filter((type) => type === "form.submission.cancelled")).toHaveLength(1);
    expect(types.filter((type) => type === "form.submission.succeeded")).toHaveLength(1);
  });

  it("emits tree, reset, dispose, and array mutation events without field keys", () => {
    const diagnostics = createDiagnostics();
    const items = createFieldArray({ items: [createField({ initialValue: "one" })] });
    const form = createForm({
      diagnostics,
      fields: {
        title: createField({ initialValue: "title" }),
        items,
      },
    });

    (form.register as (key: string, node: unknown) => void)(
      "extra",
      createField({ initialValue: "extra" }),
    );
    items.append(createField({ initialValue: "two" }));
    form.reset();
    form.dispose();

    const payloads = diagnostics
      .getEvents()
      .filter((event) => event.package === "@vii-labs/form")
      .map((event) => ({ type: event.type, payload: event.payload }));

    expect(payloads.map((entry) => entry.type)).toEqual(
      expect.arrayContaining([
        "form.tree.registered",
        "form.array.mutated",
        "form.tree.reset",
        "form.tree.disposed",
      ]),
    );
    expect(JSON.stringify(payloads)).not.toContain("title");
    expect(JSON.stringify(payloads)).not.toContain("extra");
  });

  it("keeps form usable when diagnostics are omitted or the factory is missing", async () => {
    const form = createForm({
      fields: { name: createField({ initialValue: "ok" }) },
    });
    await expect(form.submit()).resolves.toMatchObject({ status: "succeeded" });
  });
});
