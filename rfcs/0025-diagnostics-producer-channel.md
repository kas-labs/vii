# RFC 0025: Restricted Diagnostics Producer Channel

- Status: Accepted
- Authors: Kas Labs
- Created: 2026-12-23
- Updated: 2026-12-24
- Related: RFC 0004 (Draft), RFC 0023 (Accepted), ADR 0004 (Accepted), `docs/designs/form-phase3/DESIGN.md`

## Summary

Propose an experimental, Form-ignorant producer seam on `@vii-labs/core` so official Vii packages can emit value-free `DiagnosticEvent`s into an existing collector without exposing unrestricted `record()`, without treating regexes as a privacy control, and without changing Form business behavior.

## Governance decision

Accepted on 2026-12-24 by an explicit maintainer governance decision.

The owner approved this RFC, ADR 0004, and the P3b System Design from PR #211. Acceptance covers:

- standalone `createDiagnosticsChannel()`;
- strict immutable event schemas and runtime resource limits;
- wave-level validation events only;
- `vii.trace` `0.1` retention if P3b compatibility evidence confirms it;
- deferred public `causeId` linking and no retained event-id history;
- Form publication remaining after P3d and after a Core release that exports the factory.

Acceptance approves the experimental contract. It is not implementation evidence. P3b implementation is authorized separately. This RFC does not stabilize RFC 0004 or `vii.trace`, publish packages, or authorize P3c.

## Motivation

`@vii-labs/form` currently records submission diagnostics by duck-typing the internal `DiagnosticsRuntime.record()` method. The public `Diagnostics` type does not expose `record()`. Core hardcodes `DiagnosticEvent.package` to `"@vii-labs/core"`, so Form events are misattributed.

Unrestricted public `record(type, payload)` would let any caller emit `security.event`, Core lifecycle types, unbounded payloads, and arbitrary strings. Domain-specific `recordFormEvent()` would couple Core to Form vocabulary. A Form-local emitter would fragment `vii.trace` correlation with Scope/State/Batch events.

A previous draft of this RFC treated bounded identifier regexes as sufficient privacy control. That is incorrect: a short token can still be a secret, field name, or user value. Privacy requires exact schemas, allowed keys, finite enums, and numeric constraints.

The first demonstrated consumer is Form Phase 3 slice P3b. Core must remain ignorant of Form.

## Goals

- Provide one experimental public producer API that official packages can call with exact, finite event schemas.
- Attribute `DiagnosticEvent.package` from a declared producer label, without claiming that the label authenticates the caller.
- Keep Core responsible for structural validation and Form responsible for domain schemas.
- Preserve collector modes, ring buffer, sink isolation, clock isolation, and `vii.trace` `0.1` envelope fields.
- Keep diagnostics observational: channel creation or emission failures must not change Form or Core business behavior.
- Preserve `inspectTrace()` compatibility with `vii.trace` `0.1` unless a later accepted decision proves a version bump is required.
- Defer public `causeId` causal-linking semantics to a separate accepted decision.

## Non-goals

- Stabilizing RFC 0004 or `vii.trace`.
- Public unrestricted `Diagnostics.record()`.
- Teaching Core Form, Query, or adapter vocabularies.
- Authenticating JavaScript callers inside one runtime.
- Public `causeId` linking, span graphs, or retained event-id history.
- React 19 Actions (P3c), Form publication, Devtools UI, OpenTelemetry, network transport, or telemetry.
- Per-rule validation traces.
- Changing the 41 Form performance thresholds.
- Changing package versions in this documentation proposal.

## Trust boundary

Diagnostics run inside one JavaScript runtime. Any code that holds a `Diagnostics` object can call a public factory. A package allowlist is a **labeling and schema-binding control**, not authentication of the producer.

What the allowlist does:

- binds a channel to a declared `package` / `namespace` pair known to Core;
- prevents a Form channel from selecting `@vii-labs/core` as its label;
- prevents that channel from emitting reserved Core or `security.event` types.

What the allowlist does **not** do:

- prove that the caller is `@vii-labs/form`;
- stop a hostile script in the same realm from creating a Form-labeled channel;
- replace application authorization, CSP, or supply-chain controls.

`recordSecurity()` remains the only public path for `security.event`. Channel events cannot forge that type. Hostile in-process code can still call `recordSecurity()` if it holds the collector; that is an existing same-runtime limitation, not a new channel guarantee.

## Proposed design

### Public factory

