# RFC 0025: Restricted Diagnostics Producer Channel

- Status: Draft
- Authors: Kas Labs
- Created: 2026-12-23
- Related: RFC 0004 (Draft), RFC 0023 (Accepted), ADR 0004 (Proposed), `docs/designs/form-phase3/DESIGN.md`

## Summary

Propose an experimental, Form-ignorant producer seam on `@vii-labs/core` so official Vii packages can emit value-free `DiagnosticEvent`s into an existing collector without exposing unrestricted `record()`, without spoofing Core or security events, and without changing Form business behavior.

This RFC is **Draft**. It does not authorize implementation, public API publication, or `vii.trace` stabilization.

## Motivation

`@vii-labs/form` currently records submission diagnostics by duck-typing the internal `DiagnosticsRuntime.record()` method. The public `Diagnostics` type does not expose `record()`. Core hardcodes `DiagnosticEvent.package` to `"@vii-labs/core"`, so Form events are misattributed. RFC 0004 already describes `package` as a string on the envelope; the implementation is narrower.

Unrestricted public `record(type, payload)` would let any caller emit `security.event`, Core lifecycle types, unbounded payloads, and arbitrary strings. Domain-specific `recordFormEvent()` would couple Core to Form vocabulary. A Form-local emitter would fragment `vii.trace` correlation with Scope/State/Batch events.

The first demonstrated consumer is Form Phase 3 slice P3b. Core must remain ignorant of Form.

## Goals

- Provide one experimental public producer API that official packages can call with typed, bounded events.
- Attribute `DiagnosticEvent.package` from a Core-enforced allowlist, not from caller-supplied free strings.
- Keep Core independent of Form event names and payload schemas.
- Preserve collector modes, ring buffer, sink isolation, clock isolation, and `vii.trace` `0.1` envelope fields.
- Keep diagnostics observational: recording failures must not change Form or Core business behavior.
- Preserve `inspectTrace()` compatibility with `vii.trace` `0.1` unless a later accepted decision proves a version bump is required.

## Non-goals

- Stabilizing RFC 0004 or `vii.trace`.
- Public unrestricted `Diagnostics.record()`.
- Teaching Core Form, Query, or adapter vocabularies.
- React 19 Actions (P3c), Form publication, Devtools UI, OpenTelemetry, network transport, or telemetry.
- Per-rule validation traces.
- Changing the 41 Form performance thresholds.

## Proposed design

### Public factory

```ts
export type DiagnosticsProducerPackage = "@vii-labs/form";
export type DiagnosticsProducerNamespace = "form";

export interface DiagnosticsChannelOptions {
  readonly package: DiagnosticsProducerPackage;
  readonly namespace: DiagnosticsProducerNamespace;
}

export type DiagnosticPayloadValue = number | boolean | DiagnosticToken;

/** Bounded identifier token. Arbitrary strings are rejected even when primitive. */
export type DiagnosticToken = string;

export interface DiagnosticsChannel {
  readonly isActive: boolean;
  emit(
    eventName: string,
    payload: Readonly<Record<string, DiagnosticPayloadValue>>,
    causeId?: string,
  ): string | undefined;
}

export function createDiagnosticsChannel(
  diagnostics: Diagnostics,
  options: DiagnosticsChannelOptions,
): DiagnosticsChannel;
```

`createDiagnosticsChannel` is a standalone factory, not a method on `Diagnostics` and not unrestricted `record()`. It binds only to collectors created by `createDiagnostics`. Unknown objects fail closed: the factory throws `TypeError` at construction time, before any Form mutation. After a channel exists, `emit()` never throws into Form control flow.

P3b allowlists only `@vii-labs/form` + namespace `form`. Later official packages require a follow-up RFC or an explicit allowlist amendment. Callers cannot select `@vii-labs/core`.

### Envelope attribution

Core continues to own the envelope: `protocolVersion`, `id`, `type`, `timestamp`, `traceId`, `package`, `causeId`, `payload`.

