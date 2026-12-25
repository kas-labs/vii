# ADR 0005: React 19 Form Actions delegate to FormInstance.submit

- Status: Accepted
- Date: 2026-12-25
- Also known as: ADR P3-2

## Context

React 19 typed `<form action>` accepts a function `(formData: FormData) => void | Promise<void>`. `@vii-labs/form` already owns Model A submission through `FormInstance.submit()`, including validation, `FormSubmitResult`, `AbortSignal` cancellation, and `duplicatePolicy`. React 19 also provides `useActionState` and `useFormStatus`, which store Action results and Transition pending beside that canonical state.

P3a recorded provisional ADR P3-2: React 19 `<form action>` integration delegates to `FormInstance.submit()` rather than mirroring form state into `useActionState`. The P3c System Design and RFC 0026 restated that decision and added the constant callback-ref reset listener, ignored `FormData`, and optional `onSubmitException` policy.

RFC 0026 unresolved question 3 asked whether ADR P3-2 should be recorded as a separate ADR file at acceptance time. The repository ADR convention requires sequential files under `adr/`.

## Governance decision

Accepted on 2026-12-25 by an explicit maintainer governance decision, together with RFC 0026 and the P3c System Design from PR #213.

Acceptance records the decision. It is not implementation evidence.

## Decision

1. React 19 `<form action>` integration delegates to `FormInstance.submit()` and does not mirror form state into `useActionState`.
2. Model A submission status, `AbortSignal` cancellation, `duplicatePolicy`, and React 18 compatibility remain authoritative.
3. `useFormAction` returns `{ action, formRef }`. `action` is `(formData: FormData) => Promise<void>`. `FormSubmitResult` stays on `form.submit()` and `useForm().submit()`.
4. The bridge ignores `FormData`. Canonical values remain on the Form tree.
5. `formRef` identity is constant for the component lifetime. It attaches one module-level native `reset` listener that calls `preventDefault()` and leaves that listener attached when the callback receives `null`.
6. Unexpected rejections and `duplicatePolicy: "reject"` throws are contained only when `onSubmitException` is provided. Otherwise the bridge rethrows.
7. The React adapter entry keeps `"use client"`. The hook does not import `react-dom`, `useActionState`, or `useFormStatus`.
8. The React peer stays `>=18.0.0`. Package versions, HARD budgets, and Form Core stay unchanged by this ADR.

## Consequences

### Positive

- Keeps one submission engine and one `FormSubmitResult` producer.
- Lets React 19 consumers write `<form action={formAction}>` without a cast.
- Prevents React 19 Action reset from desynchronizing controlled checkbox, radio, and select.
- Preserves the React 18 `onSubmit` path and packed-consumer compatibility.

### Negative

- Native DOM reset stays cancelled while the bridge listener remains on a form element.
- Consumers that need `FormSubmitResult` during an Action must call `form.submit()` themselves.
- Without `onSubmitException`, an unexpected rejection follows React 19 Error Boundary or root-unmount behavior.

## Alternatives considered

- Wrap `useActionState`: rejected because it creates dual state, a React 19-only import, and a second duplicate-submit queue.
- Return `Promise<FormSubmitResult>` from the Action: rejected because it is not assignable to the pinned React 19 form action contract.
- Ingest `FormData` into the canonical tree: rejected because it creates a second value source.
- Re-export `useFormStatus`: rejected because it requires `react-dom` and React 19.
- Attach the reset listener in an effect keyed on `formRef`: rejected because late mount and key replacement missed the listener.
- Constant callback ref that removes the listener on `null`: rejected because inline composition still desynchronized checkbox, radio, and select.

## Related records

- RFC 0026 React 19 Form Actions Bridge (Accepted)
- ADR P2-1 one canonical state tree
- ADR P2-4 `"use client"` at the React adapter boundary
- `docs/designs/form-p3c/DESIGN.md`
- `docs/designs/form-phase3/DESIGN.md` ADR P3-2
