# RFC 0005: Framework Adapter Contract

- Status: Draft
- Authors: Kas Labs
- Target: Vii State Alpha
- Alignment date: 2027-01-02

This Draft records the implemented official adapters. It does not accept the
RFC, authorize publication, or change runtime behavior. The project owner
decided on 2027-01-02 to align this RFC now and to accept it only after
compliance-suite evidence exists and before the first adapter publication.

## Summary

Define one compliance contract for React, Angular, Vue, Vanilla, and future
framework adapters.

Official packages:

```text
@vii-labs/core
@vii-labs/react
@vii-labs/angular
@vii-labs/vue
```

Vanilla State usage is provided by `@vii-labs/core` directly. There is no
separate Vanilla adapter package.

## Motivation

Framework support is useful only if the same Vii store preserves consistent
semantics everywhere. Without a formal contract, adapters may gradually
duplicate runtime behavior, diverge in lifecycle rules, or expose unrelated
mental models.

## Goals

- Keep Core as the source of snapshot, equality, batching, and subscription
  semantics.
- Translate host lifecycle and rendering APIs at the adapter edge.
- Document the implemented public APIs, lifecycle, SSR boundary, and tested
  support windows.
- Keep unimplemented contract items visible as gaps or proposed deferrals.

## Non-goals

- Accepting this RFC in the current Draft alignment.
- Publishing, tagging, or versioning adapter packages.
- A native Vii renderer, Query adapters, or Form adapters.
- Claiming hydration restoration, version-mismatch handling, named stores, or
  diagnostic-cause preservation that the adapters do not implement.

## Proposal

Official adapters must translate host-framework rendering and lifecycle
facilities to the Vii readable/subscription contract.

They must preserve:

- snapshot meaning;
- equality behavior;
- batching behavior;
- causal diagnostic context;
- disposal semantics;
- SSR request isolation.

Adapters consume Core `ReadableState<T>`:

```ts
export interface ReadableState<T> {
  get(): T;
  subscribe(listener: (value: T) => void): () => void;
}
```

They depend on that public readable contract. They do not reimplement State,
Computed, Batch, Scope, or Diagnostics.

## Implemented public APIs

All three official adapters are experimental, private at `0.0.0` on `main`,
and unpublished. The APIs below are the current package exports.

### `@vii-labs/react`

Runtime export: `useVii`.

Public types: `ViiSelector`, `ViiEquality`.

```tsx
const value = useVii(store);
const completed = useVii(store, selectCompleted, Object.is);
```

`useVii` reads through React `useSyncExternalStore`. Default equality is
`Object.is`. Selector and equality identities may change across renders; the
hook keeps the Core subscription stable and evaluates the latest selector.
`getServerSnapshot` currently reuses the same snapshot reader as the client
snapshot.

The packed and source entry does not start with `"use client"`.

### `@vii-labs/angular`

Runtime exports: `viiSignal`, `createViiSignal`.

Public types: `ViiSelector`, `ViiEquality`, `ViiSignalOptions`,
`ViiSignalHandle`.

```ts
const count = viiSignal(store);
const handle = createViiSignal(store, (state) => state.count, { equal: Object.is });
```

`viiSignal` requires an Angular injection context. It binds cleanup to
`DestroyRef` from `options.destroyRef` or `inject(DestroyRef)`.
`createViiSignal` returns `{ signal, dispose }` for explicit ownership. The
returned Signal is readonly. Equality is applied through Angular Signal
`equal`, defaulting to `Object.is`. The selector is bound when the Signal is
created.

### `@vii-labs/vue`

Runtime exports: `useVii`, `createViiRef`.

Public types: `ViiSelector`, `ViiEquality`, `ViiRef`, `ViiRefHandle`.

```ts
const count = useVii(store);
const handle = createViiRef(store, (state) => state.count, Object.is);
```

`useVii` returns a readonly shallow ref and, when a Vue effect scope is
active, disposes the Core subscription with that scope. Calling `useVii`
outside a scope warns in development and leaks unless the caller uses
`createViiRef`. `createViiRef` returns `{ ref, dispose }` and is idempotent.
The selector is bound when the ref is created. Default equality is
`Object.is`. Nested objects are not deep-proxied.

### Vanilla

Vanilla applications use `@vii-labs/core` APIs directly: `state`, `computed`,
`batch`, `createScope`, and explicit `subscribe` / `unsubscribe`. The packed
Vanilla fixture is the current reference consumer.