- Core-internal `record()` keeps `package: "@vii-labs/core"`.
- Channel events set `package` from the allowlisted channel identity.
- `type` is `` `${namespace}.${eventName}` `` after Core validates `eventName`.
- `DiagnosticEvent.package` widens from the literal `"@vii-labs/core"` to the finite union `"@vii-labs/core" | "@vii-labs/form"`.

### Core validation (package-ignorant)

Core rejects, without throwing from `emit()`:

- reserved namespaces and types: `state`, `computed`, `subscription`, `batch`, `scope`, `resource`, `error`, `security`, and exact type `security.event`;
- `eventName` that is empty, longer than 64, or not matching `^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$`;
- payloads that are not plain objects, that contain inherited keys, or that use `__proto__`, `constructor`, or `prototype`;
- more than 8 own keys;
- keys that do not match `^[a-z][a-zA-Z0-9]*$`;
- values that are not finite numbers, booleans, or tokens matching `^[A-Za-z][A-Za-z0-9._-]{0,63}$`;
- `causeId` that is not a previously issued `diagnostic-N` id from the same collector.

Rejected events are dropped. They are not buffered, sunk, or exported. Dropping a diagnostic event must not increment a Form-visible error and must not alter submission status.

`mode === "off"` makes `isActive` false and `emit()` a no-op before clock, allocation, or payload copy.

### Form-owned schemas

`@vii-labs/form` owns `form.*` names and per-event allowed keys and finite values. Core does not import Form types.

Recommended P3b event set:

| Event | Payload | Notes |
| --- | --- | --- |
| `form.submission.started` | `{ revision: number }` | Preserve existing |
| `form.submission.validation_blocked` | `{ issueCount: number }` | Preserve existing |
| `form.submission.submitting` | `{ revision: number }` | Preserve existing |
| `form.submission.succeeded` | `{ revision: number }` | Preserve existing |
| `form.submission.failed` | `{ reason: finite token, issueCount?: number }` | Replace `Error.name` |
| `form.submission.cancelled` | `{ revision: number }` | Cover drop/supersede/dispose gaps |
| `form.tree.registered` / `unregistered` / `reinitialized` / `reset` / `disposed` | structural counts only | New |
| `form.validation.started` / `completed` / `cancelled` | `{ trigger, issueCount?, pendingCount? }` | Wave-level only |
| `form.array.mutated` | `{ operation: finite token, count: number }` | New |

Finite `reason` tokens: `validation_error`, `snapshot_error`, `action_error`, `server_validation`. Finite `operation` tokens: `append`, `prepend`, `insert`, `remove`, `move`, `swap`, `clear`. Finite `trigger` tokens follow existing Form validation triggers.

Forbidden in every Form payload: `value`, `rawValue`, issue `message`, field labels, server text, stack traces, user input, and `Error.name`.

Validation events are emitted once per validation wave, not per rule.

### `vii.trace` `0.1`

Keep protocol `vii.trace` version `0.1` if P3b evidence shows:

- envelope field names and required types stay the same;
- `inspectTrace()` still accepts the snapshot, counts unknown `form.*` types, and ignores `package`;
- Core events remain `package: "@vii-labs/core"`.

Current `inspectTrace()` reads `protocol`, `version`, `droppedEvents`, `events[].type`, and Scope/resource payloads. It does not read `package`. That is compatibility evidence for the consumer, not a completed P3b proof. If a required envelope field must change, stop and open a protocol RFC rather than silently bumping the version.

## Public API or protocol impact

Additive experimental Core exports: `createDiagnosticsChannel` and related types. `DiagnosticEvent.package` type widens. RFC 0004 remains Draft. RFC 0023 `recordSecurity()` remains the only public path for `security.event`.

Form public `CreateFormOptions.diagnostics?: Diagnostics` stays. Form creates the channel internally. No new Form public diagnostics API is required for P3b.

## Lifecycle and resource ownership

