# ADR 0004: Restricted diagnostics producer channel

- Status: Proposed
- Date: 2026-12-23

## Context

Core diagnostics expose a public collector (`createDiagnostics`) and an internal `DiagnosticsRuntime.record()` used by State, Computed, Batch, Scope, and `recordSecurity()`. `@vii-labs/form` currently reaches `record()` through a private duck-type check. Core stamps every event with `package: "@vii-labs/core"`.

RFC 0004 remains Draft. RFC 0023 accepted a finite `recordSecurity()` path and rejected free-form security messages. Form Phase 3 P3a proposed a restricted producer channel and left the factory shape unresolved. P3b needs an internal decision that stays consistent with small-core rules: Core must not import Form, and diagnostics must not become an unrestricted log API.

This ADR is **Proposed**. It does not authorize implementation.

## Decision

If the owner accepts RFC 0025, implement the producer seam as:

1. Standalone `createDiagnosticsChannel(diagnostics, options)` on `@vii-labs/core`.
2. Allowlisted producer identity: P3b accepts only `package: "@vii-labs/form"` and `namespace: "form"`.
3. Core-internal `record()` remains unpublished and continues to attribute `@vii-labs/core`.
4. Channel `emit()` validates namespace, reserved types, payload shape, token grammar, and same-collector `causeId`, then drops invalid events without throwing into callers.
5. Form owns `form.*` schemas and emits wave-level validation events.
6. Keep `vii.trace` `0.1` unless P3b compatibility tests fail.
7. Place channel validation in a new Core module so `diagnostics.ts` is not expanded past the file-size review threshold.

## Consequences

### Positive

- Removes Form duck-typing and Core misattribution.
- Prevents external channels from emitting `security.event` or Core lifecycle types.
- Keeps Core Form-ignorant.
- Gives P3b a testable privacy and spoofing boundary.

### Negative

- Adds an experimental Core public API before RFC 0004 is Accepted.
- Widens `DiagnosticEvent.package` and requires a TypeScript migration note.
- Allowlist updates need governance when the next official producer appears.
- Dropped invalid events can hide producer bugs unless tests assert successful emission of valid Form events.

## Alternatives considered

- Public unrestricted `record()`: rejected because of spoofing and payload leakage.
- `diagnostics.channel()`: rejected as the default because it widens the collector interface for callers that never emit package events.
- `recordFormEvent()`: rejected because Core would own Form vocabulary.
- Form-only diagnostics: rejected because traces would not share the Core collector.
- Immediate `vii.trace` `0.2`: deferred until `0.1` incompatibility is proven.

## Related records

- RFC 0004 Diagnostics Protocol (Draft)
- RFC 0023 Security Diagnostics Event Contract (Accepted)
- RFC 0025 Restricted Diagnostics Producer Channel (Draft)
- `docs/designs/form-phase3/DESIGN.md`
- `docs/architecture/DIAGNOSTICS_PROTOCOL.md`