## Lifecycle and disposal

- React `useVii` unsubscribes on unmount. Unit tests cover Strict Mode,
  single unsubscribe, and no resubscribe on parent rerender.
- Angular `viiSignal` unsubscribes when `DestroyRef` is destroyed.
  `createViiSignal().dispose()` is idempotent and freezes the last selected
  value.
- Vue `useVii` unsubscribes when the current effect scope stops.
  `createViiRef().dispose()` is idempotent and freezes the last selected
  value.
- Writable Core `state()` has no `dispose()`. Disposed-store behavior applies
  to Core `Computed`.

After `computed.dispose()`, Core `get()` and `subscribe()` throw
`Computed is disposed`. Current adapter behavior, verified against source and
a 2027-01-02 runtime probe:

- Creating an Angular Signal or Vue ref from an already disposed Computed
  throws `Computed is disposed`.
- React SSR and a later client render of `useVii` on a disposed Computed
  throw `Computed is disposed`.
- After a mounted Computed is disposed and no rerender occurs, React keeps
  the last committed snapshot because Computed disposal clears subscribers
  without notifying them.
- After an Angular Signal or Vue ref is already created, later Computed
  disposal leaves the last selected snapshot readable. Those adapters do not
  throw on read.

RFC 0005 requires adapters to handle disposed stores. That handling is not
uniform and is not covered by the current adapter unit tests. This remains a
gap for the compliance-suite slice.

## SSR boundary

Adapters never create a process-wide user store. Applications own
request-isolated store factories and dispose explicit Angular or Vue handles
at request completion.

Implemented SSR evidence:

- React `useVii` supplies a server snapshot. The packed React consumer
  renders `<span data-value="2">2</span>` through `renderToStaticMarkup`.
- Angular and Vue packed consumers exercise explicit handles, not framework
  SSR renderers.

The adapters do not serialize state, restore hydration payloads, or define
version-mismatch behavior. Those items stay gaps or proposed deferrals.

## Support windows

Owner decision on 2027-01-02: keep the claimed framework peers.