```ts
export type DiagnosticsProducerPackage = "@vii-labs/form";
export type DiagnosticsProducerNamespace = "form";

export type DiagnosticCount = number; // safe integer, inclusive range defined per key
export type DiagnosticEnumToken = string; // member of a schema-declared finite set

export type DiagnosticFieldSchema =
  | { readonly kind: "boolean" }
  | { readonly kind: "count"; readonly min: number; readonly max: number }
  | { readonly kind: "enum"; readonly values: readonly DiagnosticEnumToken[] };

export interface DiagnosticEventSchema {
  readonly required: Readonly<Record<string, DiagnosticFieldSchema>>;
  readonly optional?: Readonly<Record<string, DiagnosticFieldSchema>>;
}

export interface DiagnosticsChannelOptions {
  readonly package: DiagnosticsProducerPackage;
  readonly namespace: DiagnosticsProducerNamespace;
  readonly events: Readonly<Record<string, DiagnosticEventSchema>>;
}

export interface DiagnosticsChannel {
  readonly isActive: boolean;
  emit(
    eventName: string,
    payload: Readonly<Record<string, boolean | DiagnosticCount | DiagnosticEnumToken>>,
  ): void;
}

export function createDiagnosticsChannel(
  diagnostics: Diagnostics,
  options: DiagnosticsChannelOptions,
): DiagnosticsChannel;
```

`createDiagnosticsChannel` is a standalone factory, not a method on `Diagnostics` and not unrestricted `record()`.

P3b binds only `package: "@vii-labs/form"` and `namespace: "form"`. Later official packages require a follow-up RFC or an explicit allowlist amendment.

P3b `emit()` does **not** accept `causeId`. Public causal linking is deferred. Channel events omit envelope `causeId`. Core must not retain an unbounded issued-id history to validate caller-supplied cause identifiers.

### Schema resource limits and immutable snapshot

`Readonly` TypeScript types are not runtime immutability. At channel creation Core must validate the caller-supplied `events` map and store a frozen snapshot. Later mutation of the caller's object, arrays, or nested schema records must not change channel behavior.

Runtime limits, inclusive:

| Limit                                    | Maximum |
| ---------------------------------------- | ------- |
| Event names in the schema map            | 32      |
| Required plus optional keys on one event | 8       |
| Enum members on one field                | 16      |
| Event-name length                        | 64      |
| Payload key length                       | 32      |
| Enum token length                        | 64      |
| Total field schemas across the map       | 128     |

Creation fails closed to an inactive channel, without throwing into Form, when:

- `events` is missing, not a plain object, a Proxy that throws, or larger than the event-count limit;
- an event name or key is empty, too long, or uses a reserved prototype name;
- a field schema is not `boolean`, `count`, or `enum`;
- a `count` range is not a pair of safe integers with `min <= max`;
- an enum is empty, oversized, contains duplicates, or contains a non-string / oversized token;
- total field schemas exceed 128.

The snapshot copies only own data properties. Accessors are rejected. Core never retains the caller's schema objects or enum arrays.

### Factory and Form isolation

Channel creation must never break Form.

Recommended behavior:

1. If `options.diagnostics` is omitted, Form creates no channel.
2. If the factory is missing, throws, or the collector/schema is unsupported, Form disables diagnostics and continues with unchanged business behavior.
3. The Core factory should prefer returning an inactive no-op channel over throwing. If a future implementation still throws, Form's catch path remains mandatory for call-time failures.
4. After a channel exists, `emit()` never throws into Form control flow.

An inactive channel has `isActive === false`. `emit()` is a no-op.

### ESM compatibility with published Core

`@vii-labs/form` is ESM. A static named import of a missing export fails at module evaluation:

```ts
import { createDiagnosticsChannel } from "@vii-labs/core";
```

That failure happens before any Form `try/catch` can run. Form must not use a static named import of `createDiagnosticsChannel` while it still supports Core builds that lack the export.

Required capability detection:

```ts
import * as ViiCore from "@vii-labs/core";

function resolveDiagnosticsChannelFactory(): typeof ViiCore.createDiagnosticsChannel | undefined {
  const candidate = (ViiCore as { createDiagnosticsChannel?: unknown }).createDiagnosticsChannel;
  return typeof candidate === "function"
    ? (candidate as typeof ViiCore.createDiagnosticsChannel)
    : undefined;
}
```

A namespace import succeeds when the export is absent; the property is then `undefined`. Form calls the factory only after that check. Existing named imports of `createDiagnostics`, State, and Scope remain valid because those exports already exist on published Core `0.1.0-experimental.2`.

Dynamic `import()` is not required for this synchronous factory check. A mock that deletes the function from a current Core module is not sufficient compatibility evidence.

### Envelope attribution

