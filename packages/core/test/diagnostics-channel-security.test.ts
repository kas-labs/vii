import { expect, test } from "vitest";
import { createDiagnostics, createDiagnosticsChannel } from "../src/index.js";

const schema = {
  "submission.started": {
    required: { revision: { kind: "count" as const, min: 1, max: 100 } },
  },
};

test("schema accessors, proxies, and oversized maps fail closed to an inactive channel", () => {
  const diagnostics = createDiagnostics();
  const accessorEvents = {};
  Object.defineProperty(accessorEvents, "submission.started", {
    get() {
      throw new Error("schema getter");
    },
  });

  expect(
    createDiagnosticsChannel(diagnostics, {
      package: "@vii-labs/form",
      namespace: "form",
      events: accessorEvents as never,
    }).isActive,
  ).toBe(false);

  const proxyEvents = new Proxy(
    {},
    {
      ownKeys() {
        throw new Error("schema proxy");
      },
    },
  );
  expect(
    createDiagnosticsChannel(diagnostics, {
      package: "@vii-labs/form",
      namespace: "form",
      events: proxyEvents as never,
    }).isActive,
  ).toBe(false);

  const oversized: Record<
    string,
    { required: { revision: { kind: "count"; min: number; max: number } } }
  > = {};
  for (let i = 0; i < 33; i++) {
    oversized[`event${i}`] = { required: { revision: { kind: "count", min: 1, max: 2 } } };
  }
  expect(
    createDiagnosticsChannel(diagnostics, {
      package: "@vii-labs/form",
      namespace: "form",
      events: oversized,
    }).isActive,
  ).toBe(false);
});

test("hostile payloads, getters, and prototype keys are rejected without throwing", () => {
  const diagnostics = createDiagnostics({ clock: () => 5 });
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/form",
    namespace: "form",
    events: schema,
  });

  const getterPayload = {};
  Object.defineProperty(getterPayload, "revision", {
    get() {
      throw new Error("payload getter");
    },
  });
  const proxyPayload = new Proxy(
    { revision: 1 },
    {
      getOwnPropertyDescriptor() {
        throw new Error("payload proxy");
      },
    },
  );

  expect(() => channel.emit("submission.started", getterPayload as never)).not.toThrow();
  expect(() => channel.emit("submission.started", proxyPayload as never)).not.toThrow();
  expect(() =>
    channel.emit("submission.started", Object.assign(Object.create({ revision: 1 }), {}) as never),
  ).not.toThrow();
  channel.emit("submission.started", { revision: 1, ["__proto__"]: 1 } as never);

  expect(diagnostics.getEvents()).toEqual([]);
  expect(diagnostics.droppedEvents).toBe(0);
});

test("sink and clock failures cannot break channel emission", () => {
  const diagnostics = createDiagnostics({
    clock: () => {
      throw new Error("clock failed");
    },
    sink: {
      emit: () => {
        throw new Error("sink failed");
      },
    },
  });
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/form",
    namespace: "form",
    events: schema,
  });

  expect(() => channel.emit("submission.started", { revision: 1 })).not.toThrow();
  expect(diagnostics.getEvents()[0]).toMatchObject({
    type: "form.submission.started",
    package: "@vii-labs/form",
    timestamp: 0,
  });
});

test("privacy sentinel strings are rejected unless they are exact enum members", () => {
  const diagnostics = createDiagnostics();
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/form",
    namespace: "form",
    events: {
      "submission.failed": {
        required: {
          reason: { kind: "enum", values: ["action_error"] },
        },
      },
    },
  });

  channel.emit("submission.failed", { reason: "SuperSecretPassword123!" });
  channel.emit("submission.failed", { reason: "action_error" });

  expect(JSON.stringify(diagnostics.getEvents())).not.toContain("SuperSecretPassword123!");
  expect(diagnostics.getEvents()).toHaveLength(1);
});
