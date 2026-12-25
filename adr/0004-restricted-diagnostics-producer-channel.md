# ADR 0004: Restricted diagnostics producer channel

- Status: Accepted
- Date: 2026-12-23
- Updated: 2026-12-24

## Context

Core diagnostics expose a public collector (`createDiagnostics`) and an internal `DiagnosticsRuntime.record()` used by State, Computed, Batch, Scope, and `recordSecurity()`. `@vii-labs/form` currently reaches `record()` through a private duck-type check. Core stamps every event with `package: "@vii-labs/core"`.

RFC 0004 remains Draft. RFC 0023 accepted a finite `recordSecurity()` path and rejected free-form security messages. Form Phase 3 P3a proposed a restricted producer channel and left the factory shape unresolved. A first P3b draft treated regex-bounded strings and factory `TypeError`s as acceptable. Review found both insufficient: regexes do not keep secrets out of traces, and a thrown factory error can break Form.

## Governance decision

Accepted on 2026-12-24 by an explicit maintainer governance decision, together with RFC 0025 and the P3b System Design from PR #211.

Acceptance records the decision. It is not implementation evidence.

## Decision

Implement the producer seam as:

1. Standalone `createDiagnosticsChannel(diagnostics, options)` on `@vii-labs/core`.
2. Declared producer label: P3b accepts only `package: "@vii-labs/form"` and `namespace: "form"`. This label is not caller authentication.
3. Form supplies exact event schemas. Core performs structural validation against those schemas and remains Form-ignorant of domain meaning.
4. Core validates schema-map size, key counts, and enum-member counts at channel creation and stores a frozen runtime snapshot. TypeScript `Readonly` is not sufficient.
5. Core-internal `record()` remains unpublished and continues to attribute `@vii-labs/core`.
6. Channel `emit()` never throws into callers. Invalid events are rejected without incrementing `droppedEvents`.
7. Factory or capability failure disables diagnostics. Form continues with unchanged business behavior.
8. Form detects a missing `createDiagnosticsChannel` export through a namespace import. A static named import of that factory is not compatible with published Core `0.1.0-experimental.2`.
9. P3b `emit()` does not accept `causeId`. Core does not retain event-id history for cause checks.
10. Keep `vii.trace` `0.1` unless P3b compatibility tests fail.
11. Place channel validation in a new Core module so `diagnostics.ts` is not expanded past the file-size review threshold.
12. Form publication, if later approved, waits for a Core release that exports the factory. P3b implementation must include a packed-consumer test against real Core `0.1.0-experimental.2`. This ADR does not change versions.

## Consequences

### Positive

- Removes Form duck-typing and Core misattribution.
- Prevents a Form-labeled channel from emitting `security.event` or Core lifecycle types.
- Keeps Core Form-ignorant while still enforcing exact schemas.
- Makes diagnostics observational even when Core is older or the factory fails.

### Negative

- Adds an experimental Core public API before RFC 0004 is Accepted.
- Widens `DiagnosticEvent.package` and requires a TypeScript migration note.
- Same-runtime callers can still create a labeled channel; the allowlist is not authentication.
- Silent rejection can hide producer bugs unless tests assert successful emission of valid Form events.
- Form publication cannot assume published Core `0.1.0-experimental.2` provides the factory.

## Alternatives considered

- Public unrestricted `record()`: rejected because of spoofing and payload leakage.
- `diagnostics.channel()`: rejected as the default because it widens the collector interface for callers that never emit package events.
- `recordFormEvent()`: rejected because Core would own Form vocabulary.
- Form-only diagnostics: rejected because traces would not share the Core collector.
- Regex/length privacy checks: rejected because bounded strings can still be secrets.
- Factory `TypeError` as the Form-facing contract: rejected because diagnostics must not break Form.
- Static named import of `createDiagnosticsChannel` plus `try/catch`: rejected because a missing ESM export fails at module evaluation.
- Trusting TypeScript `Readonly` for schema immutability: rejected because callers can still mutate runtime objects.
- Immediate public `causeId` linking: deferred to a separate decision.
- Immediate `vii.trace` `0.2`: deferred until `0.1` incompatibility is proven.

## Related records

- RFC 0004 Diagnostics Protocol (Draft)
- RFC 0023 Security Diagnostics Event Contract (Accepted)
- RFC 0025 Restricted Diagnostics Producer Channel (Accepted)
- `docs/designs/form-phase3/DESIGN.md`
- `docs/architecture/DIAGNOSTICS_PROTOCOL.md`