Core continues to own the envelope: `protocolVersion`, `id`, `type`, `timestamp`, `traceId`, `package`, `causeId`, `payload`.

- Core-internal `record()` keeps `package: "@vii-labs/core"`.
- Channel events set `package` from the channel's declared label.
- `type` is `` `${namespace}.${eventName}` `` after schema lookup.
- `causeId` is omitted for P3b channel events.
- `DiagnosticEvent.package` widens from the literal `"@vii-labs/core"` to `"@vii-labs/core" | "@vii-labs/form"`.

### Responsibility split

**Core owns structural validation.** Core does not interpret Form meaning. For every `emit()` Core:

- looks up `eventName` in the channel schema map; unknown names are rejected;
- rejects reserved namespaces and types: `state`, `computed`, `subscription`, `batch`, `scope`, `resource`, `error`, `security`, and exact type `security.event`;
- reads payload through own data descriptors only; inherited keys, accessors, and `__proto__` / `constructor` / `prototype` are rejected;
- if descriptor access, a getter, or a Proxy trap throws, Core catches the exception and rejects the event;
- requires the set of present keys to be a subset of `required ∪ optional` and a superset of `required`;
- accepts a value only when it matches the field schema: boolean, safe integer in the declared inclusive range, or exact membership in the declared enum;
- copies accepted values into a frozen plain object; it never retains the caller's payload object.

Regexes, string length limits, and "is a primitive" checks are **not** privacy controls. Core rejects any string that is not an exact enum member of the bound schema.

**Form owns domain schemas.** `@vii-labs/form` supplies the `events` map at channel creation and emits only those names. Form maps failures to finite reason tokens. Form never sends `value`, `rawValue`, issue `message`, field labels, server text, stack traces, user input, or `Error.name`.

### Rejection, drop, and `droppedEvents`

These outcomes are distinct:

| Outcome  | Meaning                                                                      | Buffered / sunk / exported    | Counter                                |
| -------- | ---------------------------------------------------------------------------- | ----------------------------- | -------------------------------------- |
| Accepted | Schema-valid event in an active collector                                    | Yes                           | none                                   |
| Inactive | `mode === "off"` or inactive/no-op channel                                   | No                            | none                                   |
| Rejected | Failed structural or schema validation, getter/Proxy/throw during inspection | No                            | does **not** increment `droppedEvents` |
| Dropped  | Ring buffer overflow of an accepted event                                    | Oldest accepted event removed | increments existing `droppedEvents`    |

`inspectTrace()` already treats `droppedEvents` as the buffer-overflow count. P3b must not reuse that counter for rejected events. Rejected events are silent at runtime. Tests must prove they never appear in `getEvents()` or `exportTrace()`. A separate public rejection counter is out of scope unless a later decision requires it.

### Form event schemas

Numeric fields are safe integers. Counts use inclusive range `0..1_000_000`. Submission `revision` uses inclusive range `1..1_000_000_000`. Values outside those ranges are rejected.

Validation `trigger` enum: `change` | `blur` | `submit` | `manual`.

Submission `reason` enum: `validation_error` | `snapshot_error` | `action_error` | `server_validation`.

Array `operation` enum: `append` | `prepend` | `insert` | `remove` | `move` | `swap` | `clear`.

| Event                           | Required keys                           | Optional keys | Notes                                                                                                                                |
| ------------------------------- | --------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `submission.started`            | `revision`                              | —             | Existing                                                                                                                             |
| `submission.validation_blocked` | `issueCount`                            | —             | Existing; terminal for that attempt                                                                                                  |
| `submission.submitting`         | `revision`                              | —             | Existing                                                                                                                             |
| `submission.succeeded`          | `revision`                              | —             | Existing; terminal                                                                                                                   |
| `submission.failed`             | `reason`                                | `issueCount`  | Core schema lists `issueCount` as optional. Form requires `issueCount` when `reason` is `server_validation` and forbids it otherwise |
| `submission.cancelled`          | `revision`                              | —             | Terminal; see lifecycle rules                                                                                                        |
| `tree.registered`               | `fieldCount`                            | —             | Leaf-field count after registration                                                                                                  |
| `tree.unregistered`             | `fieldCount`                            | —             | Leaf-field count after unregistration                                                                                                |
| `tree.reinitialized`            | `fieldCount`                            | —             | Leaf-field count after reinitialize                                                                                                  |
| `tree.reset`                    | `fieldCount`                            | —             | Leaf-field count after reset                                                                                                         |
| `tree.disposed`                 | `fieldCount`                            | —             | Emitted once                                                                                                                         |
| `validation.started`            | `trigger`                               | —             | Once per validation wave                                                                                                             |
| `validation.completed`          | `trigger`, `issueCount`, `pendingCount` | —             | Once per completed wave                                                                                                              |
| `validation.cancelled`          | `trigger`                               | —             | Once per cancelled wave                                                                                                              |
| `array.mutated`                 | `operation`, `count`                    | —             | `count` is item count after the mutation                                                                                             |