Channel creation is synchronous and allocates only a small bound object. `emit()` uses the existing collector buffer, clock, and sink. No timers, subscriptions, files, or network. Form creates at most one channel per form when `diagnostics` is provided. When `diagnostics` is omitted, Form allocates no channel.

## Compatibility

- Existing Core `createDiagnostics`, `recordSecurity`, `getEvents`, `exportTrace`, and sinks remain.
- Core-only traces keep `package: "@vii-labs/core"`.
- TypeScript consumers that exhaustively assumed `package` is only `"@vii-labs/core"` must accept the widened union. That is a pre-1.0 experimental type change and needs a migration note in the implementation PR.
- Form submission lifecycle, duplicate policies, and adapter behavior stay unchanged except for diagnostic emission.
- Packed Core, React, Angular, Vue, and Vanilla consumers must keep passing.

## Diagnostics and privacy

Redaction remains at the Core boundary. Channel payloads never carry domain or raw values. Primitive type is not sufficient: tokens must match the allowlist grammar and Form finite sets. `production-safe` continues to omit caller `traceId` and redact `scope.created` names. Channel events follow the same mode rules.

## Performance implications

- `off` and omitted diagnostics: no channel work on Form hot paths beyond the existing undefined check.
- Development/production-safe: bounded key copy and validation; no JSON serialization on emit.
- Implementation must keep all 41 Form HARD gates and existing Core diagnostics `off` overhead evidence.
- `packages/core/src/diagnostics.ts` is already 272 lines. Channel validation belongs in a new Core module, not by growing that file past the 300-line review threshold without extraction.

## Alternatives considered

1. **Unrestricted public `record()`** — Rejected. Enables event, package, and security spoofing plus unbounded payloads.
2. **`diagnostics.channel()` method** — Viable, but grows every `Diagnostics` consumer surface. A standalone factory is tree-shakeable and matches `createDiagnostics`.
3. **`recordFormEvent()` on Core** — Rejected. Couples Core to Form.
4. **Form-local emitter** — Rejected. Breaks unified `vii.trace` correlation.
5. **Keep duck-typing** — Rejected. Encapsulation break and misattribution.
6. **`package: string`** — Rejected for P3b. Arbitrary strings enable package spoofing. RFC 0004's `package: string` remains the protocol field type; producer identity is allowlisted at the channel boundary.
7. **Bump `vii.trace` to `0.2` immediately** — Rejected unless P3b proves `0.1` cannot carry attributed Form events.

## Migration and rollback

No consumer migration until the experimental API is implemented. Rollback is removal of the unused factory before Form publication. After Form uses the channel, rollback restores duck-typing only if the Core factory is also reverted; that is an implementation concern, not a publication concern, because Form remains private.

## Testing strategy

P3b implementation, after owner approval, must add:

- Core tests for allowlist, reserved types, payload rejection, prototype keys, `causeId` binding, `off` no-op, sink/clock isolation, and package attribution;
- Form tests proving duck-typing removal, `@vii-labs/form` attribution, value-free payloads, unchanged submission lifecycle, and omitted/`off` diagnostics;
- `inspectTrace()` integration on a mixed Core+Form `0.1` trace;
- privacy sentinel with secrets in values, raw values, issue messages, event names, and `causeId`;
- Core, React, Angular, Vue, Vanilla, packed consumer, cross-browser, and 41/41 performance continuity.

This Draft RFC is documentation only. Those tests are future implementation evidence.

## Unresolved questions

1. Confirm standalone `createDiagnosticsChannel` versus `diagnostics.channel()`.
2. Confirm P3b allowlist contains only `@vii-labs/form`.
3. Confirm wave-level validation events only.
4. Confirm `vii.trace` `0.1` retention after P3b `inspectTrace()` proof.
5. Whether rejected channel events should increment `droppedEvents` or a separate rejection counter.
6. Whether `causeId` linking is required in the first P3b implementation or reserved until Form has a stable parent event id.
