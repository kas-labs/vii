# @vii-labs/core

## 0.1.0-experimental.3

### Minor Changes

- Prepare experimental `@vii-labs/core@0.1.0-experimental.3` for the npm `next` channel.

  This candidate includes the post-`.2` runtime and API changes:

  - export experimental `createDiagnosticsChannel` and the related diagnostics-channel types;
  - widen `DiagnosticEvent.package` to `"@vii-labs/core" | "@vii-labs/form"`;
  - make `Scope.use()` return an idempotent detach handle `() => void`;
  - keep Computed subscribers alive across recompute races, throws, and scheduler cutoffs;
  - reject thenable or Promise results from `scope.run()` and `diagnostics.run()` with `TypeError`;
  - release self-unsubscribed resources from their owning Scope immediately;
  - prevent ambient Scope from capturing Computed dependency subscriptions;
  - stop runaway scheduler or notifier flushes after 10,000 jobs or notifications.

  Migration notes:

  - Keep `scope.run()` and `diagnostics.run()` callbacks synchronous.
  - TypeScript consumers that assumed `DiagnosticEvent.package` was only `"@vii-labs/core"` must accept the widened union.
  - Callers that treated `Scope.use()` as returning `void` should ignore or retain the detach handle.
  - ESM is the supported module format. The package `exports` map declares `import` and `types` only; CommonJS `require("@vii-labs/core")` is not a supported contract.

  State, Computed, Batch, Scope, Diagnostics, and `createDiagnosticsChannel` remain experimental. This is not a Stable `0.1.0` or `latest` release.

## 0.1.0-experimental.2

### Minor Changes

- 15aac3a: Prepare the first experimental Core release candidate with public package metadata, a packed
  reference consumer, and release-status documentation. State, Scope, and Diagnostics APIs remain
  experimental; no adapter, CLI, or protocol is promoted to Stable.