No tree, validation, or array payload includes field keys, item ids, paths, or values.

Validation events are wave-level only.

### Submission diagnostic lifecycle

Diagnostics observe Model A; they do not change it.

| Situation                                              | Business result                                                                       | Diagnostic rule                                                                                                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `duplicatePolicy: "drop"` while a submission is active | Incoming call returns `{ status: "cancelled" }` without aborting the active operation | Emit **no** event for the dropped call. Do **not** emit `submission.cancelled` for the still-active revision                                                          |
| `duplicatePolicy: "reject"`                            | Throws; active operation continues                                                    | Emit no event                                                                                                                                                         |
| `duplicatePolicy: "supersede"`                         | Active operation is aborted; new revision starts                                      | Emit `submission.cancelled` once for the superseded revision, then `submission.started` for the new revision                                                          |
| `cancelSubmit()`                                       | Active validating/submitting revision becomes `cancelled`                             | Emit `submission.cancelled` once                                                                                                                                      |
| Dispose or reset during an active submission           | In-flight work is aborted                                                             | Emit `submission.cancelled` once if that revision has not already recorded a terminal event; `reset` may also emit `tree.reset`; `dispose` emits `tree.disposed` once |
| Validation throw / snapshot throw / action throw       | Status `failed`; error rethrown                                                       | Emit `submission.failed` once with a finite `reason`                                                                                                                  |
| Server issues                                          | Status `failed`; result `server-invalid`                                              | Emit `submission.failed` once with `reason: "server_validation"` and `issueCount`                                                                                     |
| Success                                                | Status `succeeded`                                                                    | Emit `submission.succeeded` once                                                                                                                                      |

A submission revision may record at most one terminal diagnostic among `validation_blocked`, `succeeded`, `failed`, and `cancelled`. Later stale completions must not emit a second terminal event.

Current code returns cancelled for `drop` and for some mid-action supersede/dispose paths without a diagnostic. P3b must add the missing **cancel** observations and must **not** treat `drop` as cancellation of the active revision.

### `vii.trace` `0.1`

Keep protocol `vii.trace` version `0.1` if P3b evidence shows:

- envelope field names and required types stay the same;
- `inspectTrace()` still accepts the snapshot, counts unknown `form.*` types, and ignores `package`;
- Core events remain `package: "@vii-labs/core"`;
- `droppedEvents` remains the overflow count.

Current `inspectTrace()` reads `protocol`, `version`, `droppedEvents`, `events[].type`, and Scope/resource payloads. It does not read `package`. That is compatibility evidence for the consumer, not a completed P3b proof.

## Public API or protocol impact

Additive experimental Core exports: `createDiagnosticsChannel` and related types. `DiagnosticEvent.package` type widens. RFC 0004 remains Draft. RFC 0023 `recordSecurity()` remains the only public path for `security.event`.

Form public `CreateFormOptions.diagnostics?: Diagnostics` stays. Form creates the channel internally. No new Form public diagnostics API is required for P3b.

## Lifecycle and resource ownership

Channel creation is synchronous. `emit()` uses the existing collector buffer, clock, and sink. No timers, subscriptions, files, network, or cause-id history. Form creates at most one channel per form when diagnostics can be bound. When diagnostics are omitted or unsupported, Form allocates no active channel.

## Compatibility

- Existing Core `createDiagnostics`, `recordSecurity`, `getEvents`, `exportTrace`, and sinks remain.
- Core-only traces keep `package: "@vii-labs/core"`.
- TypeScript consumers that exhaustively assumed `package` is only `"@vii-labs/core"` must accept the widened union. That is a pre-1.0 experimental type change and needs a migration note in the implementation PR.
- Form submission lifecycle, duplicate policies, and adapter behavior stay unchanged except for diagnostic emission.
- Packed Core, React, Angular, Vue, and Vanilla consumers must keep passing.

### Release dependency gate

Published `@vii-labs/core@0.1.0-experimental.2` does not export `createDiagnosticsChannel`. Form currently declares peer `@vii-labs/core >= 0.1.0-experimental.2`. This documentation PR does not change versions, peers, or publication config.

