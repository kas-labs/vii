# RFC 0026: React 19 Form Actions Bridge

- Status: Accepted
- Authors: Kas Labs
- Created: 2026-12-25
- Updated: 2026-12-25 (owner acceptance)
- Related: ADR P2-1, ADR P2-4, ADR 0005 (ADR P3-2), `docs/designs/form-p3c/DESIGN.md`, PR #213

## Summary

Propose an additive Preview API on `@vii-labs/form/react`: `useFormAction` returns `{ action, formRef }`. `action` is a React 19-compatible form action `(formData: FormData) => Promise<void>`. `formRef` is a callback ref whose identity is constant for the component lifetime. The bridge ignores `FormData`, delegates to Model A `FormInstance.submit()`, and leaves `FormSubmitResult` on the existing `form.submit()` / `useForm().submit()` APIs. The callback ref attaches a native `reset` listener so React 19's post-Action form reset cannot desynchronize controlled checkbox, radio, and select controls, including when the form mounts after the hook or is replaced. Optional `onSubmitException` contains unexpected rejections. The React adapter entry also gains a `"use client"` marker.

This RFC is required by `CONTRIBUTING.md` because P3c adds a new public API.

## Governance decision

Accepted on 2026-12-25 by an explicit maintainer governance decision.

The owner approved this RFC, ADR 0005 (ADR P3-2), and the P3c System Design from PR #213, including the recommendations in `docs/designs/form-p3c/DESIGN.md` §12. Acceptance covers:

- additive Preview `useFormAction` returning `{ action, formRef }`;
- ignored `FormData` and Model A as the only submission engine;
- constant callback-ref identity and one module-level reset listener that stays attached on `null`;
- optional `onSubmitException` containment;
- `"use client"` on `@vii-labs/form/react` only;
- React peer `>=18.0.0` and unchanged HARD budgets.

Acceptance approves the experimental contract. It is not implementation evidence. P3c implementation is authorized separately. This RFC does not publish packages, bump versions, authorize merge, or authorize P3d.

## Motivation

React 19 typed `<form action>` accepts a function `(formData: FormData) => void | Promise<void>`. The repository-pinned declarations are `@types/react@19.2.17` and `@types/react-dom@19.2.3`.

The first P3c design returned `Promise<FormSubmitResult<...>>` from the bridge. That return type is not assignable to the native JSX form action contract. Consumers would need a cast or a wrapper to write `<form action={formAction}>`.

Vii Form already exposes `FormSubmitResult` through `form.submit()`. The React 19 bridge should satisfy the host contract. Canonical outcome, pending state, and structured results stay on Model A.

## Goals

- Add one Preview hook, `useFormAction`, on the existing `@vii-labs/form/react` entry.
- Make the returned function assignable to React 19 `FormHTMLAttributes<HTMLFormElement>["action"]` without casts or type augmentation.
- Keep Model A `form.submit()` as the only submission engine and the only `FormSubmitResult` producer.
- Ignore `FormData` as a value source. Canonical values remain on the Form tree.
- Prevent React 19 Action reset from leaving checkbox, radio, and select visually out of sync with the Form tree.
- Define containment for unexpected rejections and `duplicatePolicy: "reject"`.
- Preserve React 18 compatibility and the current peer `react >= 18.0.0`.
- Preserve `"use client"` on the React adapter entry only.
- Preserve all HARD Form performance budgets and React adapter isolation.

## Non-goals

- Form Core, Vanilla, Angular, Vue, or `@vii-labs/core` changes.
- Wrapping or re-exporting `useActionState`, `useFormStatus`, or `useOptimistic`.
- Ingesting `FormData` into field state.
- Server Functions, Next.js plugins, CSRF tokens, or no-JavaScript progressive enhancement owned by Vii.
- Returning `FormSubmitResult` from the React 19 action bridge.
- Bumping the React peer to `>=19`.
- Package publication, version bumps, or P3d.

## Proposed design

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
 * Returns a stable React 19 form action and a stable callback ref.
 * The consumer attaches `formRef` to the form element.
 * FormData is accepted for host compatibility and is not read.
 * Canonical values and FormSubmitResult remain on FormInstance.
 */
