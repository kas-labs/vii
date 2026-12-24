import { expect, test } from "vitest";
import {
  createDiagnostics,
  createDiagnosticsChannel,
  state,
  type DiagnosticEventSchema,
} from "../src/index.js";

const submissionStarted: DiagnosticEventSchema = {
  required: {
    revision: { kind: "count", min: 1, max: 1_000_000_000 },
  },
};

function createFormChannel(
  diagnostics = createDiagnostics({ clock: () => 100 }),
  events: Record<string, DiagnosticEventSchema> = { "submission.started": submissionStarted },
) {
  return {
    diagnostics,
    channel: createDiagnosticsChannel(diagnostics, {
      package: "@vii-labs/form",
      namespace: "form",
      events,
    }),
  };
}

test("channel attributes Form events and keeps Core events on @vii-labs/core", () => {
  const { diagnostics, channel } = createFormChannel();

  diagnostics.run(() => {
    state(0);
  });
  channel.emit("submission.started", { revision: 1 });

  const events = diagnostics.getEvents();
  expect(channel.isActive).toBe(true);
  expect(events[0]?.package).toBe("@vii-labs/core");
  expect(events.at(-1)).toMatchObject({
    type: "form.submission.started",
    package: "@vii-labs/form",
    payload: { revision: 1 },
  });
  expect(events.at(-1)?.causeId).toBeUndefined();
});

test("channel rejects reserved types, unknown names, and invalid payloads without dropping", () => {
  const diagnostics = createDiagnostics({ maxEvents: 2, clock: () => 1 });
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/form",
    namespace: "form",
    events: {
      "submission.started": submissionStarted,
      "submission.failed": {
        required: {
          reason: {
            kind: "enum",
            values: ["validation_error", "snapshot_error", "action_error", "server_validation"],
          },
        },
        optional: { issueCount: { kind: "count", min: 0, max: 1_000_000 } },
      },
    },
  });

  channel.emit("security.event", { revision: 1 });
  channel.emit("unknown", { revision: 1 });
  channel.emit("submission.started", { revision: 1, extra: true } as never);
  channel.emit("submission.started", {});
  channel.emit("submission.failed", { reason: "Error" });
  channel.emit("submission.started", { revision: 0 });

  expect(diagnostics.getEvents()).toEqual([]);
  expect(diagnostics.droppedEvents).toBe(0);
});

test("channel snapshots schemas so later caller mutation cannot change validation", () => {
  const events = {
    "submission.started": {
      required: {
        revision: { kind: "count" as const, min: 1, max: 10 },
      },
    },
  };
  const diagnostics = createDiagnostics();
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/form",
    namespace: "form",
    events,
  });

  events["submission.started"]!.required["revision"] = { kind: "count", min: 1, max: 1_000_000 };
  (events as Record<string, DiagnosticEventSchema>)["tree.reset"] = {
    required: { fieldCount: { kind: "count", min: 0, max: 10 } },
  };

  channel.emit("submission.started", { revision: 11 });
  channel.emit("tree.reset", { fieldCount: 1 });
  channel.emit("submission.started", { revision: 2 });

  expect(diagnostics.getEvents().map((event) => event.type)).toEqual(["form.submission.started"]);
});

test("unsupported configuration returns an inactive no-op channel", () => {
  const diagnostics = createDiagnostics();
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/core" as never,
    namespace: "form",
    events: { "submission.started": submissionStarted },
  });

  expect(channel.isActive).toBe(false);
  expect(() => channel.emit("submission.started", { revision: 1 })).not.toThrow();
  expect(diagnostics.getEvents()).toEqual([]);
});

test("off diagnostics keep the channel inactive", () => {
  const diagnostics = createDiagnostics({ mode: "off" });
  const channel = createDiagnosticsChannel(diagnostics, {
    package: "@vii-labs/form",
    namespace: "form",
    events: { "submission.started": submissionStarted },
  });

  channel.emit("submission.started", { revision: 1 });
  expect(channel.isActive).toBe(false);
  expect(diagnostics.getEvents()).toEqual([]);
});
