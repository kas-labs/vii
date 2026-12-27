---
"@vii-labs/form": minor
---

Introduce @vii-labs/form as a Preview headless form state and validation engine.
The public API surface has 36 runtime exports and 97 public types across the root entrypoint and
the React, Vanilla DOM, Angular, and Vue adapters. It includes the Standard Schema v1 validation
bridge, presentation-separated parsers (Raw vs Value), the Model A submission state machine,
FieldArray stable item identities, dynamic registration, cross-field validation, focus
orchestration, and the React 19 `useFormAction` bridge. Form diagnostics use the experimental
`createDiagnosticsChannel` export from `@vii-labs/core`. Browser acceptance runs in Playwright
Chromium, Firefox, and WebKit with axe checks against the configured WCAG 2.2 AA rule set, and
41 automated HARD performance, memory, and bundle budgets are enforced.