Future P3b Form implementation may use the new API only inside the workspace against the matching Core source. Form publication, if later approved, requires a separate release gate:

1. Core implementation of RFC 0025 is merged and a Core version containing `createDiagnosticsChannel` is published, or Form remains unpublished.
2. Form's Core peer range is raised in that later release PR to the first Core version that exports the factory.
3. Packed Form consumers install that Core version, not `0.1.0-experimental.2` alone.
4. Until that gate, Form must tolerate a Core build that lacks the factory by disabling diagnostics through namespace-import capability detection, not through a static named import.

P3b implementation must add a packed-consumer test that installs packed `@vii-labs/form` together with the real published `@vii-labs/core@0.1.0-experimental.2` artifact. That consumer must load Form, submit successfully, and keep diagnostics disabled. A unit mock of a missing export does not replace this test.

## Diagnostics and privacy

Redaction remains at the Core boundary. Channel payloads never carry domain or raw values. Primitive type is not sufficient. Regex membership is not sufficient. Only schema-declared keys and finite values are accepted. `production-safe` continues to omit caller `traceId` and redact `scope.created` names. Channel events follow the same mode rules.

## Performance implications

- `off`, omitted, or unsupported diagnostics: no channel work on Form hot paths beyond the existing undefined/capability check.
- Development/production-safe: bounded descriptor copy and schema checks; no JSON serialization on emit.
- Implementation must keep all 41 Form HARD gates and existing Core diagnostics `off` overhead evidence.
- `packages/core/src/diagnostics.ts` is already 272 lines. Channel validation belongs in a new Core module.

## Alternatives considered

1. **Unrestricted public `record()`** — Rejected. Enables event, package, and security spoofing plus unbounded payloads.
2. **`diagnostics.channel()` method** — Viable, but grows every `Diagnostics` consumer surface. A standalone factory is tree-shakeable and matches `createDiagnostics`.
3. **`recordFormEvent()` on Core** — Rejected. Couples Core to Form.
4. **Form-local emitter** — Rejected. Breaks unified `vii.trace` correlation.
5. **Keep duck-typing** — Rejected. Encapsulation break and misattribution.
6. **`package: string` plus token regex** — Rejected. Arbitrary or regex-bounded strings can still carry secrets; a free package string is not a trust boundary.
7. **Throw `TypeError` from the factory into Form** — Rejected. Diagnostics must not break Form.
8. **P3b public `causeId` linking with retained id history** — Deferred. Unbounded or long-lived id sets are unnecessary for the first producer slice.
9. **Bump `vii.trace` to `0.2` immediately** — Rejected unless P3b proves `0.1` cannot carry attributed Form events.

## Migration and rollback

No consumer migration until the experimental API is implemented. Rollback is removal of the unused factory before Form publication. After Form uses the channel, rollback must keep Form working if the factory disappears: diagnostics disable, business behavior stays the same.

## Testing strategy

P3b implementation must add:

- Core tests for allowlist labeling, reserved types, exact schema keys, enum membership, numeric ranges, extra/missing keys, prototype keys, getters, Proxy traps, thrown inspection, schema-map size limits, immutable schema snapshots after caller mutation, `off` no-op, sink/clock isolation, and package attribution;
- tests proving rejected events do not increment `droppedEvents` and do not appear in traces;
- Form tests proving duck-typing removal, `@vii-labs/form` attribution, value-free payloads, unchanged submission lifecycle, omitted/`off`/unsupported Core diagnostics, and factory failure isolation;
- privacy sentinel with secrets in values, raw values, issue messages, event names, enum-looking strings, getter return values, and Proxy payloads;
- lifecycle tests for drop versus cancel, supersede, dispose, reset, and absence of double terminal events;
- `inspectTrace()` integration on a mixed Core+Form `0.1` trace;
- Core, React, Angular, Vue, Vanilla, packed consumer, cross-browser, and 41/41 performance continuity;
- a packed-consumer compatibility test that installs packed Form with real published `@vii-labs/core@0.1.0-experimental.2` and proves Form still submits with diagnostics disabled.

Those tests are P3b implementation evidence. Acceptance of this RFC is not a substitute for that evidence.

## Resolved questions

The owner resolved the former open questions on 2026-12-24:

1. Standalone `createDiagnosticsChannel()` is accepted.
2. The P3b allowlist contains only `@vii-labs/form`; the allowlist is a label, not authentication.
3. Validation events are wave-level only.
4. `vii.trace` `0.1` is retained if P3b `inspectTrace()` proof succeeds.
5. Public `causeId` linking stays deferred.
6. Form publication stays after P3d and after the Core release dependency gate.