export function useFormAction<TFields extends FormFieldsRecord, TResult = void>(
  options: UseFormActionOptions<TFields, TResult>,
): UseFormActionResult;
```

Runtime contract:

1. React 19 calls the returned function with `FormData`.
2. The bridge ignores `FormData` and awaits `form.submit(action, submitOptions)`.
3. `succeeded`, `invalid`, `server-invalid`, and `cancelled` resolve the bridge as `void`.
4. After the Action resolves, React 19 resets the DOM form. Chromium reproduction on React 19.2.8 showed that controlled checkbox, radio, and select return to their initial DOM values while the Form tree keeps the user values. Text inputs and textarea are unaffected. The `onSubmit` path is unaffected. This happens after `succeeded`, `invalid`, and `server-invalid`.
5. The returned callback ref adds one module-level `reset` listener that calls `preventDefault()`. `formRef` identity is constant for the component lifetime and does not depend on `form`, `action`, `submitOptions`, `onSubmitException`, or `options.formRef`. Only `action` identity follows its inputs. When the callback receives `null`, the listener stays on the element. Chromium reproduction on React 19.2.8 showed that a callback identity tied to an inline Action, combined with a state update before `await`, desynchronized checkbox, radio, and select. The same happened for an inline `options.formRef` and for inline ref composition. A constant callback that still removed the listener on `null` fixed the first two patterns and still failed inline composition. The shared listener passed those cases, including late mount, key change, StrictMode, and a native reset button. React `onReset` `preventDefault()` did not prevent the Action reset. A reset control must not use `id="reset"` or `name="reset"`, because that shadows `HTMLFormElement.reset`.
6. Unexpected submit errors and `duplicatePolicy: "reject"` throws are contained only when `onSubmitException` is provided. Otherwise the bridge rethrows, and React 19 replaces the form with an Error Boundary or unmounts the root.
7. Consumers that need `FormSubmitResult` call `form.submit()` or `useForm(form).submit()`.
8. Pending UI reads `form.submitting` or `useForm(form).submitting`.

`formRef` identity stays constant for the component lifetime. `action` identity stays stable while `form`, `action`, `submitOptions`, and `onSubmitException` stay referentially stable. The consumer attaches the returned callback to `<form ref={formRef} action={action}>`. The hook reads the latest optional `options.formRef` from a ref updated in an effect, so render stays pure. If that consumer ref changes while the form stays mounted, an effect assigns the current node to the new ref and clears the previous one. Inline composition `ref={(node) => { formRef(node); ownRef.current = node; }}` remains supported.

## Public API or protocol impact

Additive Preview exports on `@vii-labs/form/react` only:

- runtime: `useFormAction`
- types: `UseFormActionOptions`, `UseFormActionResult`, `FormAction`, `FormElementRef`
- `useFormAction` returns `{ action, formRef }`
- `UseFormActionOptions` adds optional consumer `formRef` and optional `onSubmitException`

No Form Core export changes. No protocol change. `api-surface.json` updates only in a later implementation PR after this RFC and the System Design are accepted.

## Lifecycle and resource ownership

- The returned callback ref adds one module-level `reset` listener when React passes the form element. `addEventListener` ignores a repeated registration of that same function.
- When React passes `null`, the hook does not remove that listener. The listener captures no component state. After unmount, an unreachable form element and its listener can be collected. The hook does not retain the unmounted node.
- If a mounted form element stops using the bridge, the listener remains on that element and native reset stays cancelled until the element is discarded.
- Cleanup does not return a function from the callback ref, because React 18 calls the callback with `null` and does not use a React 19 ref cleanup return.
- Listener attachment stays out of render. The callback runs in the commit phase.
- The hook creates no store, subscription, timer, or Scope beyond that listener.
- Canonical `FormInstance` lifetime remains application-owned. Unmount does not dispose the form or cancel submission.
- `cancelSubmit()`, `reset()`, `reinitialize()`, supersede, and dispose keep current Form Core semantics.
- `"use client"` marks the React adapter as a Client Component module. `FormInstance` must not cross the RSC serialization boundary.

## Compatibility

Pinned React 19 contract from `@types/react@19.2.17`:

```ts
action?:
  | string
  | undefined
  | ((formData: FormData) => void | Promise<void>)
  | /* experimental form-action augmentation slot */;
