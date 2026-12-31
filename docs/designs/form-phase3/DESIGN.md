# Vii Form Phase 3 — Discovery & System Design (P3a) with P3b Architecture Gate

- **Status:** P3b implementation merged on 2026-12-25 (PR #212). P3c implementation merged on 2026-12-27 (PR #215). P3d graduation review merged on 2026-12-27 (PR #217). Phase 3 graduation is GO. `@vii-labs/form@0.1.0-experimental.2` is published on npm `next`. Form remains Preview, not Stable.
- **Owner:** Kas Labs / Vii Maintainers
- **Date:** 2026-11-15 (P3a); 2026-12-23 (P3b architecture gate); 2026-12-24 (P3b owner approval); 2026-12-25 (P3b merge; P3c design proposed); 2026-12-27 (P3c merge; P3d review)
- **Slice:** P3a (Phase 3 Discovery & System Design); P3b implemented; P3c implemented; P3d graduation review complete
- **Target Package:** `@vii-labs/form` (`packages/form/`) and bounded diagnostics contract in `@vii-labs/core` (`packages/core/`)
- **Authoritative Baselines:**
  - [FORM_ARCHITECTURE.md](../../architecture/FORM_ARCHITECTURE.md) (Phase 1 baseline)
  - [FORM_PHASE2_ARCHITECTURE.md](../../architecture/FORM_PHASE2_ARCHITECTURE.md) (Phase 2 P2a–P2h)
  - [FORM_RELEASE_GATE.md](../../release/FORM_RELEASE_GATE.md) (Stage A3 Preview readiness)
  - [DIAGNOSTICS_PROTOCOL.md](../../architecture/DIAGNOSTICS_PROTOCOL.md) (`vii.trace` `0.1` protocol)
  - [DOMAIN_DRIVEN_ARCHITECTURE.md](../../architecture/DOMAIN_DRIVEN_ARCHITECTURE.md)
  - [SYSTEM_DESIGN_GUIDELINES.md](../../architecture/SYSTEM_DESIGN_GUIDELINES.md)
  - [ARCHITECTURE_PREFLIGHT.md](../../governance/ARCHITECTURE_PREFLIGHT.md)
  - [RFC 0025](../../../rfcs/0025-diagnostics-producer-channel.md) (Accepted)
  - [ADR 0004](../../../adr/0004-restricted-diagnostics-producer-channel.md) (Accepted)
  - [RFC 0026](../../../rfcs/0026-react-form-actions.md) (Accepted)
  - [ADR 0005](../../../adr/0005-react-19-form-actions-delegate-to-submit.md) (ADR P3-2, Accepted)

> [!IMPORTANT]
> **Approval Gate:** On 2026-12-24 the owner approved the P3b System Design, RFC 0025, and ADR 0004. P3b implementation merged as PR #212 on 2026-12-25. On 2026-12-25 the owner accepted RFC 0026, ADR 0005 (ADR P3-2), and the P3c System Design, and authorized P3c implementation. P3c merged as PR #215. P3d merged as PR #217. Architecture acceptance is **not** implementation evidence and does **not** authorize package publication, version bumps, or peer-range changes.

---

## 1. Task Triage & Architecture Preflight

### 1.1 Canonical Task Triage

```text
Triage 8/10 (radius 2 · ambiguity 2 · risk 1 · verify 1 · unknowns 2)
Harness: Antigravity · Model: Gemini 4 Hydrogen (Medium) · Effort: high
Delegation: none · Grilling: no (discovery/design artifact only; owner approval gate follows) · Skills: none
Context/load code: AGENTS.md, ROADMAP.md, PROJECT_STATE.md, DUTY_WATCH.md, FORM_ARCHITECTURE.md, FORM_PHASE2_ARCHITECTURE.md, FORM_RELEASE_GATE.md, DIAGNOSTICS_PROTOCOL.md, packages/form/src/**, packages/core/src/diagnostics.ts
Approval: explicit owner approval required before any Phase 3 implementation slice
Budget: documentation-only PR on docs/form-p3a-system-design · Stop when: DESIGN.md, DUTY_WATCH.md, validation checks, and PR are ready for review
```

_Smallest change to lower the score:_ Narrowing Phase 3 evaluation to a single candidate (e.g., Form Diagnostics only) would reduce ambiguity and unknowns from 2 to 1.

### 1.2 Architecture Preflight

```text
Architecture Preflight

Task: Vii Form Phase 3 Discovery & System Design (P3a)
Bounded context / owner: Form (packages/form), with cross-context boundary to Diagnostics (@vii-labs/core) and Framework Adapters (React, Angular, Vue, Vanilla)
Canonical architecture sources:
- docs/architecture/FORM_ARCHITECTURE.md
- docs/architecture/FORM_PHASE2_ARCHITECTURE.md
- docs/architecture/DIAGNOSTICS_PROTOCOL.md
- docs/architecture/DOMAIN_DRIVEN_ARCHITECTURE.md
- docs/release/FORM_RELEASE_GATE.md
Relevant RFC / ADR:
- Accepted Phase 2 ADRs P2-1 through P2-7 (in FORM_PHASE2_ARCHITECTURE.md)
- Proposed Phase 3 ADRs P3-1 through P3-4 (in Section 6 of this document)
- Note: Core Diagnostics public producer contract changes require RFC/ADR alignment per CONTRIBUTING.md
Ubiquitous language: FieldState, FieldGroup, FieldArray, FormInstance, RawValue, DomainValue, ParseIssue, ValidationIssue, ServerIssue, SubmissionStatus, Scope, Diagnostics, DiagnosticTrace (vii.trace 0.1)
Dependency direction: Framework Adapters -> Public Form API -> Form Domain Modules -> @vii-labs/core (State, Computed, Batch, Scope, Diagnostics)
Public API impact: None in P3a (docs only). Proposed Phase 3 slices add additive subpath/diagnostic APIs while preserving Preview compatibility.
Security / trust boundary: Value-free diagnostics privacy (no domain/raw values or server error messages in traces); plain-text DOM sinks; fail-closed Standard Schema & ServerIssue path routing; Angular 17.3.12+ peer safety.
Lifecycle concerns: Scope ownership/disposal, AbortSignal cancellation, React 19 concurrent/Action transitions, Angular DestroyRef/DI teardown, 0 retained subscriptions/scopes/timers.
File-size budget: <=250 preferred; review >300; >400 requires approved exception (for future implementation slices)
Function-size budget: <=40 preferred; >80 requires approved exception (for future implementation slices)
Required verification: git diff --check, pnpm format:check, pnpm lint, pnpm typecheck, pnpm --filter @vii-labs/form test, pnpm validate
Unresolved architecture decisions: Listed in Section 11 (requiring owner decision before P3b implementation).
```

---

## 2. Current Repository Truth & Phase 2 Baseline

### 2.1 Confirmed Package & Merge Status

- **P2h Merge Confirmed:** `e790a4f` (`docs(form): complete Phase 2 graduation review (P2h) (#202)`) is merged on `main`.
- **Package Identity at this Phase 2/3 baseline:** `@vii-labs/form` (`packages/form/package.json`), version `0.1.0-experimental.1`, `"private": true`, `vii.stability: "preview"`, `"sideEffects": false`, pure ESM. The later published workspace version is `0.1.0-experimental.2`.
- **Publication Status at this Phase 2/3 baseline:** Unpublished. `.changeset/preview-form-candidate.md` remained unconsumed. Later publication of `@vii-labs/form@0.1.0-experimental.2` on npm `next` is recorded in [FORM_PUBLICATION_READINESS.md](../../release/FORM_PUBLICATION_READINESS.md). Form remains Preview, not Stable.
- **Public API Surface (`packages/form/api-surface.json`):** 35 runtime exports and 93 public named types across 5 preview entrypoints:
  - `.` (root): 7 runtime exports / 50 public types
  - `./react`: 7 runtime exports / 12 public types
  - `./vanilla`: 4 runtime exports / 9 public types
  - `./angular`: 8 runtime exports / 9 public types
  - `./vue`: 9 runtime exports / 13 public types
- **Verification Baselines (P2h):**
  - 510 Form unit tests passing.
  - Cross-browser matrix: 138/138 passing (46/46 per engine across Chromium, Firefox, WebKit; 0 Axe WCAG 2.2 AA violations).
  - Performance & bundle gate: 41/41 HARD gates passing (`createFieldOnly` 15,997 B min / 4,589 B gzip; root 54,065 B min / 12,464 B gzip; tarball 98,664 B compressed; 0 retained subscriptions, scopes, timers, stale commits, or unhandled rejections).
  - Packed consumers: 8/8 passing (Root/Core-only, Vanilla, React 18.3.1, React 19.2.8, Angular 17.3.12, Angular 22.1.4, Vue 3.3.13, Vue 3.5.41) plus Angular 17 signal-only without `@angular/forms`.

---

## 3. Audit of Current Form Implementation

An inspection of `packages/form/src/`, `packages/core/src/diagnostics.ts`, and `packages/form/test/` separates the codebase into five categories:

### 3.1 Implemented Capabilities

- **Core Primitives (`packages/form/src/core/`):** `createField` (parserless and parsed), `createFieldGroup`, `createFieldArray` (stable logical item IDs, `append`/`prepend`/`insert`/`remove`/`move`/`swap`/`clear`), `createForm` (root coordinator, `reinitialize`, `dispose`), dynamic `register`/`unregister` with `fieldKeysState` and required-key type protection (P2b).
- **Parsers & Validation (`packages/form/src/parsers/`, `validation/`):** Raw vs Domain value separation, `createNumberParser`, `createStringParser`, sync/async rules with monotonic revision + `AbortSignal` cancellation, fail-closed `standardSchema` (v1) bridge, explicit cross-field dependencies (`dependencies`, `ctx.get(depField)`) with topological Kahn wave execution and cycle detection (P2c).
- **Submission (`packages/form/src/submission/`):** Model A state machine (`idle -> validating -> submitting -> succeeded | failed | cancelled`), validation gate, `deepCloneSnapshot`, `duplicatePolicy` (`supersede`/`drop`/`reject`), `ServerIssue` routing with array submission snapshots.
- **Framework Adapters (`packages/form/src/adapters/`):**
  - **Vanilla:** `bindField`, `bindForm`, `focusInvalid`, `focusFirstInvalid` (DOM document order, radio checked-first, hidden/inert/disabled skipping, smooth scroll, `textContent` safe sinks, non-destructive `aria-invalid` and `aria-describedby`).
  - **React (18/19):** `useField`, `useForm`, `useFieldArray`, `FormProvider`, `useFormContext`, `useController`, `Controller` via `useSyncExternalStore` with referential snapshot memoization.
  - **Angular (17.3.12–22+):** `createAngularField`, `createAngularForm`, `createAngularFieldArray`, `ViiFieldDirective` (`[viiField]`, partial `ngc`), `ViiControlValueAccessor` (CVA protocol for host `NG_VALUE_ACCESSOR`), `VII_FORM_TOKEN`, `provideViiForm`, `injectViiForm`.
  - **Vue (3.3–3.5+):** `createVueField`, `createVueForm`, `createVueFieldArray`, `useViiField` (with writable `model` computed and `bind()`), `useViiForm`, `useViiFieldArray`, `provideForm`, `useFormContext`, `vViiField`.

### 3.2 Documented / Partially Wired Capabilities (Implementation Gaps)

1. **Diagnostics Producer Contract Mismatch & Incomplete Lifecycle Coverage (`packages/form/src/submission/state-machine.ts` vs `packages/core/src/diagnostics.ts`):**
   - `CreateFormOptions` accepts `diagnostics?: Diagnostics`.
   - However, `@vii-labs/core`'s public `Diagnostics` interface only exposes `mode`, `droppedEvents`, `run()`, `recordSecurity()`, `getEvents()`, `exportTrace()`, `clear()`. It does **not** expose `record(type, payload, causeId?)` (which lives on internal `DiagnosticsRuntime`).
   - **Existing emissions (submission-only, via private duck-typing):** `SubmissionCoordinator` works around the missing public contract via a runtime duck-type check (`"record" in diag && typeof diag.record === "function"`) to emit six `form.submission.*` events:
     - `form.submission.started` (`{ revision }`)
     - `form.submission.validation_blocked` (`{ issueCount }`)
     - `form.submission.submitting` (`{ revision }`)
     - `form.submission.succeeded` (`{ revision }`)
     - `form.submission.failed` (`{ reason }` on thrown validation/snapshot/action errors, or `{ reason: "server_validation", issueCount }` on `!parsedResult.ok`)
     - `form.submission.cancelled` (`{ revision }` on `cancelSubmit()`, post-validation tree/revision abort, or `isAbortCancellation()`)
   - **Missing public producer contract & attribution:** `DiagnosticEvent.package` in Core (`packages/core/src/diagnostics.ts:227`) is hardcoded to `"@vii-labs/core"`, so all Form events emitted through `diag.record()` are misattributed to `@vii-labs/core` rather than `@vii-labs/form`.
   - **Missing lifecycle coverage:** Outside `SubmissionCoordinator`, there are **no** events for `form.tree.*` (`register`, `unregister`, `reinitialize`, `reset`, `dispose`), `form.validation.*` (standalone `validate()`, cross-field topological waves, async cancellation), or `form.array.*` mutations, and no `causeId` causal linking. Even within `SubmissionCoordinator`, `duplicatePolicy: "drop"` and mid-action superseded/disposed cancellation returns do not emit an event.
2. **`aria-errormessage` Coordination:** Listed as a Phase 2 `MAY` candidate in `FORM_PHASE2_ARCHITECTURE.md` §12; not implemented (Vanilla uses `aria-invalid` + `aria-describedby`).

### 3.3 Formally Deferred Decisions (From Phase 1 & Phase 2)

- **Angular Signal Forms Interoperability:** Formally deferred in P2f (Option A) to preserve Angular 17.3.12 compatibility (Signal Forms require Angular 21+, stable in v22+).
- **React 19 Form Actions (`useActionState` / `<form action={...}>`):** Explicitly deferred beyond Phase 2 in `FORM_PHASE2_ARCHITECTURE.md` §15.2.
- **`select[multiple]` Support:** Deferred indefinitely (ADR P2-5).
- **`visited` Field Status & Two-Arg `field.reset(val, raw)`:** Deferred in `FORM_ARCHITECTURE.md` §5.1 / §7.2.
- **Advanced Parser/Formatter Codecs:** Deferred pending Vii Schema invertible codecs (G6).
- **Form Wizard / Multi-Step Semantics (G13), Server Issue Reconciliation (G18), Native/Mobile Adapter (G27), Vii UI Integration (G28), Consumer Testing Utilities (G30):** All explicitly deferred in `FORM_PHASE2_ARCHITECTURE.md` §5.

### 3.4 Actual Consumer & Ecosystem Gaps

1. **Observability & Devtools Readiness (High Evidence):** Vii Roadmap Phase 3 is _Devtools and explainability foundation_ (`vii.trace`, `inspectTrace()`, causal explanations). Form currently relies on duck-typing Core's internal `DiagnosticsRuntime.record()`, misattributes `form.submission.*` events to `"@vii-labs/core"`, and lacks `form.tree.*`, `form.validation.*`, and `form.array.*` lifecycle coverage.
2. **React 19 Server/Form Actions Interop (Moderate Evidence):** React 19 (`19.2.8` is already in `devDependencies` and tested in the packed consumer matrix) makes `<form action={...}>` and `useActionState` standard for progressive enhancement and Next.js Server Actions. Currently, React consumers must bypass native `action` or manually wire `onSubmit`.
3. **Angular 22+ Signal Forms Coexistence (Moderate Evidence):** Angular 22.1.4 is already in `devDependencies` and the packed consumer matrix. As Angular teams adopt Signal Forms (`@angular/forms/signals` in v21/v22+), they need clarity or a non-breaking bridge to Vii Form without breaking Angular 17.3.12–20 consumers.
4. **RSC `"use client"` Packaging Marker (Low-Effort Hygiene):** Noted in `FORM_PHASE2_ARCHITECTURE.md` G24 / ADR P2-4 (`"use client"` at React adapter boundary) — currently absent from `packages/form/src/adapters/react/index.ts`.

### 3.5 Ideas Without Established Consumer Need (Keep Rejected)

- Schema-driven UI generation (G22)
- Plugin / middleware extensibility API on Form Core (G29)
- Built-in persistence (`localStorage`/`IndexedDB`) (G20)
- Built-in HTTP client / retry / optimistic submission (G19)
- Async parser pipeline (ADR P2-6)
- Bidirectional external state sync (Redux/URL) (ADR P2-6)

---

## 4. Phase 3 Candidate Evaluation Matrix

| ID     | Candidate                                                                                           | Priority            | Architectural Impact                                                                     | Decision                                                                                          |
| :----- | :-------------------------------------------------------------------------------------------------- | :------------------ | :--------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| **C1** | Form Diagnostics & Vii Devtools Integration                                                         | **P0 (High)**       | Moderate (Core RFC/ADR for restricted producer channel + Form Core emission; value-free) | **ACCEPT** (requires Core RFC/ADR alignment before P3b)                                           |
| **C2** | React 19 Form Actions (`<form action>` / `useActionState` bridge)                                   | **P1 (Medium)**     | Low (isolated to `@vii-labs/form/react`; zero Core impact)                               | **ACCEPT (Provisional)** (pending React 18/19 compatibility review)                               |
| **C3** | Angular Signal Forms Interoperability (preserving Angular 17)                                       | **P2 (Low/Medium)** | High build/peer risk if in `./angular`; needs separate subpath or v22+ peer              | **DEFER** (Re-evaluate as optional `./angular/signal-forms` only after consumer demand)           |
| **C4** | Consumer-Driven Validation & Ergonomics (`visited`, per-rule triggers, codecs)                      | **P2 (Low)**        | Moderate Core surface expansion; risks bundle budget                                     | **DEFER** (Wait for external alpha consumer friction)                                             |
| **C5** | Framework Interop & Lifecycle Hygiene (RSC `"use client"`, `aria-errormessage`, `select[multiple]`) | **P1 (Medium)**     | Minimal (`"use client"` in `/react`); `select[multiple]` stays rejected                  | **PARTIAL ACCEPT** (`"use client"` Accept; `aria-errormessage` & `select[multiple]` Defer/Reject) |
| **C6** | Package Publication & Stability Graduation (`preview` -> `stable`)                                  | **Separate Gate**   | Governance/release only (`FORM_RELEASE_GATE.md` Stage B)                                 | **DEFER** (Owned by explicit maintainer release approval, not P3 runtime)                         |

### Detailed Candidate Analysis

#### C1: Form Diagnostics & Integration with Vii Devtools — **ACCEPT (Priority: P0, requires Core RFC/ADR)**

- **Benefits:** Eliminates the fragile `"record" in diag` duck-typing in `packages/form/src/submission/state-machine.ts`; fixes `package` attribution (`"@vii-labs/form"` instead of `"@vii-labs/core"`); aligns Form with Vii Roadmap Phase 3 (`vii.trace` `0.1`, `inspectTrace()`); extends value-free causal visibility to `form.tree.*`, `form.validation.*`, and `form.array.*` lifecycles.
- **Risks:** Adding a public producer seam to `@vii-labs/core` touches Core (which had zero modifications in Form Phase 1–2) and, if exposed as an unrestricted emitter, could let arbitrary callers spoof Core/security event types or leak sensitive payloads. Must preserve Core's `off` mode zero-overhead budget ($\le 20\%$) and `production-safe` redaction.
- **Architectural Impact:** Introduces a restricted, schema-bound `DiagnosticsChannel` (see §5.4 and RFC 0025) so official packages emit `DiagnosticEvent`s with declared `package` labels and exact payload schemas. Public `causeId` linking is deferred.
- **Alternatives:**
  1. _Unrestricted `diagnostics.record(type, payload)` on public `Diagnostics`:_ Rejected — allows arbitrary callers to spoof `"@vii-labs/core"` or `"security.event"`, emit unbounded payloads, or bypass `production-safe` redaction.
  2. _Domain-specific `recordFormEvent()` on Core (like `recordSecurity`):_ Rejected — couples `@vii-labs/core` to Form domain vocabulary, violating Core's Form-ignorant boundary.
  3. _Form-local event emitter:_ Rejected — fragments tracing and cannot correlate Form events with Core `Scope`/`State`/`Batch` events in `vii.trace`.
  4. _Keep duck-typing `DiagnosticsRuntime`:_ Rejected — breaks TypeScript encapsulation and misattributes events to `"@vii-labs/core"`.
- **Recommendation:** **ACCEPT** as the primary Phase 3 slice, gated on Core RFC/ADR approval for the restricted `DiagnosticsChannel` seam.

#### C2: React 19 Form Actions Integration — **ACCEPT (Provisional, Priority: P1)**

- **Benefits:** Enables idiomatic React 19 `<form action={...}>` and `useActionState` progressive-enhancement workflows while preserving Vii Form as the canonical client validation/state engine (Model A submission, Raw/Value retention, ServerIssue routing).
- **Risks:** React 18 compatibility must not break (`@vii-labs/form` supports `react >= 18.0.0`, and React 18 lacks `useActionState` / `<form action={fn}>` transition semantics). Mixing React's `isPending` with Form's `submitting` or non-JS progressive enhancement expectations can create dual sources of truth or subtle hydration/SSR mismatches if not reviewed.
- **Architectural Impact:** Strictly isolated to `@vii-labs/form/react`. Zero Form Core changes. Exact hook/component signature remains **unapproved** pending a dedicated React 18/19 compatibility review.
- **Alternatives:**
  1. _Let consumers manually write `onSubmit` + `startTransition`:_ Works today, but causes boilerplate and misses `formAction` / `useFormStatus` integration.
  2. _Replace Model A `SubmissionCoordinator` with React `useActionState`:_ Rejected — violates headless Core ownership and breaks Angular/Vue/Vanilla parity.
- **Recommendation:** **ACCEPT (Provisional)** as a bounded React adapter slice, gated on a dedicated React 18/19 compatibility review, 100% React 18.3.1 packed-consumer compatibility, and bundle budget ($\le 7,000$ B min / $\le 2,000$ B gzip).

#### C3: Angular Signal Forms Interoperability (Preserving Angular 17) — **DEFER (Priority: P2)**

- **Benefits:** Would allow Angular 21/22+ apps using `@angular/forms/signals` (`form()`, `Field`, `Schema`) to interoperate with Vii Form's headless tree or Standard Schema / Raw-Value pipeline.
- **Risks:**
  1. Angular Signal Forms (`@angular/forms/signals`) require Angular 21+ (stable in v22+). Importing them in `@vii-labs/form/angular` breaks Angular 17.3.12–20 builds unless isolated to a separate subpath (e.g., `./angular/signal-forms`) and compiled with conditional/v22+ tooling.
  2. Conceptual overlap: Angular Signal Forms is itself a form state engine, whereas Vii Form already provides `createAngularField`/`createAngularForm`, `[viiField]`, and `ViiControlValueAccessor`. Bridging two full form engines risks dual sources of truth (violating ADR P2-1).
  3. Zero demonstrated Vii consumer demand today; Angular 17–22 consumers already pass cleanly with Signals + `[viiField]` + CVA.
- **Architectural Impact:** High build/packaging complexity (`tsconfig.angular.build.json`, `api-surface.json`, packed consumer matrix for v17 vs v22) for an unvalidated consumer need.
- **Alternatives:**
  1. _Separate `./angular/signal-forms` subpath with `@angular/forms >= 22.0.0` peer:_ Cleanest technical path if future demand materializes.
  2. _Keep `[viiField]` + `ViiControlValueAccessor` + `createAngularField`:_ Zero-risk, works identically across Angular 17.3.12 through 22.1.4+.
- **Recommendation:** **DEFER** until an actual Angular 22+ consumer demonstrates a concrete gap that `createAngularField` + `[viiField]` + CVA cannot solve.

#### C4: Consumer-Driven Validation & Ergonomics Improvements — **DEFER (Priority: P2)**

- **Evaluated sub-items:** `visited` field status, per-rule `triggers` filter, invertible parser/formatter codecs, array item-level helper sugar, two-arg `field.reset(val, raw)`.
- **Benefits:** Minor DX convenience for specialized UIs (e.g., showing errors only after focus-visit, or formatting currency on blur).
- **Risks:** Every field-level signal added to `createField` multiplies memory and bundle size (`createFieldOnly` is currently 15,997 B / 18,000 B budget — only ~2 kB headroom!). Adding invertible codecs before Vii Schema exists risks building a throwaway codec layer (violating G6).
- **Alternatives:** Consumers can derive `visited` at the adapter/component level (`onFocus`), filter rule execution via `context.trigger` (already passed to every `ValidationRule`!), and format on blur in UI components.
- **Recommendation:** **DEFER** until real external alpha consumers report measurable friction that existing `context.trigger` and adapter composition cannot handle.

#### C5: Framework Interoperability & Lifecycle Concerns — **PARTIAL ACCEPT (Priority: P1)**

- **`"use client"` directive on `@vii-labs/form/react`:** **ACCEPT.** Trivial, zero runtime overhead, prevents Next.js App Router / RSC build errors when importing React hooks from a barrel. (Must verify bundle/tree-shaking and `removeComments` interaction so `"use client"` is preserved in `dist/adapters/react/index.js`).
- **`aria-errormessage` in Vanilla adapter:** **DEFER.** `aria-describedby` + `aria-invalid` already achieves 0 WCAG 2.2 AA Axe violations across Chromium, Firefox, and WebKit, and `aria-errormessage` still has inconsistent screen-reader support compared to `aria-describedby`.
- **`select[multiple]`:** **REJECT** (reaffirm ADR P2-5).

#### C6: Package Publication & Stability Graduation — **DEFER (Separate Governance Gate)**

- **Assessment:** `@vii-labs/form` is Preview-ready (`P2h`), but publication (`Stage B` of `FORM_RELEASE_GATE.md`) and `preview -> stable` promotion are explicit maintainer governance decisions, not Phase 3 engineering slices.

---

## 5. System Design: Phase 3 Architecture

P3b and P3c are implemented. The API sketches in §5.4 are the design-time record; RFC 0025, RFC 0026, and the merged implementations define the current contracts.

### 5.1 Architecture (C4 Component View)

```mermaid
flowchart TB
  subgraph Adapters["Framework Adapters (Edges)"]
    direction LR
    React["@vii-labs/form/react<br/>useField, useForm, Controller<br/>[P3c: 'use client' + useFormAction]"]
    Vanilla["@vii-labs/form/vanilla<br/>bindField, bindForm, focusInvalid"]
    Angular["@vii-labs/form/angular<br/>Signals, [viiField], CVA, DI"]
    Vue["@vii-labs/form/vue<br/>ShallowRef, useViiField, vViiField"]
  end

  subgraph FormCore["@vii-labs/form Core (Headless Domain)"]
    direction TB
    API["Public Form API<br/>createForm, createField, createFieldGroup, createFieldArray"]
    Val["Validation & Parsers<br/>Sync/Async, Standard Schema, Topo Deps"]
    Sub["SubmissionCoordinator<br/>Model A State Machine, ServerIssue Router"]
    DiagPort["[P3b] FormDiagnosticsEmitter<br/>Value-free structured form.* events"]
    API --> Val
    API --> Sub
    API --> DiagPort
    Val --> DiagPort
    Sub --> DiagPort
  end

  subgraph Core["@vii-labs/core (Foundation)"]
    Primitives["State, Computed, Batch, Scope"]
    DiagCore["Diagnostics Collector (vii.trace 0.1)<br/>[P3b: createDiagnosticsChannel]"]
  end

  subgraph Tooling["Devtools & Inspection (Consumer)"]
    CLI["@vii-labs/cli-core inspectTrace()"]
    Devtools["Future Vii Devtools UI"]
  end

  Adapters -->|"imports public API only"| API
  FormCore -->|"depends on"| Primitives
  DiagPort -->|"emits value-free events via public channel"| DiagCore
  DiagCore -->|"exportTrace() / DiagnosticSink"| CLI
  DiagCore -->|"exportTrace() / DiagnosticSink"| Devtools
```

### 5.2 DDD Bounded Contexts & Ubiquitous Language

| Bounded Context                                                       | Owns                                                                                                                     | Does NOT Own                                                     | Key Ubiquitous Terms                                                                                                                                    |
| :-------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Form** (`@vii-labs/form`)                                           | Field tree state, Raw/Domain pipeline, validation waves, Model A submission, server issue routing                        | UI rendering, DOM focus, network transport, trace storage/export | `FieldState`, `FieldGroup`, `FieldArray`, `FormInstance`, `RawValue`, `DomainValue`, `ParseIssue`, `ValidationIssue`, `ServerIssue`, `SubmissionStatus` |
| **Diagnostics** (`@vii-labs/core`)                                    | `vii.trace` `0.1` envelope, ring buffer, `mode` (`off` / `development` / `production-safe`), redaction, `DiagnosticSink` | Form domain semantics, UI devtools rendering                     | `Diagnostics`, `DiagnosticsMode`, `DiagnosticEvent`, `DiagnosticTrace`, `DiagnosticsChannel` _(proposed)_, `traceId`, `causeId`                         |
| **Framework Adapters** (`./react`, `./vanilla`, `./angular`, `./vue`) | Framework reactivity projection, DOM/directive/CVA bindings, focus orchestration, React 19 Action bridge                 | Canonical form state, validation rules, domain tree lifecycle    | `Controller`, `FormAction` _(proposed)_, `ViiFieldDirective`, `ViiControlValueAccessor`, `vViiField`, `VanillaFormBinding`                              |

### 5.3 Dependency Direction

Strict inward/downward dependency flow is preserved:

```text
Framework Adapters (./react, ./vanilla, ./angular, ./vue)
        │  (public Form APIs only)
        ▼
Form Public API & Domain (@vii-labs/form)
        │  (public Core APIs only — NO duck-typing internal DiagnosticsRuntime)
        ▼
Foundation (@vii-labs/core)
```

No framework adapter may import another adapter or Core internals. `@vii-labs/core` must remain 100% ignorant of Form.

### 5.4 Proposed API & Contract Sketches

#### P3b: Restricted Diagnostics Producer Seam (`@vii-labs/core` + `@vii-labs/form`)

Rather than exposing an unrestricted `diagnostics.record(type, payload)` method on `Diagnostics` (which would allow arbitrary callers to spoof `"@vii-labs/core"` or `"security.event"`, emit unbounded payloads, or bypass redaction), `@vii-labs/core` should provide a **namespace- and package-bound channel** (requiring a Core RFC/ADR before P3b implementation):

The normative P3b contract is RFC 0025. The sketch below is aligned with that Accepted RFC.

```ts
// @vii-labs/core (Proposed — RFC 0025 Draft / ADR 0004 Proposed)
export interface DiagnosticsChannelOptions {
  readonly package: "@vii-labs/form";
  readonly namespace: "form";
  readonly events: Readonly<Record<string, DiagnosticEventSchema>>;
}

export interface DiagnosticsChannel {
  readonly isActive: boolean;
  emit(eventName: string, payload: Readonly<Record<string, boolean | number | string>>): void;
}
```

**Governance & Contract Rules for `DiagnosticsChannel`:**

- **Responsibility split:** Core owns envelope fields and structural validation. Form owns `form.*` names and exact payload schemas. Core does not treat regexes, length limits, or primitive types as privacy controls.
- **Package label:** `DiagnosticEvent.package` records the channel's declared label (`"@vii-labs/form"`). The allowlist is not authentication of the caller inside one JavaScript runtime.
- **Payload restrictions:** only schema-declared keys; booleans; safe-integer counts in declared ranges; exact enum members. No `value`, `rawValue`, issue messages, field labels, or `Error.name`.
- **`causeId`:** public causal linking is deferred. P3b `emit()` does not accept `causeId`.
- **Schema snapshot:** Core validates schema-map size, key counts, and enum-member counts at channel creation and stores a frozen runtime snapshot. TypeScript `Readonly` is not runtime immutability.
- **Failure isolation:** missing factory, unsupported collector, or factory throw disables diagnostics. Form continues. `emit()` never throws into Form.
- **ESM compatibility:** Form must detect `createDiagnosticsChannel` through a namespace import. A static named import of a missing export fails before `try/catch`. Packed Form must be tested with real published Core `0.1.0-experimental.2`.
- **Disabled-Mode Behavior (`mode === "off"`):** `channel.isActive` is `false` and `channel.emit(...)` is a no-op.
- **Rejected vs dropped:** schema failures are rejected and do not increment `droppedEvents`. `droppedEvents` remains ring-buffer overflow only.
- **RFC/ADR Requirement:** RFC 0025 and ADR 0004 were accepted on 2026-12-24. Acceptance is not implementation evidence.

In `@vii-labs/form`, an internal `FormDiagnosticsEmitter` consumes the channel:

- **Existing `form.submission.*` events:** `started`, `validation_blocked`, `submitting`, `succeeded`, `failed`, `cancelled`. `duplicatePolicy: "drop"` emits no event and does not cancel the active revision. Supersede/cancel/dispose emit at most one `cancelled` terminal event per revision.
- **New lifecycle coverage:** exact schemas in RFC 0025 for `form.tree.*`, wave-level `form.validation.*`, and `form.array.mutated`.

#### P3c: React 19 Form Actions Bridge (`@vii-labs/form/react`) — **Accepted RFC 0026**

> [!NOTE]
> **Accepted 2026-12-25:** The P3c compatibility review is recorded in [docs/designs/form-p3c/DESIGN.md](../form-p3c/DESIGN.md) and [RFC 0026](../../../rfcs/0026-react-form-actions.md). The earlier sketch that returned `Promise<FormSubmitResult>` is withdrawn because pinned `@types/react@19.2.17` requires a form action to return `void | Promise<void>`. `FormSubmitResult` remains on `form.submit()`. Acceptance is not implementation evidence.

```ts
// @vii-labs/form/react (Accepted RFC 0026)
export type FormAction = (formData: FormData) => Promise<void>;

export interface UseFormActionResult {
  readonly action: FormAction;
  readonly formRef: (node: HTMLFormElement | null) => void;
}

export function useFormAction<TFields extends FormFieldsRecord, TResult = void>(
  options: UseFormActionOptions<TFields, TResult>,
): UseFormActionResult;
```

The second P3c review revision requires a native reset listener and optional `onSubmitException`. The third review revision returns a callback ref instead of attaching that listener in an effect keyed on `formRef`. The fourth review revision keeps that callback ref identity constant and leaves one module-level listener attached when the callback receives `null`. See `docs/designs/form-p3c/DESIGN.md` §5.4 and §5.6.

### 5.5 Data Flow & Lifecycle (`SubmissionCoordinator` Transitions with P3b/P3c)

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant ReactForm as React <form action={...}> (P3c)
  participant Adapter as React Action Bridge (P3c)
  participant Coord as SubmissionCoordinator (@vii-labs/form)
  participant Diag as DiagnosticsChannel (@vii-labs/core, P3b)

  User->>ReactForm: Submits form
  ReactForm->>Adapter: Invokes action handler
  Adapter->>Coord: form.submit(action, submitOptions)
  Note over Coord: Checks duplicatePolicy ("reject" throws, "drop" returns cancelled, "supersede" aborts active)
  Coord->>Coord: status = "validating"
  Coord->>Diag: emit("submission.started", { revision })
  Coord->>Coord: validateTree("submit")

  alt validateTree throws
    Coord->>Coord: status = "failed"
    Coord->>Diag: emit("submission.failed", { reason: err.name })
    Coord-->>Adapter: re-throws valErr
  else Tree mutated / revision mismatch / aborted / disposed
    Coord->>Coord: status = "cancelled"
    Coord->>Diag: emit("submission.cancelled", { revision })
    Coord-->>Adapter: { status: "cancelled" }
  else Validation issues present (invalid)
    Coord->>Coord: status = "idle"
    Coord->>Diag: emit("submission.validation_blocked", { issueCount })
    Coord-->>Adapter: { status: "invalid", issues }
  else Validation passes
    Coord->>Coord: deepCloneSnapshot() (throws -> status "failed" + submission.failed + re-throw)
    Coord->>Coord: status = "submitting"
    Coord->>Diag: emit("submission.submitting", { revision })
    Coord->>Adapter: action(outputSnapshot, { signal })
    alt Superseded / aborted / disposed mid-action
      Coord-->>Adapter: { status: "cancelled" }
    else Server issues returned (!parsedResult.ok)
      Coord->>Coord: routeServerIssuesToTree() + status = "failed"
      Coord->>Diag: emit("submission.failed", { reason: "server_validation", issueCount })
      Coord-->>Adapter: { status: "server-invalid", issues }
    else Action succeeds
      Coord->>Coord: status = "succeeded"
      Coord->>Diag: emit("submission.succeeded", { revision })
      Coord-->>Adapter: { status: "succeeded", result }
    else Action throws AbortError (isAbortCancellation)
      Coord->>Coord: status = "cancelled"
      Coord->>Diag: emit("submission.cancelled", { revision })
      Coord-->>Adapter: { status: "cancelled" }
    else Action throws unexpected error
      Coord->>Coord: status = "failed"
      Coord->>Diag: emit("submission.failed", { reason: err.name })
      Coord-->>Adapter: re-throws actionErr
    end
  end
```

---

## 6. Proposed Phase 3 ADRs

- **ADR P3-1 (Public Diagnostics Producer Channel):** Replace internal `DiagnosticsRuntime.record()` duck-typing in `@vii-labs/form` with an explicit, value-free `DiagnosticsChannel` port on `@vii-labs/core` that preserves package attribution (`"@vii-labs/form"`) and `off`-mode zero-overhead.
- **ADR P3-2 (Single Source of Truth in React 19 Form Actions):** React 19 `<form action>` integration delegates to `FormInstance.submit()` rather than mirroring form state into `useActionState`, preserving Model A submission status, `AbortSignal` cancellation, and React 18 compatibility.
- **ADR P3-3 (Defer Angular Signal Forms):** Keep `@vii-labs/form/angular` rooted in Angular 17.3.12+ Signals, `[viiField]`, and `ControlValueAccessor` until concrete Angular 22+ consumer demand justifies an isolated `./angular/signal-forms` subpath.
- **ADR P3-4 (Preserve Headroom on `createFieldOnly` Budget):** Do not add new per-field reactive state (e.g., `visited`) to `createField` without an explicit consumer need and bundle budget review.

---

## 7. Compatibility, Security & Performance Implications

- **Compatibility:**
  - `@vii-labs/form` remains `vii.stability: "preview"`, `"private": true` unless Stage B publication is separately authorized.
  - All 8 packed consumer targets (Root, Vanilla, React 18.3.1, React 19.2.8, Angular 17.3.12, Angular 22.1.4, Vue 3.3.13, Vue 3.5.41) must continue passing without breaking changes.
  - `"use client"` banner in `@vii-labs/form/react` must survive `tsc` build (`removeComments` must not strip the directive prologue in `dist/adapters/react/index.js`).
- **Security & Privacy:**
  - All `form.*` diagnostic events must pass the existing `diagnostics-privacy.test.ts` sentinel (zero domain values, raw values, or server/validation error message strings in `exportTrace()`).
  - `inspectTrace()` in `@vii-labs/cli-core` must handle `@vii-labs/form` events cleanly without schema errors.
- **Performance & Bundle Budgets:**
  - All 41 HARD gates in `packages/form/performance-budgets.json` must remain green.
  - When `diagnostics` is `undefined` or `mode === "off"`, Form mutation and validation throughput must remain within existing ceilings (`leafMutation1000MaxUs <= 50`).

---

## 8. Verification & Acceptance Matrix (For Future Implementation Slices)

| Criterion / Risk                                               | Required Evidence                                                                                         | Target Slice |
| :------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- | :----------- |
| Core RFC/ADR for restricted `DiagnosticsChannel`               | Approved Core RFC/ADR + Core unit tests for namespace, `package` attribution, and `mode === "off"` no-op  | P3b          |
| Zero duck-typing of Core `DiagnosticsRuntime`                  | Static typecheck (`pnpm typecheck`) + removal of `"record" in diag` cast                                  | P3b          |
| Value-free `form.*` trace events & `package: "@vii-labs/form"` | Unit tests in `diagnostics-privacy.test.ts` + `inspectTrace()` integration test                           | P3b          |
| Zero overhead when diagnostics `off` or omitted                | `pnpm --filter @vii-labs/form run performance` (41/41 HARD gates) + Core diagnostics `off` budget         | P3b, P3c     |
| React 18/19 compatibility review & Action bridge               | Written compatibility review + unit tests + Playwright real-browser test + React 18 & 19 packed consumers | P3c          |
| `"use client"` preserved in emitted React adapter JS           | Package boundary test inspecting `dist/adapters/react/index.js`                                           | P3c          |
| Cross-browser & WCAG 2.2 AA continuity                         | `pnpm test:browser` (Chromium, Firefox, WebKit — 0 Axe violations)                                        | P3b, P3c     |

---

## 9. Phase 3 Roadmap & Slices

1. **P3a — Discovery & System Design** _(Merged as PR #208; P3b and P3c designs later approved)_
   - **Stop Condition:** `DESIGN.md` reviewed and approved by owner.
2. **P3b — Form Diagnostics & `vii.trace` Producer Integration** _(Owner-approved 2026-12-24; merged as PR #212 on 2026-12-25)_
   - **Dependencies:** Owner approval of this design, RFC 0025, and ADR 0004. Form publication also depends on a later Core release that exports `createDiagnosticsChannel`.
   - **Scope:** Public `createDiagnosticsChannel` on `@vii-labs/core`; `FormDiagnosticsEmitter` in `@vii-labs/form` emitting schema-validated value-free events; `inspectTrace()` verification; 41/41 performance gates.
   - **Stop Condition:** Duck-typing removed, privacy sentinel & `inspectTrace()` tests pass, all 41 HARD gates pass. Implementation must not start from this documentation PR.
3. **P3c — React 19 Form Actions & RSC Boundary Hygiene** _(Owner-approved 2026-12-25; merged as PR #215 on 2026-12-27)_
   - **Dependencies:** P3b merged. Sequential P3b -> P3c is now the recorded baseline.
   - **Scope:** `"use client"` directive preservation in `@vii-labs/form/react`; `useFormAction` bridge; React 18 & 19 packed consumer + browser verification.
   - **Design record:** [docs/designs/form-p3c/DESIGN.md](../form-p3c/DESIGN.md)
   - **Accepted RFC:** [RFC 0026](../../../rfcs/0026-react-form-actions.md)
   - **Accepted ADR:** [ADR 0005](../../../adr/0005-react-19-form-actions-delegate-to-submit.md) (ADR P3-2)
   - **Stop Condition:** Implementation evidence lives in the implementation PR. After implementation: React 18 & 19 packed consumers pass, `"use client"` verified in `dist/`, 41/41 HARD gates pass. Publication remains unauthorized.
4. **P3d — Phase 3 Graduation & Release Readiness Review** _(Merged as PR #217 on 2026-12-27; graduation GO, publication NO-GO)_
   - **Dependencies:** P3b, P3c.
   - **Scope:** API surface audit (`api-surface.json`), docs sync, full cross-browser + packed consumer + performance audit.

---

## 10. Architecture Review Checklist

- [x] Repository truth restored (`e790a4f` P2h merge confirmed, `api-surface.json` 35/93, `performance-budgets.json` 41/41).
- [x] Mandatory task triage and Architecture Preflight recorded.
- [x] Current implementation audited and separated into implemented, partial/gap, deferred, consumer gaps, and rejected ideas.
- [x] All required Phase 3 candidates evaluated with benefits, risks, architectural impact, alternatives, priority, and explicit Accept/Defer/Reject decision.
- [x] Small-core strategy and DDD bounded contexts / dependency direction preserved.
- [x] Zero production code, package versions, Changesets, dependencies, or public APIs modified.
- [x] Explicit owner approval obtained before starting P3b (2026-12-24).

---

## 11. Unresolved Decisions (Require Owner Input Before P3b)

P3a listed these questions. Section 12 records P3b recommended answers. None of those recommendations are accepted until the owner approves this design, RFC 0025, and ADR 0004.

1. **Core `DiagnosticsChannel` RFC/ADR & Shape:** Should `@vii-labs/core` expose `diagnostics.channel({ package, namespace })` directly on `Diagnostics` or via a separate `createDiagnosticsChannel(diagnostics, options)` helper, and what Core RFC/ADR will authorize the `DiagnosticEvent.package` attribution change?
2. **P3b Validation Event Granularity:** Should `form.validation.*` events be emitted per validation wave (root/field trigger) only, or also per individual rule execution in `development` mode? (Recommendation: wave-level only to avoid noisy traces on 1,000-field forms).
3. **P3c React 18/19 Compatibility Review:** Completed as an accepted design in [docs/designs/form-p3c/DESIGN.md](../form-p3c/DESIGN.md). On 2026-12-25 the owner accepted RFC 0026, ADR P3-2, and the §12 recommendations. Acceptance is not implementation evidence.
4. **Publication Timing:** Should Stage B publication of `@vii-labs/form` (`0.2.0` or `0.2.0-preview.0`) happen from the current P2h Preview baseline _before_ P3b begins, or after Phase 3 completes?

---

## 12. P3b Architecture Gate — Diagnostics & Trace Integration

This section is the P3b design record. It updates this P3a document instead of creating a second design tree. On 2026-12-24 the owner approved this design, RFC 0025, and ADR 0004 for P3b implementation.

### 12.1 Task Triage

```text
Triage 8/10 (radius 2 · ambiguity 2 · risk 2 · verify 1 · unknowns 1)
Harness: Cursor Cloud Agent · Model: Grok 4.7 · Effort: high (frontier role)
Delegation: none · Grilling: yes · Skills: aif-task-router, grill-with-docs, grilling, aif-security-review, aif-privacy-review, aif-docs-sync, aif-verification-gate
Context/load code: AGENTS.md, ROADMAP.md, PROJECT_STATE.md, DUTY_WATCH.md, packages/core/src/diagnostics.ts, packages/core/src/index.ts, packages/form/src/submission/state-machine.ts, packages/cli-core/src/trace-inspection.ts, docs/designs/form-phase3/DESIGN.md, rfcs/0004-diagnostics-protocol.md, rfcs/0023-security-diagnostics-event-contract.md
Approval: explicit owner approval of DESIGN.md, RFC 0025, and ADR 0004 before P3b implementation
Budget: documentation-only PR · Stop when: Draft PR is ready for independent review; no P3b implementation
```

Smallest change that would lower the score: owner confirmation of the factory shape, allowlist, and wave-level events would reduce ambiguity from 2 to 1.

### 12.2 Architecture Preflight

```text
Architecture Preflight

Task: Form P3b Diagnostics & Trace Integration architecture gate
Bounded context / owner: Diagnostics (@vii-labs/core) owns the envelope and producer channel; Form (@vii-labs/form) owns form.* schemas and emission
Canonical architecture sources:
- docs/architecture/DIAGNOSTICS_PROTOCOL.md
- docs/architecture/DOMAIN_DRIVEN_ARCHITECTURE.md
- docs/architecture/FORM_ARCHITECTURE.md
- docs/security/SECURITY_ARCHITECTURE.md
- docs/security/THREAT_MODEL.md
Relevant RFC / ADR: RFC 0004 Draft; RFC 0023 Accepted; RFC 0025 Draft; ADR 0004 Proposed
Ubiquitous language: Diagnostics, DiagnosticsChannel, DiagnosticEvent, DiagnosticTrace, vii.trace 0.1, inspectTrace, causeId, traceId, SubmissionStatus, validation wave
Dependency direction: Form -> public Core diagnostics contracts; Core does not import Form; CLI inspectTrace consumes exported traces
Public API impact: Proposed additive experimental Core API; DiagnosticEvent.package widens; no Form public API change required
Security / trust boundary: declared producer label (not authentication), reserved event types, exact payload schemas, getter/Proxy isolation, sink isolation, value-free Form traces
Lifecycle concerns: channel bind at form creation; emit is synchronous and observational; off/omitted diagnostics allocate no channel work
File-size budget: diagnostics.ts is already 272 lines; P3b implementation must extract channel validation rather than grow that file
Function-size budget: <=40 preferred; >80 requires approved exception
Required verification: docs checks now; future P3b implementation uses the matrix in §12.12
Unresolved architecture decisions: listed in §12.14
```

### 12.3 Current-state evidence (main `0245225`)

Observed on current `main` after PR #210:

- `DiagnosticEvent.package` is the literal `"@vii-labs/core"` (`packages/core/src/diagnostics.ts`).
- Public `Diagnostics` does not expose `record()`. `packages/core/src/index.ts` exports `createDiagnostics` and collector types only.
- `SubmissionCoordinator` duck-types `"record" in diag` and emits six `form.submission.*` events. Failed events currently put `Error.name` or `typeof` into `reason`, which is an unbounded string.
- `duplicatePolicy: "drop"` and mid-action superseded/disposed cancellation return without a diagnostic event.
- `inspectTrace()` validates `vii.trace` `0.1`, counts any non-empty `event.type`, and interprets only Scope/resource payloads. It does not read `package`.
- At that Phase 3 audit, `@vii-labs/form` remained Preview, private, version `0.1.0-experimental.1`, unpublished. Current publication status is in `docs/release/FORM_PUBLICATION_READINESS.md`.

P3a text that described only `started`/`cancelled` is superseded by this audit: six submission event types are already emitted.

### 12.4 Grilling record (owner-approved 2026-12-24)

The owner confirmed the recommended answers below on 2026-12-24.

| ID  | Question                         | Recommended answer                                                             |
| --- | -------------------------------- | ------------------------------------------------------------------------------ |
| Q1  | Factory shape?                   | Standalone `createDiagnosticsChannel()`                                        |
| Q2  | May Core learn Form event names? | No. Core validates structure; Form owns schemas                                |
| Q3  | Package/namespace contract?      | Finite label allowlist; P3b only `@vii-labs/form` + `form`; not authentication |
| Q8  | Public `causeId` in P3b?         | Defer; no id-history retention                                                 |
| Q9  | Factory failure?                 | Disable diagnostics; Form continues                                            |
| Q4  | Validation event granularity?    | Wave-level only                                                                |
| Q5  | Keep `vii.trace` `0.1`?          | Yes, if P3b `inspectTrace()` proof passes                                      |
| Q6  | React 19 Actions in P3b?         | No. Remain P3c                                                                 |
| Q7  | Publish Form in P3b?             | No. Separate gate after P3d                                                    |

### 12.5 Alternatives

| Alternative                    | Why not recommended                             |
| ------------------------------ | ----------------------------------------------- |
| Public unrestricted `record()` | Spoofs Core/security events; unbounded payloads |
| `diagnostics.channel()`        | Workable, but widens every collector consumer   |
| `recordFormEvent()` on Core    | Couples Core to Form                            |
| Form-local emitter             | Splits traces from Scope/State/Batch            |
| Keep duck-typing               | Encapsulation break and misattribution          |
| `package: string`              | Package spoofing                                |
| Immediate `vii.trace` `0.2`    | No current consumer requires a version bump     |

### 12.6 Component view (P3b, implemented in PR #212)

Existing P3a diagrams in §5 remain the Phase 3 overview. The P3b slice is:

```mermaid
flowchart TB
  subgraph Form["Form bounded context — @vii-labs/form"]
    Coord["SubmissionCoordinator"]
    Tree["Form tree / validation waves / FieldArray"]
    Emitter["FormDiagnosticsEmitter<br/>owns form.* schemas"]
    Coord --> Emitter
    Tree --> Emitter
  end

  subgraph Diag["Diagnostics bounded context — @vii-labs/core"]
    Factory["createDiagnosticsChannel()<br/>IMPLEMENTED"]
    Channel["DiagnosticsChannel<br/>allowlisted package + namespace"]
    Collector["createDiagnostics collector<br/>vii.trace 0.1"]
    Internal["internal record()<br/>package @vii-labs/core"]
    Factory --> Channel
    Channel --> Collector
    Internal --> Collector
  end

  subgraph Inspect["CLI inspection"]
    Trace["inspectTrace()"]
  end

  Emitter -->|"emit(eventName, schema-valid payload)"| Channel
  Collector -->|"exportTrace()"| Trace
```

### 12.7 Sequence: submission with channel

```mermaid
sequenceDiagram
  autonumber
  participant Form as FormInstance
  participant Coord as SubmissionCoordinator
  participant Emitter as FormDiagnosticsEmitter
  participant Channel as DiagnosticsChannel
  participant Collector as Core collector

  Form->>Channel: createDiagnosticsChannel(...) or disable diagnostics on failure
  Form->>Coord: submit()
  Coord->>Emitter: submission.started { revision }
  Emitter->>Channel: emit("submission.started", payload)
  Channel->>Collector: attributed DiagnosticEvent package=@vii-labs/form
  Coord->>Coord: validateTree("submit")
  alt diagnostics off, omitted, or unsupported Core
    Emitter-->>Coord: no-op; submission continues
  else invalid payload, getter, or Proxy
    Channel-->>Emitter: reject event; do not increment droppedEvents; submission continues
  else valid
    Channel->>Collector: buffer + sink; sink errors isolated
  end
```

### 12.8 DDD, dependency direction, lifecycle

- **Diagnostics** owns envelope, modes, buffer, redaction, producer labels, reserved types, and structural schema checks.
- **Form** owns `form.*` names, exact domain schemas, finite payload tokens, and when events fire.
- **CLI** owns read-only `inspectTrace()`.
- Dependency remains Adapters → Form public API → Core public API. Core never imports Form.
- Channel lifetime follows the form: create when `diagnostics` is provided; emit during existing lifecycle; no extra disposal beyond form dispose.
- Diagnostics never change submission status, validation results, or adapter behavior.

### 12.9 Security and privacy threat model

Diagnostics execute in one JavaScript runtime. A package allowlist labels a channel; it does not authenticate the caller.

| Threat                                   | Control                                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Event/package spoofing                   | Declared label cannot be `@vii-labs/core`; reserved types blocked. Same-runtime hostile code can still create a labeled channel |
| Core/security event forgery              | Channel cannot emit `security.event`; that type remains `recordSecurity()` only                                                 |
| Unsupported or hostile collector objects | Form catches factory failure and disables diagnostics; business behavior unchanged                                              |
| Payload / event-name leakage             | Exact schemas, allowed keys, finite enums, numeric ranges. Regex and length limits are not privacy controls                     |
| Getters / Proxy / inspection throws      | Own data descriptors only; exceptions reject the event and never enter Form                                                     |
| Prototype pollution                      | Reject inherited keys and `__proto__` / `constructor` / `prototype`; copy accepted values                                       |
| Malformed payloads / resource exhaustion | Exact key sets, numeric caps, existing ring buffer                                                                              |
| Diagnostic sink errors                   | Existing isolation; emit never throws into Form                                                                                 |
| `causeId` leakage                        | Public `causeId` linking deferred; P3b channel events omit `causeId`                                                            |

Current Form `reason: err.name` is an observed privacy gap. P3b implementation must replace it with finite tokens.

### 12.10 API contract, compatibility, performance

See RFC 0025 for the normative contract. Compatibility intent:

- Additive experimental Core exports.
- `DiagnosticEvent.package` becomes `"@vii-labs/core" \| "@vii-labs/form"`.
- Published Core `0.1.0-experimental.2` does not export `createDiagnosticsChannel`. Form currently peers `>=0.1.0-experimental.2`. This docs PR changes no versions. Future Form publication requires a Core release that exports the factory and a later peer-range bump.
- If the factory is absent, Form detects that through a namespace import, disables diagnostics, and continues. A static named import plus `try/catch` is not sufficient.
- Future P3b implementation must pack Form against real `@vii-labs/core@0.1.0-experimental.2`, not only a mock.
- `inspectTrace()` remains a `0.1` consumer if P3b tests prove mixed traces inspect cleanly.
- Form `diagnostics?: Diagnostics` option remains.
- All 41 Form HARD gates stay unchanged.
- Implementation must extract channel logic; `diagnostics.ts` is already over the 250-line preference.
- `causeId` public linking remains deferred.

### 12.11 SWOT, RAID, RACI, effort

**SWOT (P3b design):** Strength — existing collector, privacy sentinel, `inspectTrace()`. Weakness — duck-typing, misattribution, unbounded `reason`. Opportunity — Roadmap Phase 3 explainability. Threat — Core API expansion and trace noise.

**RAID:** Risk — Core public API before RFC 0004 acceptance. Assumption — owner will confirm recommendations in §12.4. Issue — PROJECT_STATE still said Phase 3 had not started after P3a merge. Dependency — owner approval before implementation.

**RACI:** Responsible — documentation author of this PR. Accountable — project owner. Consulted — Core/Form/CLI maintainers. Informed — adapter consumers. Agents cannot approve, merge, or publish.

**Effort (implementation, not this docs PR):** human review of RFC/ADR; one Core module + Form emitter; Core/Form/CLI tests; packed consumers; 41 gates. Calendar duration is not estimated here. This PR is documentation only.

### 12.12 P3b implementation acceptance criteria

These criteria were recorded before implementation. Implementation evidence is in PR #212.

The next implementation PR, after explicit owner approval, must:

1. Remove private duck-typing of `DiagnosticsRuntime.record()`.
2. Attribute Form events as `package: "@vii-labs/form"`.
3. Preserve the existing submission lifecycle and Model A statuses.
4. Prevent leakage of raw/domain values, issue messages, and unbounded `Error.name`.
5. No-op correctly when diagnostics are omitted or `mode === "off"`.
6. Keep `inspectTrace()` compatible with mixed `vii.trace` `0.1` traces.
7. Keep all 41 Form performance gates and unchanged thresholds.
8. Keep packed consumer and Chromium/Firefox/WebKit compatibility.
9. Avoid regressions in Core, React, Angular, Vue, and Vanilla.
10. Keep diagnostics observational: sink, clock, schema, getter, Proxy, and factory failures must not change Form behavior.
11. Cover privacy sentinel, getters, Proxy, malformed payloads, and inspection exceptions.
12. Distinguish duplicate `drop` from active cancellation; prevent double terminal events.
13. Keep rejected events out of `droppedEvents`.
14. Tolerate Core builds that lack `createDiagnosticsChannel` through namespace-import capability detection.
15. Snapshot and bound the schema map at channel creation; later caller mutation must not change validation.
16. Pass a packed-consumer test that installs packed Form with real published Core `0.1.0-experimental.2`.

### 12.13 Verification matrix for this docs PR

| Criterion                          | Evidence                                      |
| ---------------------------------- | --------------------------------------------- |
| No production code change          | Diff contains docs/RFC/ADR/state/handoff only |
| RFC/ADR remain unaccepted          | Status Draft / Proposed                       |
| Design updates existing P3a record | This file §12                                 |
| Stop before implementation         | No `packages/*/src` edits                     |

### 12.14 Owner decisions (2026-12-24)

1. Standalone `createDiagnosticsChannel()` is accepted.
2. The P3b allowlist contains only `@vii-labs/form` as a label, not authentication.
3. Validation events are wave-level only.
4. Public `causeId` linking stays deferred.
5. Rejected events do not increment `droppedEvents`.
6. Form publication stays after P3d and after a Core release that exports the factory.
7. `vii.trace` `0.1` is retained if P3b compatibility evidence confirms it.
