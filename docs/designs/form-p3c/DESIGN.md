# Vii Form P3c — React 19 Form Actions & RSC Boundary Hygiene

- **Status:** Accepted on 2026-12-25. Owner architecture approval recorded. Implementation merged as PR #215 on 2026-12-27. P3d graduation review merged as PR #217. Acceptance is not implementation evidence. Form remains Preview. Publication evidence is in `docs/release/FORM_PUBLICATION_READINESS.md`.
- **Owner:** Kas Labs / Vii Maintainers
- **Date:** 2026-12-25
- **Slice:** P3c (System Design accepted; implementation merged as PR #215)
- **Target package:** `@vii-labs/form/react` (`packages/form/src/adapters/react/`)
- **Parent design:** [Form Phase 3 DESIGN.md](../form-phase3/DESIGN.md) candidate C2 and ADR P3-2
- **Accepted RFC:** [RFC 0026](../../../rfcs/0026-react-form-actions.md)
- **Accepted ADR:** [ADR 0005](../../../adr/0005-react-19-form-actions-delegate-to-submit.md) (ADR P3-2)
- **Authoritative baselines:**
  - [FORM_ARCHITECTURE.md](../../architecture/FORM_ARCHITECTURE.md)
  - [FORM_PHASE2_ARCHITECTURE.md](../../architecture/FORM_PHASE2_ARCHITECTURE.md) §15.2 and ADR P2-4
  - [SYSTEM_DESIGN_GUIDELINES.md](../../architecture/SYSTEM_DESIGN_GUIDELINES.md)
  - [ARCHITECTURE_PREFLIGHT.md](../../governance/ARCHITECTURE_PREFLIGHT.md)
  - [API_STABILITY.md](../../governance/API_STABILITY.md)
  - [CODE_QUALITY_STANDARDS.md](../../governance/CODE_QUALITY_STANDARDS.md) React and TypeScript rules
  - [CONTRIBUTING.md](../../../CONTRIBUTING.md) RFC requirement for new public APIs
  - React 19 references: [`<form>`](https://react.dev/reference/react-dom/components/form), [`useActionState`](https://react.dev/reference/react/useActionState), [`useFormStatus`](https://react.dev/reference/react-dom/hooks/useFormStatus), [Server Functions](https://react.dev/reference/rsc/server-functions)
  - Repository-pinned types: `@types/react@19.2.17`, `@types/react-dom@19.2.3`

> [!IMPORTANT]
> **Approval gate:** On 2026-12-25 the owner accepted RFC 0026, ADR 0005 (ADR P3-2), this System Design, and the recommendations in §12, and authorized P3c implementation. P3c merged as PR #215. P3d merged as PR #217. Acceptance is not implementation evidence. This decision does not authorize publication, version changes, or peer-range changes.

Editable diagram and proof sources in this directory:

| File                                                                               | Purpose                                                |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [`context.mmd`](./context.mmd)                                                     | C4-style component view and RSC client boundary        |
| [`sequence.mmd`](./sequence.mmd)                                                   | React 19 action submission, Model A, and failure paths |
| [`pending-state.mmd`](./pending-state.mmd)                                         | Canonical Vii pending versus React transition pending  |
| [`react19-form-action-contract.proof.ts`](./react19-form-action-contract.proof.ts) | Strict TypeScript proof against pinned React 19 types  |
| [`tsconfig.proof.json`](./tsconfig.proof.json)                                     | Proof typecheck config                                 |

Mermaid in this file is the review copy of those sources.

---

## 1. Task triage and architecture preflight

### 1.1 Canonical task triage

```text
Triage 7/10 (radius 2 · ambiguity 1 · risk 2 · verify 2 · unknowns 0)
Harness: Cursor Cloud Agent · Model: unknown (role: frontier) · Effort: high
Delegation: none · Grilling: no (review already named the required correction) · Skills: aif-task-router
Context/load code: PR #213 head 08643e1, main 128cf52, docs/designs/form-p3c/DESIGN.md, rfcs/0026-react-form-actions.md, Chromium ref-identity reproduction against React 19.2.8 and current Form source
Approval: independent re-review, RFC 0026 acceptance, and explicit owner architecture approval required before P3c implementation
Budget: documentation-only update on docs/form-p3c-react-form-actions · Stop when: merge, reproduction, design, RFC, proof, durable state, and PR #213 are ready for re-review
```

Smallest change that would lower the score: none remaining in this review cycle; the reproduced ref-identity finding requires the recorded callback-ref correction.

Re-triage after the fourth independent review CHANGES REQUESTED. The `{ action, formRef }` result, native reset listener, and `onSubmitException` policy stay. Implementation remains blocked.

### 1.2 Architecture preflight

```text
Architecture Preflight

Task: Form P3c React 19 Form Actions and RSC boundary hygiene (design only)
Bounded context / owner: Framework Adapters, specifically @vii-labs/form/react. Form Core owns Model A submission. Diagnostics and @vii-labs/core are out of scope.
Canonical architecture sources:
- docs/architecture/FORM_ARCHITECTURE.md §10 and §13.1
- docs/architecture/FORM_PHASE2_ARCHITECTURE.md ADR P2-1, ADR P2-4, G24, §15.2
- docs/designs/form-phase3/DESIGN.md C2, ADR P3-2, §5.4 P3c sketch
- docs/governance/CODE_QUALITY_STANDARDS.md React and TypeScript
Relevant RFC / ADR: ADR P2-1 (one canonical state tree); ADR P2-4 ("use client" at React adapter); ADR 0005 / ADR P3-2 (Accepted); RFC 0026 (Accepted).
Ubiquitous language: FormInstance, SubmissionStatus, Model A, SubmitAction, FormSubmitResult, FormData, useFormAction, form.submitting, useFormStatus.pending, useActionState isPending, "use client"
Dependency direction: React adapter -> public Form API -> @vii-labs/core. React adapter must not import Vanilla, Angular, Vue, Core internals, or react-dom.
Public API impact: Proposed additive Preview export on existing ./react subpath. No Form Core or package-version change in this docs PR.
Security / trust boundary: FormData is untrusted browser input and is not adopted as canonical state. Client validation is not authorization. Server Functions, CSRF, and hidden-field authorization remain application-owned. Issue messages stay React-escaped text. FormInstance must not cross the RSC serialization boundary.
Lifecycle concerns: form.submit AbortSignal, duplicatePolicy, cancelSubmit, React 19 post-action form reset, unexpected rejection containment, unmount without disposing the canonical form, StrictMode, SSR getServerSnapshot, request-isolated FormInstance ownership
File-size budget: <=250 preferred; current React adapter files are all under 250 lines. Future use-form-action.ts must stay within that budget.
Function-size budget: <=40 preferred; >80 requires approved exception
Required verification: this docs PR uses git diff --check and repository CI. Future implementation uses §10.
Unresolved architecture decisions: listed in §12
```

---

## 2. Repository truth restored

Verified on 2026-12-25 against `main` at `128cf527bde3c08aa1fe9b01d422738ad6e2936c`, merged into this branch from PR #213 head `52fd2cb`:

- P3b implementation merged as [PR #212](https://github.com/kas-labs/vii/pull/212) at 2026-12-25 13:17 CET. Merge commit `28f4ced`.
- `main` push CI for P3b merge `28f4ced` succeeded: Validate [51783783034](https://github.com/kas-labs/vii/actions/runs/51783783034) and CodeQL [51783783135](https://github.com/kas-labs/vii/actions/runs/51783783135).
- `main` push CI for `128cf52` (PR #214) succeeded: Validate [51845174783](https://github.com/kas-labs/vii/actions/runs/51845174783) and CodeQL [51845174641](https://github.com/kas-labs/vii/actions/runs/51845174641).
- `@vii-labs/core` now exports experimental `createDiagnosticsChannel()`. Form detects a missing factory through a namespace import.
- At P3c, `@vii-labs/form` remained Preview, private, version `0.1.0-experimental.1`, unpublished. Current publication status is in `docs/release/FORM_PUBLICATION_READINESS.md`. Peer `react` remains `>=18.0.0`.
- Current React public surface (`packages/form/api-surface.json`): 7 runtime exports and 12 public types. `"use client"` is absent from `packages/form/src/adapters/react/index.ts`.
- Current React adapter uses `useSyncExternalStore` and imports only from `react`. It does not import `react-dom`, `useActionState`, or `useFormStatus`.
- React submission today is `onSubmit` + `preventDefault` + `useForm(form).submit(action)` as documented in `packages/form/README.md`.
- HARD React adapter budget remains 7,000 B minified / 2,000 B gzip / 1,800 B brotli. All 41 HARD gates remain unchanged.
- Packed consumers already cover React 18.3.1 and React 19.2.8 and currently assert the P1h/P2e export list.
- `packages/form/tsconfig.build.json` sets `removeComments: true`. A throwaway `tsc --removeComments` probe on 2026-12-25 preserved a `"use client"` directive prologue in emitted JavaScript. Implementation must still prove this on the real `dist/adapters/react/index.js`.

P3c is not implemented. This PR does not change production code, package versions, Changesets, or public APIs.

---

## 3. Problem, users, requirements, scope

### 3.1 Problem

React 19 makes `<form action={fn}>`, `useActionState`, and `useFormStatus` the preferred submission APIs. `@vii-labs/form` already supports React 18 and 19, but React consumers must keep a manual `onSubmit` path. Next.js App Router consumers also need a `"use client"` marker on the React adapter so Server Components do not import hooks.

The compatibility risk is dual sources of truth: React Action state, `FormData`, and transition `isPending` can diverge from Model A `submissionStatus` / `form.submitting`.

### 3.2 Users

- React 19 applications that want native form actions while keeping Vii Form as the client state and validation engine.
- React 18.3 applications that must keep the current `onSubmit` path.
- Next.js / RSC applications that import `@vii-labs/form/react` from Client Components.

### 3.3 Functional requirements

1. A React 19 consumer can pass a Vii-backed function to `<form action={...}>`.
2. That function delegates to `FormInstance.submit()` and returns `Promise<void>`. `FormSubmitResult` remains on `form.submit()` and `useForm().submit()`.
3. Canonical field values, validation, Model A status, server-issue routing, cancellation, and duplicate-submit policy remain Form Core behavior.
4. React 18 consumers keep a working submission path and a packed-consumer import of `@vii-labs/form/react`.
5. `"use client"` survives the package build on the React adapter entry.

### 3.4 Non-functional requirements

- Preserve all existing HARD performance, bundle, memory, and isolation budgets.
- Keep SSR `getServerSnapshot` behavior and request isolation.
- Keep WCAG 2.2 AA continuity; P3c adds no new visual component.
- Keep client validation as UX only, never as authorization.

### 3.5 Scope

In scope for the future implementation slice, after approval:

- `"use client"` on the React adapter entry.
- One additive `useFormAction` hook on `@vii-labs/form/react`.
- React 18 fallback documentation and packed-consumer proof.
- Unit, SSR, browser, packed-consumer, and HARD-gate evidence listed in §10.

### 3.6 Non-goals

- Form Core, Vanilla, Angular, Vue, Core, or diagnostics changes.
- Wrapping or re-exporting `useActionState`, `useFormStatus`, or `useOptimistic`.
- Ingesting `FormData` into the canonical tree.
- Server Functions, Next.js plugins, CSRF tokens, or no-JavaScript progressive enhancement owned by Vii.
- A `<Form>` component, focus-on-invalid for React, `select[multiple]`, or `aria-errormessage`.
- React peer bump to `>=19`.
- Package publication, version bump, or P3d.

---

## 4. Current-state evidence

| Fact                     | Evidence                                                                                                          |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Model A statuses         | `idle \| validating \| submitting \| succeeded \| failed \| cancelled` in `packages/form/src/submission/types.ts` |
| `form.submitting`        | Computed true while status is `validating` or `submitting` (`state-machine.ts`)                                   |
| Validation block         | `submit()` returns `{ status: "invalid" }` and sets status back to `idle`; it does not throw                      |
| Server rejection         | `submit()` returns `{ status: "server-invalid" }` and sets status `failed`; it does not throw                     |
| Unexpected action error  | Status `failed`, then rethrow to the caller                                                                       |
| Duplicate default        | `duplicatePolicy` defaults to `supersede`                                                                         |
| React `useForm().submit` | Direct alias of `form.submit`                                                                                     |
| React field `isPending`  | `ControllerFieldState.isPending` means field async validation pending, not form submission                        |
| Vanilla submit           | `preventDefault`, then `form.submit`; unexpected throws go to `onSubmitException`                                 |
| SSR                      | Existing React adapter test renders snapshots with `renderToStaticMarkup`                                         |
| RSC marker               | ADR P2-4 / G24 accepted `"use client"` as packaging hygiene; still unimplemented                                  |

React 19 primary-source facts used by this review:

- A function `action` receives `FormData` of named inputs, runs in a Transition, exposes pending state through `useFormStatus`, sends throws to the nearest Error Boundary, and resets uncontrolled fields when the function completes without throwing.
- `useActionState(reducer, initialState, permalink?)` stores the last Action return value and `isPending`. Its reducer signature is `(previousState, payload)`, which is not the `<form action>` signature `(formData)`.
- `useFormStatus` must run in a child of `<form>` and is imported from `react-dom`.
- No-JavaScript progressive enhancement requires a Server Function or URL action. A Client Component function action runs only after JavaScript loads.
- React 18 `<form action>` accepts a URL string. Function actions and the two hooks are React 19 APIs.

---

## 5. React 18/19 compatibility review

### 5.1 `useActionState`, `useFormStatus`, and native form actions

| API                  | React 18                         | React 19                                                                                      | Vii recommendation                                                        |
| -------------------- | -------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `<form action={fn}>` | Unsupported as a function action | Supported; calls `fn(formData)` in a Transition; pinned types require `void \| Promise<void>` | P3c returns `(formData: FormData) => Promise<void>`                       |
| `useActionState`     | Absent                           | Stores last Action result and `isPending`                                                     | Do not wrap. Consumers may compose it themselves if they adapt signatures |
| `useFormStatus`      | Absent                           | Reads parent form Transition pending / `FormData`                                             | Do not wrap or re-export. Consumers import it from `react-dom`            |
| Native URL `action`  | Supported                        | Supported                                                                                     | Application-owned; outside Vii Form                                       |

`useActionState` is the wrong owner for Vii submission because:

1. Importing it from the shared `./react` entry breaks React 18 unless the package splits or bumps the peer.
2. It stores Action result state beside Model A `submissionStatus`.
3. Its sequential reducer queue is a second duplicate-submit policy beside `supersede` / `drop` / `reject`.
4. React 19 `useActionState` examples treat a returned validation error as Action success and then rely on `defaultValue` repair after uncontrolled reset. Vii already keeps values in the canonical tree.

`useFormStatus` is useful for nested submit buttons, but it is React 19 + `react-dom` only, and its `pending` flag is Transition pending. Canonical pending remains `form.submitting`.

### 5.2 React 18 fallback and progressive enhancement

React 18 fallback is the current documented path:

```tsx
<form
  onSubmit={(event) => {
    event.preventDefault();
    void form.submit(action);
  }}
>
```

`useFormAction` may still return a callable on React 18 so application code can invoke it directly. React 18 consumers must not assign that function to `<form action>`, because React 18 treats `action` as a URL.

Progressive enhancement is split:

- **With JavaScript, React 19:** function actions work after hydration. This is the P3c target.
- **Without JavaScript, or before hydration:** only a Server Function or URL `action` can submit. Vii Form is a client state engine and cannot run Model A without JavaScript. No-JS progressive enhancement stays an application / framework responsibility.
- A consumer may write a Client Component function that calls `form.submit()`, then calls their own Server Function with the domain snapshot. P3c does not hide that network boundary.

### 5.3 SSR, hydration, and RSC client boundaries

- `@vii-labs/form/react` is a Client Component module. Implementation adds `"use client"` as the first statement of `packages/form/src/adapters/react/index.ts` and proves it remains the first statement of `dist/adapters/react/index.js`.
- Root `@vii-labs/form` stays framework-agnostic and must not receive `"use client"`.
- `FormInstance` is not serializable. Server Components must not create a form and pass it to a Client Component. The application creates the form inside the Client Component, or in a client-only module, with request isolation owned by the application.
- Existing `useSyncExternalStore` `getServerSnapshot` remains the SSR path. Server and client must construct equivalent initial field values. P3c adds no hydration payload.
- `useFormAction` itself does not subscribe to the store. Pending UI continues to read `useForm(form).submitting` or `submissionStatus`.

### 5.4 FormData, submission lifecycle, cancellation, and error handling

`FormData` is ignored as a value source. Reasons:

- The React adapter already treats the canonical tree as the source of truth through controlled `useField` / `useController` bindings.
- `FormData` contains only named DOM controls and string/File entries. It cannot represent Vii parsed values, FieldArray identity, or raw/value separation.
- Adopting `FormData` would create a second write path and a prototype-pollution / unexpected-file trust boundary.

Lifecycle contract for the future hook:

1. React 19 calls the returned function with required `FormData`.
2. The hook ignores `FormData` and awaits `form.submit(action, submitOptions)`.
3. Model A runs validation, snapshot, action, server-issue routing, and cancellation exactly as today.
4. `form.submit()` still returns `FormSubmitResult`. The React 19 bridge discards that value and resolves `Promise<void>`, matching the native action contract.
5. Consumers that need `FormSubmitResult` call `form.submit()` or `useForm(form).submit()`.
6. Unexpected action errors and `duplicatePolicy: "reject"` throws follow the error policy in §5.6.
7. `cancelSubmit()`, `reset()`, `reinitialize()`, supersede, and dispose keep current Form Core semantics. The adapter does not cancel submission on unmount, matching current React adapter ownership: canonical nodes survive unmount.
8. After the Action resolves, React 19 resets the DOM form. P3c must keep controlled checkbox, radio, and select in sync with the Form tree, as specified in §5.4.1.

### 5.4.1 Chromium reproduction of React 19 reset and rejection

The Action, `onSubmit`, reset-strategy, throw, and duplicate cases ran before this design revision, against current Form source and React 19.2.8, in Chromium. The user `form.reset()` cases were recorded afterward on the same throwaway Vite fixture. The fixture bound controlled text, textarea, checkbox, radio, and select fields, then submitted through `<form action={bridge}>` where the bridge awaited `form.submit()`. The same cases ran on a Vite development server and a production preview build. Results matched in both builds.

Method:

1. Start from initial values: title `initial-title`, notes `initial-notes`, agree `false`, plan `basic`, color `red`.
2. For `succeeded`, `server-invalid`, `onSubmit`, reset-strategy, throw, and duplicate cases, change the controls to title `user-title`, notes `user-notes`, agree `true`, plan `pro`, color `blue`.
3. For `invalid`, leave title empty so the required rule fails, and change notes, agree, plan, and color to those same user values.
4. Submit, then read both DOM state and Form tree `rawValue`.
5. Separately, after changing the controls, call native `HTMLFormElement.reset()` and read the same state. That case is the user-initiated reset check.

Observed results, identical in development and production:

| Case                                                    | Text / textarea DOM                         | Checkbox / radio / select DOM | Form tree                           | Form UI                                |
| ------------------------------------------------------- | ------------------------------------------- | ----------------------------- | ----------------------------------- | -------------------------------------- |
| Action `succeeded`                                      | user values kept                            | reset to initial values       | user values kept                    | form remained mounted                  |
| Action `invalid`                                        | title stayed empty; notes kept `user-notes` | reset to initial values       | title empty; other user values kept | form remained mounted; status `idle`   |
| Action `server-invalid`                                 | user values kept                            | reset to initial values       | user values kept                    | form remained mounted; status `failed` |
| `onSubmit` + `preventDefault` success                   | user values kept                            | user values kept              | user values kept                    | form remained mounted                  |
| Native `reset` listener `preventDefault()` after Action | user values kept                            | user values kept              | user values kept                    | form remained mounted                  |
| React `onReset` `preventDefault()` after Action         | user values kept                            | reset to initial values       | user values kept                    | form remained mounted                  |
| Re-sync checkbox/radio/select after Action `reset`      | user values kept                            | restored to tree values       | user values kept                    | form remained mounted                  |
| User `form.reset()` with no listener                    | text and textarea kept                      | reset to initial values       | user values kept                    | form remained mounted                  |
| User `form.reset()` with native listener                | user values kept                            | user values kept              | user values kept                    | form remained mounted                  |
| User `form.reset()` with React `onReset`                | user values kept                            | user values kept              | user values kept                    | form remained mounted                  |
| Unexpected throw with Error Boundary                    | n/a                                         | n/a                           | tree kept `failed`                  | form replaced by boundary fallback     |
| Unexpected throw with no Error Boundary                 | n/a                                         | n/a                           | tree kept `failed`                  | React root unmounted; `#root` empty    |
| Second submit with `duplicatePolicy: "reject"`          | n/a                                         | n/a                           | first submit later `succeeded`      | React root unmounted; `#root` empty    |

The previous §5.4 claim that controlled fields keep tree values after an Action resolves is false for checkbox, radio, and select. The next Action submit would send tree values the user no longer sees. The same desynchronization happens after a user `form.reset()` when nothing cancels the reset event.

A native `reset` listener that calls `preventDefault()` kept the controls in sync after the Action reset. The React `onReset` prop did not prevent that Action reset. The same React `onReset` handler did cancel a later user `form.reset()`. Re-synchronizing after reset also restored the controls in this fixture, but it repairs a completed reset rather than preventing it.

### 5.4.1.1 Third-round lifecycle reproduction

The third review asked whether an effect keyed on `formRef` still attaches the listener when the form mounts after the hook or is replaced. Those cases were reproduced before this revision, on the same throwaway Vite fixture, React 19.2.8, current Form source, Chromium, development and production builds. Results matched in both builds.

The reset control used `id="reset-button"`. A control with `id="reset"` or `name="reset"` shadows `HTMLFormElement.reset`, and the Action reset then does not run. Future browser tests must not use that id or name.

Method:

1. Keep the same initial values and user values as §5.4.1.
2. Effect strategy: attach the native `reset` listener in an effect keyed on the stable `formRef` object.
3. Action strategy: attach that listener when the Action function runs.
4. Callback strategy: attach on callback-ref mount and detach on `null` or replacement. Do not return a cleanup function from the callback ref.
5. Late mount: render the hook first, then mount the form, then edit and submit.
6. Key change before edit: replace the form `key`, then edit and submit.
7. Key change after edit: edit, replace the form `key`, then submit without treating the remount defaults as a new edit.
8. Reset button: edit the controls, click the native reset button before any submit, then read DOM and tree.
9. Callback strategy also covered `succeeded`, `invalid`, `server-invalid`, contained throw, duplicate `reject`, `form.reset()`, and StrictMode late mount plus key replacement.

Observed results, identical in development and production:

| Case                                                    | Checkbox / radio / select DOM                                     | Form tree                            | Notes                                                                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Effect, form mounted before the effect                  | user values kept                                                  | user values kept                     | Listener attached on the first effect                                                                                 |
| Effect, late mount                                      | reset to initial values                                           | user values kept                     | Effect ran while `formRef.current` was `null` and did not run again                                                   |
| Effect, key replacement before edit                     | reset to initial values                                           | user values kept                     | Replacement did not change `formRef` identity                                                                         |
| Effect, key replacement after edit                      | select reset to `basic`; checkbox and radio stayed on user values | user values kept                     | Remount rewrote checkbox and radio `defaultChecked` to the current tree values; select `defaultSelected` stayed unset |
| Action attach, late mount                               | user values kept                                                  | user values kept                     | Listener attached during submit                                                                                       |
| Action attach, key replacement                          | user values kept                                                  | user values kept                     | Listener attached during submit                                                                                       |
| Action attach, reset button before first submit         | reset to initial values                                           | user values kept                     | Listener was not attached yet                                                                                         |
| Action attach, `form.reset()` before first submit       | reset to initial values                                           | user values kept                     | Same gap as the reset button                                                                                          |
| Callback ref, `succeeded`, `invalid`, `server-invalid`  | user values kept                                                  | matching tree values                 | `invalid` left title empty, as in §5.4.1                                                                              |
| Callback ref, contained throw                           | user values kept                                                  | user values kept; status `failed`    | Form stayed mounted; `Save failed` rendered                                                                           |
| Callback ref, duplicate `reject` with containment       | user values kept                                                  | user values kept; status `succeeded` | Form stayed mounted                                                                                                   |
| Callback ref, late mount                                | user values kept                                                  | user values kept                     | Listener attached when the form mounted                                                                               |
| Callback ref, key replacement before edit               | user values kept                                                  | user values kept                     | Listener moved to the replacement form                                                                                |
| Callback ref, key replacement after edit                | user values kept                                                  | user values kept                     | Select stayed `pro`                                                                                                   |
| Callback ref, reset button before submit                | user values kept                                                  | user values kept                     | Listener was already attached                                                                                         |
| Callback ref, `form.reset()`                            | user values kept                                                  | user values kept                     | Same as the reset button                                                                                              |
| Callback ref, StrictMode late mount and key replacement | user values kept                                                  | user values kept                     | Callback received the node, `null`, then the node                                                                     |

An effect keyed on `formRef` is not sufficient. Attaching only when the Action runs still misses a reset button or `form.reset()` before the first submit. A stable callback ref covered every case recorded in that round. The fourth round then found a gap when that callback's identity changes.

### 5.4.1.2 Fourth-round ref-identity reproduction

The fourth review asked what happens when the callback ref identity changes during an Action. Those cases were reproduced before this revision, on the same throwaway Vite fixture, React 19.2.8, current Form source, Chromium, development and production builds. Results matched in both builds, including under StrictMode.

Method:

1. Keep the same initial values and user values as §5.4.1.
2. Tied identity: recreate the callback ref whenever the inline Action function changes, matching the previous rule that tied `formRef` identity to `action`. On `null`, remove the listener.
3. Constant identity with removal: keep one callback ref for the component lifetime, and still remove the listener on `null`.
4. Shared listener: keep one callback ref for the component lifetime, add one module-level `preventDefault` listener, and do not remove that listener on `null`.
5. For each strategy, submit with an inline Action, an inline `options.formRef` callback, and the inline composition `ref={(node) => { formRef(node); ownRef.current = node; }}`.
6. In each submit, set React state either before `await form.submit()` or after it.
7. The shared-listener strategy also covered late mount, key replacement, a native reset button, and repeated listener registration. Chromium ran the same listener function three times through `addEventListener`; the reset handler ran once.

Observed results, identical in development and production:

| Case                                                                                                                | Checkbox / radio / select DOM | Form tree        |
| ------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------- |
| Tied identity, inline Action, state set before `await`                                                              | reset to initial values       | user values kept |
| Tied identity, inline `options.formRef`, state set before `await`                                                   | reset to initial values       | user values kept |
| Tied identity, inline composition, state set before `await`                                                         | reset to initial values       | user values kept |
| Tied identity, same three patterns, state set after `await`                                                         | user values kept              | user values kept |
| Constant identity with removal, inline Action, state set before `await`                                             | user values kept              | user values kept |
| Constant identity with removal, inline `options.formRef`, state set before `await`                                  | user values kept              | user values kept |
| Constant identity with removal, inline composition, state set before `await`                                        | reset to initial values       | user values kept |
| Shared listener, inline Action, inline `options.formRef`, and inline composition, state set before or after `await` | user values kept              | user values kept |
| Shared listener, late mount, key replacement, and reset button                                                      | user values kept              | user values kept |
| Repeated `addEventListener` of the same function                                                                    | handler ran once              | n/a              |

Setting state after `await` did not desynchronize in this fixture. Setting state before `await` did, whenever the callback identity changed or the composition callback caused a `null` call that removed the listener. A constant callback identity is not enough if `null` removes the listener. The shared module-level listener, left in place on `null`, passed every recorded case.

### 5.4.2 Chosen reset strategy

Chosen strategy: keep the native `reset` listener with `preventDefault()`, attach it from a callback ref whose identity is constant for the component lifetime, and use one module-level listener that stays on the element when the callback receives `null`.

Compared alternatives:

| Strategy                                                                          | Result in reproduction                                                                                                                                                                | Decision                                                                                                     |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Native `reset` listener + `preventDefault()`                                      | Checkbox, radio, and select stayed aligned with the Form tree when the listener was present                                                                                           | Keep the listener; change how it is attached                                                                 |
| Effect keyed on `formRef`                                                         | Missed late mount, and missed key replacement                                                                                                                                         | Reject                                                                                                       |
| Attach when the Action runs                                                       | Late mount and key replacement stayed in sync; a reset button or `form.reset()` before the first submit desynchronized the controls                                                   | Reject                                                                                                       |
| Callback ref whose identity follows `action`                                      | Late mount and key change stayed in sync; a state update before `await`, combined with an inline Action, inline `options.formRef`, or inline composition, desynchronized the controls | Reject                                                                                                       |
| Constant callback ref that removes the listener on `null`                         | Fixed inline Action and inline `options.formRef`; inline composition still desynchronized                                                                                             | Reject                                                                                                       |
| Constant callback ref and one module-level listener that stays attached on `null` | Passed the fourth-round cases, including inline composition, late mount, key change, StrictMode, and the reset button                                                                 | Accept                                                                                                       |
| React `onReset` + `preventDefault()`                                              | Action reset still reverted checkbox, radio, and select; a later user `form.reset()` was cancelled                                                                                    | Reject for the Action reset                                                                                  |
| Re-synchronize controls after `reset`                                             | Restored values after the reset completed                                                                                                                                             | Reject as the primary strategy; it is a repair, not prevention                                               |
| Keep `onSubmit` as the recommended path                                           | Unaffected by Action reset                                                                                                                                                            | Keep as the React 18 path and as a supported React 19 alternative; do not abandon the React 19 action bridge |

User-initiated reset effect:

- The native listener also cancels a user `form.reset()` and a native reset button. With the callback ref attached before submit, the reset button left checkbox, radio, and select on the user values and left the tree unchanged. With the listener attached only when the Action runs, that same reset button reverted those controls to their initial DOM values while the tree kept the user values.
- Controlled Vii forms should reset through `form.reset()` on the Form instance. That updates the tree, and React re-renders checkbox, radio, and select from tree values. Native DOM reset is unnecessary for those controlled bindings.
- Consumers that need a native reset of uncontrolled fields must not use this Action bridge, or must reset those uncontrolled fields themselves.
- A reset control must not use `id="reset"` or `name="reset"`, because that shadows `HTMLFormElement.reset`.

Public API needed to reach the form element:

- `useFormAction` returns `{ action, formRef }`. `action` remains `(formData: FormData) => Promise<void>`. `formRef` is a callback ref `(node: HTMLFormElement | null) => void`.
- `formRef` identity is constant for the lifetime of the component. It does not depend on `form`, `action`, `submitOptions`, `onSubmitException`, or `options.formRef`. Only `action` identity follows its inputs.
- The consumer writes `<form ref={formRef} action={action}>`.
- Optional `options.formRef` accepts the consumer's own `Ref<HTMLFormElement>`. The hook keeps the latest consumer ref in a ref updated from an effect, not during render. The constant callback reads that latest ref when React calls it. If `options.formRef` changes while the form stays mounted, an effect assigns the current node to the new consumer ref and clears the previous consumer ref.
- Inline composition stays supported: `ref={(node) => { formRef(node); ownRef.current = node; }}`.
- The callback adds one module-level listener that calls `preventDefault()` and captures no component state. `addEventListener` ignores a repeated registration of that same function.
- When the callback receives `null`, the hook does not remove that listener. React calls the old callback with `null` and a new callback with the node in the same commit when a ref identity changes. Removing the listener on `null` left the Action reset uncancelled in the fourth-round reproduction.
- The module-level listener does not retain the form or the component after unmount. It closes over no component value. The form element holds the registration. After unmount, an unreachable element and its listener can be collected. The hook does not keep the unmounted node.
- If a mounted form element stops using the bridge, and React calls the callback with `null`, the listener remains on that still-mounted element. Native reset stays cancelled on that element until the element is discarded. A consumer that needs native reset on that same element must not leave the bridge listener attached, or must reset through Form `form.reset()`.
- Cleanup does not use a React 19 ref cleanup return. The callback return type is `void`. That is valid on React 18 and React 19. No `react-dom` import is required.
- Listener attachment stays out of render. The callback runs in the commit phase. The latest consumer ref is updated in an effect. That matches the React purity rule that Hooks and render stay free of side effects.

### 5.5 React `isPending` versus canonical Vii submission status

| Signal                                     | Owner         | True when                                       | Use                                                        |
| ------------------------------------------ | ------------- | ----------------------------------------------- | ---------------------------------------------------------- |
| `form.submitting` / `useForm().submitting` | Form Core     | `validating` or `submitting`                    | Canonical disable/spinner for Vii forms on React 18 and 19 |
| `submissionStatus`                         | Form Core     | Full Model A state, including terminal statuses | Canonical outcome                                          |
| `useFormStatus().pending`                  | React 19      | Parent form Transition is running               | Optional nested-button convenience on React 19             |
| `useActionState` `isPending`               | React 19      | That hook's Action queue is running             | Only if the consumer chose `useActionState`                |
| `ControllerFieldState.isPending`           | React adapter | Field async validation pending                  | Field-level only; not form submission                      |

If the React 19 action awaits `form.submit()`, Transition pending and `form.submitting` overlap for the in-flight attempt. They are not aliases:

- React pending ends when the Action promise settles. Model A terminal status remains `succeeded`, `failed`, or `cancelled`.
- `form.submitting` is also true during submit-time validation. Field `pending` during change/blur validation is a different flag.
- React 18 has no Transition pending flag. `form.submitting` is the only portable pending signal.

P3c therefore adds no adapter `isPending` export.

### 5.6 Error policy for unexpected rejections and `duplicatePolicy: "reject"`

Observed behavior when the Action promise rejects:

- With an Error Boundary, React replaces the form with the boundary fallback. The form's own `Save failed` text never renders.
- With no Error Boundary, React unmounts the root.
- `duplicatePolicy: "reject"` throws `Submission is already in progress` from `form.submit()`. If the bridge rethrows, the same unmount or boundary replacement occurs.

Vanilla `bindForm` precedent: unexpected submit rejections are contained and optionally forwarded to `onSubmitException`. The form stays mounted.

| Policy                       | Behavior                                                       | Consequence                                                                       |
| ---------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Always rethrow               | Matches current React 19 Action default                        | Form UI disappears; `submissionStatus === "failed"` cannot render inside the form |
| Always contain               | Matches Vanilla containment                                    | Form stays mounted, but consumers lose Error Boundary integration                 |
| Optional `onSubmitException` | Contain and call the callback when provided; otherwise rethrow | Consumer chooses mounted failure UI or Error Boundary                             |

Recommended policy: optional `onSubmitException?: (error: unknown) => void`, matching Vanilla.

- If `onSubmitException` is provided, catch the rejection or `duplicatePolicy: "reject"` throw, mark or leave Model A `failed` as `form.submit()` already does, call the callback, and resolve the bridge as `void`. The form stays mounted, so `submissionStatus` can render.
- If `onSubmitException` is omitted, rethrow. React 19 then uses the nearest Error Boundary or unmounts the root.
- Callback exceptions are contained, matching Vanilla.
- The usage example that renders `Save failed` must pass `onSubmitException`. Without that callback, the example is false after an unexpected rejection.

---

## 6. Alternatives and recommendation

| Alternative                                              | Why not recommended                                                                                                               |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Keep documenting manual `onSubmit` only                  | Leaves the React 19 consumer gap that P3a accepted provisionally; `onSubmit` remains the React 18 path and a React 19 alternative |
| React `onReset` preventDefault                           | Reproduction showed the Action reset still desynchronized checkbox, radio, and select                                             |
| Effect keyed on `formRef`                                | Missed late mount and key replacement                                                                                             |
| Attach the listener when the Action runs                 | Missed a reset button or `form.reset()` before the first submit                                                                   |
| Always rethrow unexpected Action errors                  | Unmounts the form, so in-form failure UI never renders                                                                            |
| Internal `useActionState` wrapper                        | Dual state, React 19-only import, sequential queue versus Model A `duplicatePolicy`                                               |
| Re-export `useFormStatus`                                | Requires `react-dom` and React 19; `form.submitting` already covers portable pending                                              |
| `<Form>` component                                       | Larger API, DOM coupling, overlaps Vanilla `bindForm`                                                                             |
| Ingest `FormData` into `setRawValue`                     | Second source of truth; loses parsers, arrays, and files policy                                                                   |
| Separate `./react/actions` React 19 subpath              | Extra export surface without need if the hook imports only React 18-safe APIs                                                     |
| Bump peer to React 19                                    | Breaks the React 18.3.1 packed consumer and current peer `>=18.0.0`                                                               |
| Return `useFormAction` state `{ lastResult, isPending }` | Recreates `useActionState` beside Model A                                                                                         |

**Recommended smallest maintainable solution:**

1. Add `"use client"` to the React adapter entry.
2. Add one hook, `useFormAction`, that returns a stable `{ action, formRef }`. `action` is `(formData: FormData) => Promise<void>`.
3. Ignore `FormData`. Await `form.submit()`. Leave `FormSubmitResult` on `form.submit()` and `useForm().submit()`.
4. Keep `formRef` identity constant, add one module-level `reset` listener from that callback, leave the listener attached on `null`, and prevent React 19 Action reset with `preventDefault()`.
5. Contain unexpected rejections only when `onSubmitException` is provided.
6. Keep React 18 on `onSubmit` + `submit()`.
7. Keep `form.submitting` and `submissionStatus` canonical.
8. Leave `useActionState` / `useFormStatus` as optional consumer composition on React 19.
9. Change no Form Core, peer range, or HARD budget.

This preserves Model A as the single source of truth and isolates the change to the React adapter.

---

## 7. System design

This section is the design-time record. Implementation evidence is in PR #215.

### 7.1 Component view

```mermaid
flowchart TB
  subgraph RSC["RSC / SSR host — application owned"]
    SC["Server Component"]
    CC["Client Component boundary"]
    SC -->|"must not pass FormInstance"| CC
  end

  subgraph ReactAdapter["@vii-labs/form/react — Client Component module"]
    Marker["P3c: use client"]
    Hooks["EXISTING: useForm, useField, Controller"]
    ActionHook["P3c: useFormAction"]
    Marker --> Hooks
    Marker --> ActionHook
  end

  subgraph FormCore["@vii-labs/form Core"]
    Submit["EXISTING: FormInstance.submit"]
    ModelA["EXISTING: Model A SubmissionCoordinator"]
    Submit --> ModelA
  end

  CC -->|"imports"| ReactAdapter
  Hooks -->|"useSyncExternalStore"| Submit
  ActionHook -->|"awaits submit; returns Promise void"| Submit
```

Source: [`context.mmd`](./context.mmd). Proposed elements are the `"use client"` marker and `useFormAction`. Everything else exists on `main` after P3b.

### 7.2 Sequence

```mermaid
sequenceDiagram
  autonumber
  actor User
  participant FormEl as form action on React 19
  participant Hook as useFormAction
  participant Core as FormInstance.submit
  participant ModelA as Model A coordinator

  Hook->>FormEl: constant callback ref adds module-level reset listener
  User->>FormEl: Submit
  FormEl->>Hook: action(formData)
  Note over Hook: FormData is ignored
  Hook->>Core: form.submit(action, submitOptions)
  Core->>ModelA: validating then submitting
  alt validation blocked
    ModelA-->>Core: FormSubmitResult invalid
    Core-->>Hook: FormSubmitResult invalid
    Hook-->>FormEl: resolve void
  else server-invalid
    ModelA-->>Core: FormSubmitResult server-invalid
    Core-->>Hook: FormSubmitResult server-invalid
    Hook-->>FormEl: resolve void
  else cancelled
    ModelA-->>Core: FormSubmitResult cancelled
    Core-->>Hook: FormSubmitResult cancelled
    Hook-->>FormEl: resolve void
  else succeeded
    ModelA-->>Core: FormSubmitResult succeeded
    Core-->>Hook: FormSubmitResult succeeded
    Hook-->>FormEl: resolve void
  else unexpected throw and onSubmitException provided
    ModelA-->>Hook: status failed
    Hook-->>FormEl: contain rejection; resolve void
  else unexpected throw and no onSubmitException
    ModelA-->>Hook: rethrow after status failed
    Hook-->>FormEl: throw to Error Boundary or unmount root
  end
  FormEl->>FormEl: native reset listener preventDefault
  Note over Core: FormSubmitResult stays on form.submit(); the React 19 bridge returns Promise<void>
  Note over FormEl: checkbox, radio, and select remain aligned with the Form tree
```

Source: [`sequence.mmd`](./sequence.mmd).

### 7.3 Pending comparison

```mermaid
flowchart LR
  subgraph Canonical["Canonical Vii — React 18 and 19"]
    Submitting["form.submitting"]
    Status["submissionStatus"]
  end

  subgraph React19["Optional React 19 host signals"]
    FormStatus["useFormStatus.pending"]
    ActionPending["useActionState isPending"]
  end

  FieldPending["ControllerFieldState.isPending<br/>field validation only"]

  Submitting --- Status
  FormStatus -.->|"advisory overlap while Action awaits submit"| Submitting
  ActionPending -.->|"only if consumer wraps useActionState"| Submitting
```

Source: [`pending-state.mmd`](./pending-state.mmd).

### 7.4 DDD ownership

| Context                | Owns                                                                                 | Does not own                                  |
| ---------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------- |
| Form Core              | Tree values, validation, Model A, server issues, `AbortSignal`                       | React Transitions, `FormData`, RSC directives |
| React adapter          | Hook projection, `"use client"`, `useFormAction` delegation                          | Canonical submission policy                   |
| Application / RSC host | `FormInstance` creation, request isolation, Server Functions, CSRF, Error Boundaries | Vii Model A internals                         |

Dependency direction stays Adapters → public Form API → Core. The React adapter continues to import only public Form types and `react`.

### 7.5 Proposed API

```ts
export interface UseFormActionOptions<TFields extends FormFieldsRecord, TResult = void> {
  readonly form: FormInstance<TFields>;
  readonly formRef?: Ref<HTMLFormElement>;
  readonly action?: SubmitAction<FormValues<TFields>, TResult>;
  readonly submitOptions?: SubmitOptions;
  readonly onSubmitException?: (error: unknown) => void;
}

export type FormAction = (formData: FormData) => Promise<void>;

export type FormElementRef = (node: HTMLFormElement | null) => void;

export interface UseFormActionResult {
  readonly action: FormAction;
  readonly formRef: FormElementRef;
}

/**
 * Returns a stable Action function and a stable callback ref.
 * The consumer attaches `formRef` to the form element.
 * FormData is accepted for host compatibility and is not read.
 * Canonical values and FormSubmitResult remain on the FormInstance tree.
 */
export function useFormAction<TFields extends FormFieldsRecord, TResult = void>(
  options: UseFormActionOptions<TFields, TResult>,
): UseFormActionResult;
```

Contract rules:

- `action` matches the pinned React 19 contract `(formData: FormData) => void | Promise<void>`.
- `formRef` identity is constant for the component lifetime and does not depend on `form`, `action`, `submitOptions`, `onSubmitException`, or `options.formRef`.
- `action` identity stays stable while `form`, `action`, `submitOptions`, and `onSubmitException` stay referentially stable.
- The returned callback ref adds one module-level `reset` listener when React passes the form element, and leaves that listener in place when React passes `null`.
- The callback ref returns `void`. Cleanup does not depend on a React 19 ref cleanup function.
- The hook reads the latest `options.formRef` from a ref updated in an effect, so render stays pure.
- Unexpected rejections and `duplicatePolicy: "reject"` throws are contained only when `onSubmitException` is provided.
- Calling `action` is valid on React 18 and 19. Assigning `action` to `<form action>` is React 19 only.
- The hook does not call `useActionState`, `useFormStatus`, or `react-dom`.
- The hook does not store `lastResult` or `isPending`.
- `submitOptions` passes through unchanged, including `duplicatePolicy`.
- `FormSubmitResult` remains available from `form.submit()` and `useForm().submit()`.
- Existing `useForm().submit` remains supported.

### 7.5.1 TypeScript compatibility proof

Pinned declarations: `packages/form` development dependency `@types/react@19.2.17`.

```ts
action?:
  | string
  | undefined
  | ((formData: FormData) => void | Promise<void>)
```

Proof command:

```bash
pnpm exec tsc -p docs/designs/form-p3c/tsconfig.proof.json
```

The proof file uses those pinned types, `strict` mode, no casts, and no type augmentation. `@ts-expect-error` marks the rejected previous sketch. A successful typecheck means:

- `(formData: FormData) => Promise<void>` assigns to the native function action and to `<form action>`;
- `(formData?: FormData) => Promise<FormSubmitResult>` does not assign;
- requiring `FormData` does not make `Promise<FormSubmitResult>` assignable;
- the hook result object does not assign to `<form action>`;
- the returned callback ref assigns to the React `ref` prop without a cleanup return.

React 19 usage:

```tsx
const ownRef = useRef<HTMLFormElement>(null);
const { action: formAction, formRef } = useFormAction({
  form,
  formRef: ownRef,
  action: saveUser,
  onSubmitException: () => {
    // Contain the rejection so the form stays mounted.
  },
});
const { submitting, submissionStatus } = useForm(form);

return (
  <form ref={formRef} action={formAction}>
    {/* controlled Vii fields, including checkbox, radio, and select */}
    <button type="submit" disabled={submitting}>
      {submitting ? "Saving" : "Save"}
    </button>
    {submissionStatus === "failed" ? <p>Save failed</p> : null}
  </form>
);
```

`ownRef` is optional. The returned `formRef` is the callback that must be attached to the form. Its identity stays constant if `saveUser` is replaced by an inline Action. A consumer that already has a callback ref can compose it instead of passing `options.formRef`:

```tsx
<form
  ref={(node) => {
    formRef(node);
    ownRef.current = node;
  }}
  action={formAction}
>
```

`Save failed` renders only because `onSubmitException` contains the rejection. If that callback is omitted, an unexpected rejection unmounts the form or replaces it with the nearest Error Boundary.

React 18 usage remains the current `onSubmit` path. The same `formAction` function may be awaited from that handler. The handler still reads outcome from `submissionStatus` or by calling `form.submit()` directly when `FormSubmitResult` is required.

```tsx
<form
  onSubmit={(event) => {
    event.preventDefault();
    void form.submit(saveUser);
  }}
>
```

If a React 19 consumer needs the structured result during an Action, call `form.submit()` inside the consumer's own function and then return `void`:

```tsx
async function saveAction(_formData: FormData): Promise<void> {
  const result = await form.submit(saveUser);
  if (result.status === "succeeded") {
    // application success handling
  }
}
```

Consumer composition with `useActionState` is allowed but unsupported as a Vii wrapper: the consumer must adapt `(previousState, formData)` to a `void` Action and must treat Model A, not the Action state, as the form outcome.

### 7.6 Security and privacy

| Threat                                         | Control                                                                                                                    |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `FormData` injection into canonical state      | Ignore `FormData`; tree remains the only value source                                                                      |
| Treating client validation as authorization    | Unchanged Form invariant; server must revalidate                                                                           |
| Hidden-field / bound Server Function tampering | Application Server Function responsibility; P3c does not add Server Functions                                              |
| CSRF on cookie-authenticated posts             | Application / host framework responsibility                                                                                |
| XSS through issue messages                     | Existing React text escaping; no HTML sinks                                                                                |
| RSC secret leakage                             | `"use client"` keeps hooks off the Server Component graph; `FormInstance` is not serialized                                |
| Diagnostics leakage                            | P3c emits no new events; P3b traces remain value-free                                                                      |
| Unhandled rejection                            | Default rethrow reaches the Error Boundary; optional `onSubmitException` contains the rejection and keeps the form mounted |

P3c does not add network calls, telemetry, or storage.

### 7.7 Accessibility

P3c adds no rendered control. Consumers remain responsible for submit-button disablement, labels, and error text. Canonical `submitting` is the portable pending signal for `disabled` and live status. Future implementation must keep the existing Playwright + Axe gate at 0 WCAG 2.2 AA violations. No new accessibility API is proposed. React focus-on-invalid stays deferred; Vanilla `focusInvalid` remains the implemented focus owner.

### 7.8 Compatibility and performance

- Peer range stays `react >= 18.0.0`.
- React 18.3.1 and React 19.2.8 packed consumers must both import the adapter. React 19 consumer coverage should include `useFormAction`. React 18 consumer coverage must prove the new export exists and that existing hooks still render.
- `api-surface.json` and package-boundary tests update only in the future implementation PR.
- HARD React adapter ceilings stay 7,000 / 2,000 / 1,800 bytes. Implementation must measure, not assume, remaining headroom.
- All 41 HARD gates stay unchanged. No budget expansion is requested.
- `sideEffects: false` stays. `"use client"` is a module marker, not a runtime side effect.
- Root Form bundle must remain free of React adapter code.

### 7.9 SWOT, RAID, RACI

**SWOT.** Strength: Model A, React 18/19 packed consumers, and `useSyncExternalStore` already exist. Weakness: React 19 uncontrolled reset and Error Boundary semantics differ from Vanilla containment. Opportunity: idiomatic React 19 forms without a second store. Threat: consumers treating `FormData` or `isPending` as canonical.

**RAID.** Risk: dual pending flags and uncontrolled reset. Assumption: owner accepts ignoring `FormData` and keeping the React 18 peer. Issue: `"use client"` is still absent. Dependency: owner architecture approval, then independent implementation review. Publication remains after P3d.

**RACI.** Responsible: author of this design PR. Accountable: project owner. Consulted: Form / React adapter maintainers. Informed: React consumers. Agents cannot approve, merge, or publish.

**Effort.** This PR is documentation only. Future implementation is one React adapter module, export/API-surface updates, React 18/19 tests, packed consumers, browser coverage, and HARD-gate measurement. Calendar duration is not estimated here.

### 7.10 Rollback

If implementation later fails review, revert the React adapter commit. No Form Core, protocol, or package-version change is required for rollback.

---

## 8. Accepted RFC 0026 and ADR P3-2

`CONTRIBUTING.md` requires an RFC for a new public API. [RFC 0026](../../../rfcs/0026-react-form-actions.md) is Accepted and records the `useFormAction` contract above.

**ADR P3-2 (Accepted as [ADR 0005](../../../adr/0005-react-19-form-actions-delegate-to-submit.md)):** React 19 `<form action>` integration delegates to `FormInstance.submit()` and does not mirror form state into `useActionState`. Model A submission status, `AbortSignal` cancellation, and React 18 compatibility remain authoritative.

Acceptance is not implementation evidence. P3c implementation is authorized separately and must meet §10.

---

## 9. Test strategy for future implementation

Baseline today: React adapter unit tests, SSR static markup test, React 19 browser lifecycle coverage, React 18.3.1 and 19.2.8 packed consumers, 41 HARD gates, three-engine Playwright matrix.

Implementation, after approval, should add:

| Requirement                                | Acceptance criterion                                                                                                                 | Evidence                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `"use client"` preserved                   | `dist/adapters/react/index.js` starts with the directive                                                                             | Package-boundary test                                                                   |
| React 19 action signature                  | `(formData: FormData) => Promise<void>` assigns to `<form action>` with pinned `@types/react@19.2.17`                                | `tsc -p docs/designs/form-p3c/tsconfig.proof.json` now; implementation type tests later |
| React 19 action submit                     | `<form action={formAction}>` runs Model A and the bridge resolves `void`                                                             | Unit + Playwright                                                                       |
| FormSubmitResult preserved                 | `form.submit()` and `useForm().submit()` still return `FormSubmitResult`                                                             | Existing submission tests plus adapter tests                                            |
| FormData ignored                           | Hostile or extra `FormData` entries do not change tree values                                                                        | Unit                                                                                    |
| Controlled text survives Action completion | Text and textarea keep user values after `succeeded`, `invalid`, and `server-invalid`                                                | Playwright                                                                              |
| Checkbox, radio, select stay in sync       | After `succeeded`, `invalid`, and `server-invalid`, those controls still show Form tree values                                       | Playwright Chromium, Firefox, WebKit                                                    |
| Native reset prevention                    | Native `reset` listener keeps those controls in sync; React `onReset` is not relied on                                               | Playwright                                                                              |
| User-initiated reset                       | Documented `form.reset()` path restores controlled values; native DOM reset is cancelled while the callback-ref listener is attached | Playwright                                                                              |
| Native reset button                        | A reset button clicked before the first submit does not desynchronize checkbox, radio, and select                                    | Playwright                                                                              |
| Late mount                                 | Form mounted after `useFormAction` still keeps checkbox, radio, and select in sync after the Action                                  | Playwright                                                                              |
| Key change                                 | Replacing the form element keeps those controls in sync after the Action, including replacement before and after edit                | Playwright                                                                              |
| StrictMode                                 | Late mount and key replacement stay in sync under React StrictMode                                                                   | Playwright                                                                              |
| State update during submit                 | A submit Action that sets React state before `await` and after `await` keeps checkbox, radio, and select in sync                     | Playwright                                                                              |
| Inline Action and refs                     | The state-update cases stay in sync with an inline Action, an inline `options.formRef`, and inline ref composition                   | Playwright                                                                              |
| Listener registration                      | Repeated callback-ref calls do not register the module-level listener more than once                                                 | Unit or Playwright                                                                      |
| Cancellation                               | `cancelSubmit()` during an in-flight action resolves the bridge as `void` and leaves Model A `cancelled`                             | Unit                                                                                    |
| Unexpected throw with Error Boundary       | Without `onSubmitException`, the boundary fallback replaces the form                                                                 | Playwright                                                                              |
| Unexpected throw without Error Boundary    | Without `onSubmitException`, the root unmounts                                                                                       | Playwright                                                                              |
| Contained rejection                        | With `onSubmitException`, the form stays mounted and `failed` can render                                                             | Playwright                                                                              |
| Duplicate `reject`                         | Second submit with `duplicatePolicy: "reject"` follows the same containment or rethrow policy                                        | Playwright                                                                              |
| React 18 import                            | Packed React 18 consumer imports `./react` including `useFormAction` without calling React 19-only APIs                              | Packed consumer                                                                         |
| SSR                                        | Server render of a form using `useFormAction` does not touch DOM globals                                                             | Unit SSR                                                                                |
| Unmount                                    | Unmount during submit does not dispose the form; no retained subscription                                                            | Unit / stress                                                                           |
| Budgets                                    | 41/41 HARD; React adapter remains within current ceilings                                                                            | `pnpm nx performance form`                                                              |
| A11y continuity                            | 0 Axe violations on Chromium, Firefox, WebKit                                                                                        | `pnpm test:browser`                                                                     |

No implementation tests are added in this documentation PR.

---

## 10. Future implementation acceptance criteria

The implementation PR, after explicit owner approval, must:

1. Add `"use client"` to the React adapter entry and prove it survives `tsc` `removeComments`.
2. Export `useFormAction` from `@vii-labs/form/react` only. It returns `{ action, formRef }`, where `action` is `(formData: FormData) => Promise<void>`, `formRef` is a callback ref, and `onSubmitException` remains optional.
3. Keep Form Core, other adapters, peers, versions, and HARD budgets unchanged.
4. Ignore `FormData` as a value source.
5. Preserve Model A results on `form.submit()`, cancellation, and duplicate policy. Prevent React 19 Action reset from desynchronizing checkbox, radio, and select, including late mount, key replacement, StrictMode, a native reset button, and a state update during submit with inline Actions and refs. Apply the §5.6 error policy. The React 19 bridge itself resolves `void` unless it rethrows.
6. Keep React 18 packed-consumer compatibility without importing React 19-only APIs.
7. Keep `form.submitting` and `submissionStatus` as canonical pending and outcome signals.
8. Update `api-surface.json`, README, packed consumers, and package-boundary tests.
9. Pass `pnpm validate`, `pnpm test:browser`, and `pnpm nx performance form`.
10. Stop before merge for independent review. Publication remains a separate gate.

---

## 11. Verification matrix for the documentation PR

The rows below record evidence for the documentation PR that proposed this design. Acceptance is recorded in §13 and is not implementation evidence.

| Criterion                                                         | Evidence                                                        |
| ----------------------------------------------------------------- | --------------------------------------------------------------- |
| No production code change                                         | Diff contains documentation, durable state, and Duty Watch only |
| P3b merge and `main` CI verified                                  | PR #212 merged; Validate and CodeQL succeeded on `28f4ced`      |
| Compatibility review covers the requested axes                    | §5                                                              |
| Chromium reproduction of reset and rejection                      | §5.4.1, development and production builds                       |
| Chromium reproduction of late mount, key change, and reset button | §5.4.1.1, development and production builds                     |
| Chromium reproduction of ref-identity changes during submit       | §5.4.1.2, development and production builds                     |
| Controlled-field reset claim corrected                            | §5.4 and §5.4.2                                                 |
| Constant callback-ref identity and shared listener chosen         | §5.4.2 and §7.5                                                 |
| Error policy defined                                              | §5.6                                                            |
| Native React 19 action signature                                  | §7.5 and the pinned type proof                                  |
| Draft RFC for the new public API                                  | RFC 0026                                                        |
| Smallest solution recommended                                     | §6                                                              |
| Diagrams stored as editable sources                               | `docs/designs/form-p3c/*.mmd` plus review copies in this file   |
| Stop before implementation                                        | No `packages/*/src` edits                                       |
| Owner approval not inferred                                       | Status remains Proposed; RFC 0026 remains Draft                 |

---

## 12. Recommended owner decisions

On 2026-12-25 the owner accepted these recommendations together with RFC 0026, ADR P3-2, and this System Design.

1. Accept ADR P3-2: `useFormAction` delegates to `form.submit()` and does not wrap `useActionState`.
2. Ignore `FormData` as a value source; keep controlled Vii bindings as the React contract, and prevent React 19 Action reset from desynchronizing checkbox, radio, and select.
3. Keep React 18 on `onSubmit` + `submit()`; do not bump the React peer.
4. Treat `form.submitting` and `submissionStatus` as canonical; leave React `isPending` / `useFormStatus` optional and consumer-owned.
5. Keep no-JavaScript progressive enhancement and Server Functions outside Vii Form.
6. Preserve `"use client"` only on `@vii-labs/form/react`.
7. Preserve all HARD budgets.
8. Accept RFC 0026 for the Preview `useFormAction` export, including the returned callback ref and optional `onSubmitException`.
9. Accept the constant callback-ref identity, the module-level reset listener that stays attached on `null`, and the optional containment error policy.
10. Acceptance of this design does not authorize publication or version changes. P3c implementation merged as PR #215. P3d graduation review merged as PR #217.

---

## 13. Approval record

- Independent review: PR #213 merged to `main` as `12edff4`
- RFC 0026: Accepted on 2026-12-25
- ADR 0005 / ADR P3-2: Accepted on 2026-12-25
- Owner architecture approval: accepted on 2026-12-25, including §12 recommendations
- Implementation authorization: granted on 2026-12-25 for P3c only
- Implementation merge: PR #215 on 2026-12-27 (`e8f3515`)
- P3d graduation review: PR #217 on 2026-12-27 (`a450b3a`)
- Publication and version changes: not authorized
- Acceptance is not implementation evidence
