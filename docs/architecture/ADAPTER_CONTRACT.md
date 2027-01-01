# Framework Adapter Contract

Status: Draft

This Draft describes the implemented official adapters. It does not accept
RFC 0005, authorize publication, or change runtime behavior.

## Purpose

Vii adapters connect the framework-agnostic runtime to a host framework
without reimplementing State, Query, scopes, diagnostics, or lifecycle rules.

Official initial targets:

- Vanilla TypeScript through `@vii-labs/core`
- `@vii-labs/react`
- `@vii-labs/angular`
- `@vii-labs/vue`

The same Vii store and derived value must preserve their meaning across every
adapter.

## Core rule

An adapter translates host lifecycle and rendering APIs into Vii
subscriptions. It must not create a second state model.

```text
Vii Core owns behavior.
The adapter owns framework integration.
The application owns domain state.
```

## Required capabilities

Every official adapter must support:

1. reading the current snapshot;
2. subscribing to updates;
3. selecting a derived snapshot;
4. custom equality for selected values;
5. automatic cleanup through the host lifecycle;
6. explicit cleanup outside a host lifecycle;
7. batching compatibility;
8. named stores and diagnostic metadata;
9. server snapshot support where the host supports SSR;
10. request-safe state creation for SSR;
11. stable TypeScript inference;
12. production builds without development diagnostics UI.

Implemented adapters currently meet items 1–5, 7, 11, and 12 for the
framework edges that exist. Item 6 is implemented for Angular and Vue
explicit handles. React `useVii` is hook-only. Items 8–10 are only partly
met: applications create request-isolated stores; adapters do not provide
named-store metadata, hydration restoration, or a dedicated Angular/Vue
server-snapshot API. Those unmet items are listed under Gaps.

## Adapter boundaries

Adapters may depend on:

- `@vii-labs/core`;
- the target framework as a peer dependency;
- small framework-specific helpers when justified.

Adapters must not:

- duplicate Vii graph logic;
- silently mutate application state;
- require a global singleton;
- introduce network calls;
- bundle the target framework;
- require Vii UI, Query, Devtools, CLI, or AI;
- depend on private framework internals;
- change notification order or equality semantics.

Packed adapter JavaScript currently imports only the framework peer:
`react`, `@angular/core`, or `vue`. Core is a type-only import.

## Reference contract

Adapters consume Core `ReadableState`:

```ts
export interface ReadableState<T> {
  get(): T;
  subscribe(listener: (value: T) => void): () => void;
}
```

`computed()` also implements `ReadableState` and adds `dispose()`. Writable
`state()` has no `dispose()`. The earlier conceptual `ViiReadable` /
`ViiSelectable` names are not the implemented Core types. Core `state()` has
no `name` field.

## React direction

The React adapter uses official external-store integration APIs and exposes a
small native hook surface.

Implemented API in `packages/react`:

```tsx
const value = useVii(store);
const completed = useVii(store, selectCompleted, Object.is);
```

Public types: `ViiSelector`, `ViiEquality`.

Requirements and current evidence:

- stable snapshots: `useVii` memoizes the selected snapshot and skips React
  notification when equality holds;
- Strict Mode safety: unit tests cover Strict Mode unmount and one live
  subscription;
- no mandatory Context: the hook takes the store as an argument;
- optional Context for dependency injection: unimplemented;
- SSR server snapshot support: `getServerSnapshot` reuses the client snapshot
  reader; the packed consumer renders the current Core snapshot;
- no tearing introduced by the adapter: `useSyncExternalStore` is the React
  integration;
- cleanup on unmount: covered by unit tests.

Core remains the source of truth for snapshots, selection, equality, batching,
and subscription cleanup. Applications remain responsible for
request-isolated stores and equivalent hydration data. The React entry does
not include a `"use client"` directive.

Selector and equality refs update during render so inline selectors do not
resubscribe. Default equality is `Object.is`. Inline object selectors
therefore re-render unless the caller supplies equality.

## Angular direction

The Angular adapter exposes Vii values as Angular Signals and respects
Angular injection and destruction lifecycles.

Implemented API in `packages/angular`:

```ts
readonly count = viiSignal(counterStore);
const handle = createViiSignal(counterStore);
```

Public types: `ViiSelector`, `ViiEquality`, `ViiSignalOptions`,
`ViiSignalHandle`.

Requirements and current evidence:

- standalone component support: `viiSignal` uses `DestroyRef` and does not
  require an Angular service wrapper;
- `DestroyRef`-based cleanup: `viiSignal` injects `DestroyRef` unless
  `options.destroyRef` is provided; an already destroyed `DestroyRef`
  disposes immediately;
- zoneless compatibility: untested;
- SSR and hydration testing: packed consumer uses `createViiSignal` only;
- optional RxJS interop: unimplemented;
- no requirement to wrap every store in an Angular service: stores stay
  application-owned.

`viiSignal` requires an injection context. `createViiSignal` returns
`{ signal, dispose }` for request or non-injection lifecycles. Equality is
`options.equal`, defaulting to `Object.is`. The selector is bound at creation.

## Vue direction

The Vue adapter exposes readonly shallow reactive values and avoids double
deep-proxy reactivity.

Implemented API in `packages/vue`:

```ts
const count = useVii(counterStore);
const handle = createViiRef(counterStore);
```

Public types: `ViiSelector`, `ViiEquality`, `ViiRef`, `ViiRefHandle`.
`ViiRef<T>` is `Readonly<ShallowRef<T>>`.

Requirements and current evidence:

- Composition API first: `useVii` and `createViiRef`;
- cleanup through Vue scope disposal: `useVii` registers `onScopeDispose`
  when a scope is active;