| Package             | Claimed peer             | Tested evidence                                                                                                                                                                                         |
| ------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@vii-labs/react`   | `react >=18.0.0`         | React `18.0.0` passed SSR and a client update probe. React `17.0.2` fails because `useSyncExternalStore` is absent. Packed fixtures currently use React `19.2.8`.                                       |
| `@vii-labs/angular` | `@angular/core >=17.0.0` | Angular `17.0.0` passed `createViiSignal` and injection-context `viiSignal`. Angular `16.2.12` also ran those APIs; `17.0.0` remains the claimed floor. Packed fixtures currently use Angular `22.1.1`. |
| `@vii-labs/vue`     | `vue >=3.2.0`            | Vue `3.2.0` passed `createViiRef` and scoped `useVii`. Vue `3.1.5` fails because `getCurrentScope` is absent. Packed fixtures currently use Vue `3.5.41`.                                               |

Core peer decision: `>=0.1.0-experimental.2`. Current workspace manifests still
declare `>=0.0.0`. That later RC change is outside this Draft alignment.

## Required compliance tests

Each adapter must pass shared tests for:

- initial snapshot;
- updates;
- equal selection suppression;
- batched updates;
- cleanup;
- disposed stores;
- diagnostic cause preservation;
- SSR snapshots where applicable;
- parallel request isolation;
- type inference;
- packaging without bundled framework runtime.

The current suite lives in private `@vii-labs/adapter-testing`. It is exercised
by a Core-backed reference adapter only. React, Angular, and Vue tests do not
import it. Current suite cases: initial snapshot, updates, equal-selection
suppression, nested batching, unsubscribe, disposal, request isolation, and
optional server snapshot. Missing suite cases: disposed stores, diagnostic
cause preservation, type inference as a suite case, and packaging without a
bundled framework runtime.

Package tests currently cover snapshot reads, selector equality, batching,
lifecycle cleanup, SSR for React, and public type inference. They do not
replace the shared suite.

## Framework direction

### React

Use public external-store integration APIs. Context is optional and intended
for dependency injection, not required for every store. The implemented hook
does not provide Context helpers.

### Angular

Expose Vii values through Signals and bind cleanup to Angular lifecycle
facilities. RxJS interop is unimplemented and remains optional.

### Vue

Expose readonly shallow reactive values and avoid deep proxying Vii-owned
data.

### Vanilla

Use Core directly and serve as the reference proof of framework independence.

## Gaps and proposed deferrals

Where this contract requires something the adapters do not implement, the
requirement stays unmet.

| Item                                                     | Current evidence                                                                                       | Proposed handling                                                                                    |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Shared compliance suite on official adapters             | Suite runs only against the Core-backed reference adapter                                              | Close in slice 5, compliance-suite wiring                                                            |
| Uniform disposed-Computed handling                       | React throws on later render; Angular and Vue keep the last snapshot                                   | Close in slice 5, or owner-approved deferral of a single disposed-store contract                     |
| Diagnostic cause preservation                            | Adapters emit no diagnostic events and do not wrap Core causes                                         | Close in slice 5, or owner-approved deferral                                                         |
| Named stores and diagnostic metadata                     | Core `state()` has no name. Scope names are a Core Scope option. Adapters do not read or forward names | Proposed deferral: Core has no named-store contract for adapters to expose                           |
| Hydration restoration                                    | No adapter serialization or restoration API                                                            | Proposed deferral: applications own hydration data until a real SSR consumer requires a Vii envelope |
| Version mismatch                                         | No adapter protocol version                                                                            | Proposed deferral until a serialization contract exists                                              |
| React `"use client"`                                     | Source and packed `dist/index.js` omit the directive                                                   | Gap for slice 4 RC packaging, unless the owner defers RSC packaging                                  |
| Angular and Vue framework SSR render and hydration       | Packed consumers use explicit handles only                                                             | Gap for slice 5 or a later SSR evidence slice                                                        |
| React explicit cleanup outside a component               | `useVii` is hook-only                                                                                  | Proposed deferral: React integration stays host-lifecycle only                                       |
| Angular zoneless applications                            | Untested                                                                                               | Proposed deferral pending zoneless evidence                                                          |
| Published `@vii-labs/adapter-testing`                    | Package is private and unpublished                                                                     | Proposed deferral unless a separate publication decision is made                                     |
| Publication-safe adapter READMEs and equivalent examples | Current READMEs are short and not publication-safe                                                     | Close in slice 4 RC preparation                                                                      |

These proposed deferrals need owner approval. This Draft does not approve
them.

## Rejected alternatives

### Separate state implementation per framework

Rejected because it breaks shared behavior and increases maintenance.

### Require framework dependency injection everywhere

Rejected because simple standalone stores should remain simple.

### Depend on private framework internals

Rejected because compatibility and maintainability would be fragile.

## Resolved questions

- Final hook and helper names: React `useVii`; Angular `viiSignal` and
  `createViiSignal`; Vue `useVii` and `createViiRef`.
- Selector overload design: snapshot overload, selector overload, and optional
  equality. Angular places equality in `ViiSignalOptions.equal`.
- Framework support windows: claimed peers above, with the tested evidence in
  `docs/release/ADAPTER_PUBLICATION_READINESS.md`.
- Adapter package naming: `@vii-labs/react`, `@vii-labs/angular`, and
  `@vii-labs/vue`. Vanilla remains `@vii-labs/core`.
- Whether wrappers and native adapters share one package: each official
  framework adapter is its own package. No native Vii adapter package exists.

## Unresolved or deferred questions

- Exact SSR hydration restoration contract: proposed deferral.
- Version-mismatch behavior: proposed deferral.
- Adapter-specific diagnostic event names: proposed deferral. Adapters
  currently emit none. Core diagnostics remain Core-owned.
- Uniform disposed-Computed adapter behavior: gap for slice 5 or owner
  deferral.
- React `"use client"` packaging: gap for slice 4 unless deferred.
- Publication of the compliance suite: proposed deferral.

## Acceptance criteria

- one published compliance suite exists, or the owner explicitly accepts a
  private suite as sufficient evidence;
- each official adapter has shared-suite evidence, with remaining gaps closed
  or explicitly deferred;
- proof-of-concept adapters work with the same store fixture;
- adapters introduce no second graph or scheduler;
- cleanup and SSR isolation are tested;
- public APIs are documented with equivalent examples.

Current `main` does not yet meet those criteria. This Draft alignment does
not accept the RFC.

## Testing strategy

Acceptance requires the shared compliance suite against React, Angular, and
Vue, plus the existing package tests, packed consumers, and tested support
windows. Documentation of current behavior is not that suite evidence.