```

The documentation proof in `docs/designs/form-p3c/react19-form-action-contract.proof.ts` typechecks with:

```bash
pnpm exec tsc -p docs/designs/form-p3c/tsconfig.proof.json
```

That proof uses the pinned React 19 types, strict mode, no casts, and no type augmentation. It shows:

- `(formData: FormData) => Promise<void>` is assignable to the native function action and to `FormHTMLAttributes<HTMLFormElement>["action"]`;
- `(formData?: FormData) => Promise<FormSubmitResult>` is not assignable;
- requiring `FormData` does not repair a `Promise<FormSubmitResult>` return.

React 18:

- `<form action>` remains a URL string. React 18 consumers keep `onSubmit` + `preventDefault` + `form.submit()`.
- `useFormAction` may still be imported and invoked on React 18. Assigning the function to `<form action>` is React 19 only.
- The shared adapter must not import `useActionState`, `useFormStatus`, or `react-dom`.

## Diagnostics and privacy

P3c emits no new diagnostic events. Existing P3b Form traces remain value-free. The bridge does not log `FormData`, field values, or submit results.

## Security and privacy

- `FormData` is untrusted browser input and is not written into the canonical tree.
- Client validation remains UX only. Server endpoints must revalidate.
- Server Functions, hidden fields, and CSRF remain application-owned.
- Issue messages stay React-escaped text.
- `"use client"` keeps hooks off the Server Component graph.

## Performance implications

HARD React adapter ceilings stay 7,000 B minified / 2,000 B gzip / 1,800 B brotli. All 41 HARD gates stay unchanged. The hook must remain a thin delegate.

## Alternatives considered

| Alternative                                               | Decision                                                                                                                                                                |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Return `Promise<FormSubmitResult>` from the bridge        | Rejected. Fails the pinned React 19 action return contract.                                                                                                             |
| Cast or augment React types                               | Rejected. Hides the contract mismatch.                                                                                                                                  |
| Wrap `useActionState`                                     | Rejected. Dual state, React 19-only import, second duplicate-submit queue.                                                                                              |
| Re-export `useFormStatus`                                 | Rejected. Requires `react-dom` and React 19.                                                                                                                            |
| Ingest `FormData`                                         | Rejected. Second source of truth.                                                                                                                                       |
| React 19-only subpath                                     | Rejected. Unnecessary if the hook stays React 18-safe.                                                                                                                  |
| Keep documenting `onSubmit` only                          | Rejected as the only path. Remains the React 18 path and a React 19 alternative.                                                                                        |
| React `onReset` preventDefault                            | Rejected for the Action reset. Reproduction showed that reset still desynchronized checkbox, radio, and select. The same handler cancelled a later user `form.reset()`. |
| Re-synchronize after reset                                | Rejected as the primary strategy. It repairs a completed reset.                                                                                                         |
| Effect keyed on `formRef`                                 | Rejected. Reproduction showed the listener missing after late mount and key replacement.                                                                                |
| Attach the listener when the Action runs                  | Rejected. A reset button or `form.reset()` before the first submit desynchronized checkbox, radio, and select.                                                          |
| Callback ref identity tied to `action`                    | Rejected. A state update before `await`, with an inline Action, inline `options.formRef`, or inline composition, desynchronized the controls.                           |
| Constant callback ref that removes the listener on `null` | Rejected. Inline composition still desynchronized the controls.                                                                                                         |
| Always rethrow unexpected errors                          | Rejected as the only policy. The form unmounts, so in-form failure UI never renders.                                                                                    |

## Migration and rollback

No migration for current consumers: existing `onSubmit` + `submit()` remains supported. Rollback of a later implementation is a React adapter revert. This Draft RFC changes no runtime.

## Testing strategy

Documentation evidence now:

- this RFC;
- `docs/designs/form-p3c/DESIGN.md`;
- the pinned React 19 type proof.

Future implementation, after acceptance and owner approval, must add unit, SSR, Playwright, React 18/19 packed-consumer, `"use client"` emission, and HARD-gate evidence listed in the P3c System Design. Browser tests must cover checkbox, radio, and select after `succeeded`, `invalid`, and `server-invalid`; rejection with and without an Error Boundary; contained rejection with `onSubmitException`; duplicate submit with `reject`; late mount; key replacement; StrictMode; a native reset button clicked before the first submit; and a submit Action that sets React state before and after `await`, combined with an inline Action, an inline `options.formRef`, and inline ref composition. A separate check must show that repeated ref calls do not duplicate the listener.

## Unresolved questions

None remaining for acceptance. ADR P3-2 is recorded as `adr/0005-react-19-form-actions-delegate-to-submit.md`.

Acceptance is not implementation evidence. Implementation merged separately as PR #215, and the P3d graduation review merged as PR #217. Publication and version changes remain unauthorized.