- readonly value exposure: `shallowReadonly`; nested objects stay
  non-reactive;
- SSR-safe factories: `createViiRef` can run outside a component scope;
- no automatic global singleton;
- no deep wrapping of Vii-managed values.

Calling `useVii` outside an active effect scope warns in development through
`globalThis.process?.env?.NODE_ENV` and leaks unless the caller uses
`createViiRef`. A browser bundle without a `process` define is untested.
`createViiRef` also registers `onScopeDispose` when a scope is current.
`dispose()` is idempotent.

## Vanilla direction

Vanilla TypeScript is the reference proof that Vii Core is
framework-independent.

The Vanilla experience uses the Core API directly. Basic State usage does not
require a separate adapter package.

Current Vanilla evidence covers DOM rendering and Node-compatible packed
consumer usage with explicit subscription cleanup. Web Worker usage is not a
separate adapter package requirement and is not claimed here as tested
adapter evidence.

## SSR rules

Adapters must never create process-wide user state implicitly.

Every SSR integration must provide or document:

- per-request application factories;
- server snapshot creation;
- serialization boundaries;
- hydration restoration;
- cleanup after request completion;
- behavior on version mismatch;
- protection against cross-request state leakage.

Current documented boundary:

- Applications create request-isolated stores. Adapters do not create stores.
- React provides a server snapshot by reading the current Core snapshot.
- Angular and Vue SSR consumers use explicit handles and dispose them after
  the request. Framework renderer hydration is untested for those adapters.
- Serialization, hydration restoration, and version mismatch are application
  responsibilities today. The adapters define no wire envelope.
- Separate store instances isolate updates. Parallel framework SSR request
  isolation beyond separate instances is untested.

## Lifecycle and disposed Computed

Adapter cleanup stops further host updates and freezes the last selected
value for Angular and Vue handles. React unmount unsubscribes.

Core Computed disposal is stricter: after `dispose()`, `get()` and
`subscribe()` throw `Computed is disposed`. Current adapter results:

- constructing an Angular or Vue handle from an already disposed Computed
  throws;
- React render or SSR of a disposed Computed throws;
- a mounted React tree that is not rerendered keeps the last committed
  snapshot after Computed disposal;
- an already created Angular Signal or Vue ref keeps the last selected
  snapshot after Computed disposal and does not throw on read.

Adapter unit tests do not currently cover disposed Computed stores. RFC 0005
requires disposed-store handling. This remains a gap.

## Compliance suite

Every official or community adapter seeking compatibility status must pass
the same suite:

```text
reads the initial snapshot
receives updates
skips equal selections
handles nested batching
disposes subscriptions
handles disposed stores
preserves diagnostic cause information
supports server snapshots when applicable
isolates parallel SSR requests
preserves public TypeScript inference
does not bundle the framework runtime
```

The initial source-level suite lives in the private
`packages/adapter-testing` workspace package. It is exercised by a
Core-backed reference adapter. Official React, Angular, and Vue tests do not
import it. The suite currently omits disposed stores, diagnostic cause
preservation, type inference as a suite case, and packaging checks. RFC 0005
remains Draft.

## Compatibility levels

- **Official**: maintained by Kas Labs and included in release validation.
- **Verified**: third-party adapter passing the published compliance suite.
- **Community**: available without Kas Labs compatibility guarantees.
- **Experimental**: API or behavior may change without migration support.

The official adapters are experimental and unpublished.

## Support windows

Owner decision on 2027-01-02 keeps:

- React `>=18.0.0`
- `@angular/core >=17.0.0`
- Vue `>=3.2.0`

Tested minima and adjacent failures are recorded in
`docs/release/ADAPTER_PUBLICATION_READINESS.md`. Packed workspace fixtures
currently pin React `19.2.8`, Angular `22.1.1`, and Vue `3.5.41`.

## Gaps

| Contract item                                   | Implemented?                             | Follow-up                                               |
| ----------------------------------------------- | ---------------------------------------- | ------------------------------------------------------- |
| Named stores and diagnostic metadata            | No adapter or Core `state()` name API    | Proposed deferral pending a Core named-store contract   |
| Hydration restoration                           | No adapter restoration API               | Proposed deferral; applications own hydration data      |
| Version mismatch                                | No adapter protocol version              | Proposed deferral until a serialization contract exists |
| Disposed-store handling                         | Partial and untested in adapters         | Slice 5, or owner-approved deferral                     |
| Diagnostic cause preservation                   | Not implemented or tested                | Slice 5, or owner-approved deferral                     |
| React `"use client"`                            | Absent                                   | Slice 4 RC packaging, unless deferred                   |
| Angular/Vue SSR render and hydration            | Untested at packed-consumer boundary     | Slice 5 or a later SSR evidence slice                   |
| React explicit cleanup outside a host lifecycle | Not applicable to the hook-only API      | Proposed deferral                                       |
| Shared suite on official adapters               | Not wired                                | Slice 5                                                 |
| Publication-safe equivalent examples            | Adapter READMEs are not publication-safe | Slice 4                                                 |

Proposed deferrals need owner approval. This Draft does not approve them.

## Resolved questions

- selector overloads: implemented as documented above;
- adapter package naming: `@vii-labs/react`, `@vii-labs/angular`,
  `@vii-labs/vue`; Vanilla is `@vii-labs/core`;
- framework version support windows: claimed peers above.

## Open questions

- error handling during framework rendering;
- server snapshot versioning;
- hydration restoration contract;
- whether adapter-specific diagnostic events belong in the core protocol;
- uniform disposed-Computed behavior across adapters.
