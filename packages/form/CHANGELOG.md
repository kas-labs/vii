# @vii-labs/form

## 0.1.0-experimental.2

### Minor Changes

- 29d443e: Introduce @vii-labs/form as a Preview headless form state and validation engine.
  The public API surface has 36 runtime exports and 97 public types across the root entrypoint and
  the React, Vanilla DOM, Angular, and Vue adapters. Root exports are `createField`,
  `createFieldArray`, `createFieldGroup`, `createForm`, `createNumberParser`, `createStringParser`,
  and `standardSchema`. React exports include Preview `useFormAction`. It includes the Standard
  Schema v1 validation bridge, presentation-separated parsers (Raw vs Value), the Model A submission
  state machine, FieldArray stable item identities, dynamic registration, cross-field validation,
  focus orchestration, and the React 19 `useFormAction` bridge. Form diagnostics use the experimental
  `createDiagnosticsChannel` export from `@vii-labs/core`. Browser acceptance runs in Playwright
  Chromium, Firefox, and WebKit with axe checks against the configured WCAG 2.2 AA rule set, and
  41 automated HARD performance, memory, and bundle budgets are enforced.

  Migration and peer notes:

  - Install the Preview channel explicitly with `@vii-labs/form@next` and `@vii-labs/core@next`.
  - `@vii-labs/form` requires peer `@vii-labs/core >=0.1.0-experimental.3`, the first published Core
    that exports `createDiagnosticsChannel`. Accidental Core `latest` `0.1.0-experimental.2` does not
    satisfy that peer range.
  - Form still detects a missing `createDiagnosticsChannel` export and disables Form diagnostics
    without changing submit behavior.
  - ESM is the supported module format. Deep imports outside the package `exports` map are
    unsupported.
  - This is a Preview package. It is not a Stable `0.1.0` or `latest` support promise.
