# Vii Form Release Readiness Gate

Status: Form Production Phase 1 complete. Form Phase 2 product development complete. Form Phase 3 graduation review (P3d) complete. Preview readiness confirmed. Package remains Preview, private, and unpublished.

Publication status: **Deferred / NO-GO** — Package remains `"private": true`. Published `@vii-labs/core@0.1.0-experimental.3` exports `createDiagnosticsChannel`. Form publication still requires explicit maintainer release approval. P3d does not publish, version, tag, or consume the existing Changeset.

P3d recommendation:

- **Phase 3 graduation: GO.** P3a–P3c evidence is present on exact-head `main` `e8f3515`. Preview readiness remains confirmed.
- **Form publication: NO-GO.** At P3d, published `@vii-labs/core@0.1.0-experimental.2` did not export `createDiagnosticsChannel`. Published `.3` now exports that factory. Form publication still requires a separate owner decision. See `docs/release/CORE_EXPERIMENTAL_RELEASE_READINESS.md`.

---

## 1. Overview & Separation of Concerns

This document defines the release gate for `@vii-labs/form`. It formally separates:

1. **P1m Phase 1 Graduation (Historical, achieved):** Verified Phase 1 package readiness, API snapshot, documentation, packed-consumer matrix, Chromium browser/a11y gate, and 41 HARD performance/bundle budgets. Historical inventory at P1m: 18 runtime exports and 74 named types; Chromium browser suite 31/31.
2. **P2h Phase 2 Graduation (Historical, achieved):** Final Phase 2 API review, documentation sync, and performance audit. Historical inventory at P2h: 35 runtime exports and 93 public named types. Cross-browser acceptance at P2h: Chromium 46/46, Firefox 46/46, WebKit 46/46 (138/138). Packed consumers 8/8 plus Angular 17 signal-only / no-`@angular/forms`. 41/41 HARD gates passed. Package remained unpublished.
3. **P3d Phase 3 Graduation (Achieved as a review):** API, packed-consumer, cross-browser, accessibility, security/privacy, SSR/RSC, memory, and 41 HARD performance audit after P3b and P3c. Current inventory: 36 runtime exports and 97 public named types. Package remains unpublished.
4. **Explicit Publication Gate (Deferred / NO-GO):** The manual maintainer approval process required before making the package publishable, applying Changeset versions, and publishing the package artifact to npm. The published Core factory gap is a release blocker.

Phase completion is not Stable API status and is not publication. Preview under `docs/governance/API_STABILITY.md` means the design is usable and documented, still subject to refinement; breaking changes require migration notes and explicit release communication.

### Changesets Configuration & Versioning Behavior

The repository Changesets configuration (`.changeset/config.json`) does **not** enable `privatePackages.version: true`. Consequently:

- Packages marked `"private": true` (such as `@vii-labs/form`) are intentionally skipped by `pnpm changeset version`.
- Running `pnpm changeset status` detects zero packages to be bumped while `@vii-labs/form` remains private.
- Version application will occur only when publication is explicitly authorized and `@vii-labs/form` is made publishable in a dedicated publication PR.
- P2h and P3d must not consume `.changeset/preview-form-candidate.md`, bump `0.1.0-experimental.1`, remove `"private": true`, add `publishConfig`, enter prerelease mode, publish, or create a release tag.
- The existing changeset describes the current 36/97 Preview inventory and the three-engine browser gate. A later publication PR must recheck that text before versioning.
- `.changeset/pre.json` currently keeps the repository in `experimental` prerelease mode. In that mode, `pnpm changeset pre enter preview` fails and `pnpm changeset version` would produce `0.1.0-experimental.2` for a publishable Form. The later Form publication PR must resolve this before using Path A or Path B.

### Three Distinct Versioning & Stability Concepts

To prevent ambiguity, the following three concepts must never be conflated:

1. **API Stability Tier (`vii.stability: "preview"`):**
   A Vii governance classification under `docs/governance/API_STABILITY.md` indicating that the API surface has graduated from experimental exploration to a hardened candidate, subject to pre-1.0 stability rules. P2h and P3d do not promote Form to Stable.
2. **Package Publishability (`"private": true` vs `"private": false`):**
   A packaging status in `package.json`. While `"private": true` is retained, package publication is strictly blocked and Changesets ignores the package.
3. **npm Semver Release String:**
   The exact version string generated when Changesets versions the package:
   - **Path A (Normal Release — Default):** When the package is made publishable (`"private": false`), applying a `minor` changeset bump to the current `0.1.0-experimental.1` under standard semver / Changesets rules yields `0.2.0`.
   - **Path B (Optional Prerelease/Preview Tag):** If maintainers decide to publish an explicit npm prerelease tag (e.g. `0.2.0-preview.0`), repository maintainers must enter Changesets prerelease mode (`pnpm changeset pre enter preview`) before versioning.

---

## 2. Gate Status Checklist

### Stage A1: Graduation to Preview Candidate (P1m — Historical, Completed)

These counts and browser facts are the frozen Phase 1 graduation snapshot. Do not copy them forward as current readiness.

- [x] Full public runtime API inventory audited (historical P1m: 18 exports across 5 entrypoints).
- [x] Full public type declaration inventory audited (historical P1m: 74 named types).
- [x] Machine-readable API surface snapshot committed (`packages/form/api-surface.json`).
- [x] Package boundary test enforces API snapshot and rejects deep internal imports.
- [x] Zero leakage of internal helpers, test utilities, or diagnostics details.
- [x] Zero changes to `@vii-labs/core` runtime semantics.
- [x] Zero new form feature implementations in P1m; Phase 2 was deferred at that time.
- [x] Framework adapters isolated: zero cross-framework peer pollution.
- [x] Clean packed consumer matrix passes (8 configurations: Root/Core-only, Vanilla DOM, React 18.3.1, React 19.2.8, Angular 17.3.12, Angular 22.1.4, Vue 3.3.13, Vue 3.5.41).
- [x] Headless Chromium browser acceptance & a11y suite passed 100% at P1m (historical: 31/31 tests using Playwright Chromium and axe checks against the configured WCAG 2.2 AA rule set). Browser acceptance is no longer Chromium-only; see Stage A2.
- [x] 41 automated HARD performance, bundle, and memory budgets pass 100%.
- [x] Definitive consumer documentation completed in `packages/form/README.md`.
- [x] Changeset created for candidate bump (`.changeset/preview-form-candidate.md`). Unconsumed.
- [x] Package stability classified as `preview` in `packages/form/package.json`.
- [x] Package remains `"private": true`.

### Stage A2: Phase 2 Graduation (P2h — Historical, Completed)

These counts and browser facts are the frozen Phase 2 graduation snapshot. Do not copy them forward as current readiness.

- [x] Public API audit: 35 runtime exports and 93 public named types across 5 preview entrypoints (`.` 7/50, `./react` 7/12, `./vanilla` 4/9, `./angular` 8/9, `./vue` 9/13). Stability `preview` on package and entrypoints.
- [x] Runtime exports and public types match `packages/form/api-surface.json` and package `exports`. Zero production API delta in P2h.
- [x] Zero leakage of internal helpers, tests, or research fixtures from the packed artifact. LICENSE present. Deep internal imports rejected.
- [x] Root `@vii-labs/form` remains DOM-free, framework-neutral, and headless. Framework peers stay optional and subpath-isolated. `@angular/forms` is optional (CVA only).
- [x] Zero `@vii-labs/core` runtime modification in Phase 2.
- [x] Packed consumer matrix 8/8: Root/Core-only, Vanilla, React 18.3.1, React 19.2.8, Angular 17.3.12, Angular 22.1.4, Vue 3.3.13, Vue 3.5.41. Additional Angular 17 signal-only / no-`@angular/forms` consumer passes.
- [x] Cross-browser Form acceptance is Chromium, Firefox, and WebKit with identical inventory: 46/46 per engine, 138/138 total. Axe WCAG 2.2 AA scans report 0 violations on all three engines.
- [x] 41/41 HARD performance, bundle, and memory budgets pass. `packages/form/performance-budgets.json` unchanged (`createFieldOnly` 18000 / 5000 / 4500). Memory: 0 retained subscriptions, 0 retained scopes, 0 retained timers, 0 stale commits, 0 unhandled rejections.
- [x] Consumer documentation synchronized (`packages/form/README.md`) including Phase 2 APIs and current bundle measurements.
- [x] Phase 2 slices P2a–P2h complete. No P2i. Phase 3 not started.
- [x] Package remains `"private": true`, version `0.1.0-experimental.1`, stability `preview`, unpublished. Publication was not performed.

### Stage A3: Phase 3 Graduation / Current Preview Readiness (P3d — Completed as a review)

Current public API and test inventory are derived from `packages/form/api-surface.json` and the live CI/test matrix on exact-head `main` `e8f3515e51afb05b0c5f2cbed29ec723909f2f88`. They supersede P2h counts for current-state claims. P3d adds no production source, budget, version, or publication change.

Baseline:

- PR #215 merged as `e8f3515` on 2026-12-27 23:12 CET.
- Exact-head `main` Validate run [52179404690](https://github.com/kas-labs/vii/actions/runs/52179404690) succeeded, including packed consumers, `pnpm test:browser` 198/198, and `pnpm nx performance form` 41/41 HARD.
- Exact-head `main` CodeQL run [52179404668](https://github.com/kas-labs/vii/actions/runs/52179404668) succeeded.

Audit:

- [x] Public API audit: 36 runtime exports and 97 public named types across 5 preview entrypoints (`.` 7/50, `./react` 8/16, `./vanilla` 4/9, `./angular` 8/9, `./vue` 9/13). Stability `preview` on package and entrypoints. P3c added Preview `useFormAction` and types `FormAction`, `FormElementRef`, `UseFormActionOptions`, and `UseFormActionResult`.
- [x] Runtime exports and public types match `packages/form/api-surface.json` and package `exports`. Deep internal imports rejected. LICENSE present.
- [x] Root `@vii-labs/form` remains DOM-free, framework-neutral, and headless. Framework peers stay optional and subpath-isolated. `@vii-labs/form/react` emits `"use client"`; the root entry does not.
- [x] RFC 0025 and ADR 0004 remain Accepted for the experimental Core `createDiagnosticsChannel` factory. RFC 0026 and ADR 0005 remain Accepted for the React 19 Form Actions bridge. RFC 0004 remains Draft. `vii.trace` remains `0.1`.
- [x] Packed consumer matrix 8/8: Root/Core-only, Vanilla, React 18.3.1, React 19.2.8, Angular 17.3.12, Angular 22.1.4, Vue 3.3.13, Vue 3.5.41. Additional Angular 17 signal-only / no-`@angular/forms` consumer passes. React 18 and React 19 packed consumers import `useFormAction`. Assigning the action to `<form action>` remains React 19 only.
- [x] Additional packed consumers pass: published `@vii-labs/core@0.1.0-experimental.2` compatibility with diagnostics disabled, and mixed Core/Form `vii.trace` `0.1` `inspectTrace()` using workspace Core.
- [x] SSR: React adapter tests render `useForm` / `useField` / `useFormAction` with `renderToStaticMarkup` and do not attach DOM reset listeners during server render. RSC hygiene: `"use client"` is preserved in source, `dist`, and the packed React entry. `FormInstance` must not cross the RSC serialization boundary.
- [x] Cross-browser Form acceptance is Chromium, Firefox, and WebKit with identical inventory: 66/66 per engine, 198/198 total. Axe WCAG 2.2 AA scans, including the P3c React 19 action form, report 0 violations on all three engines.
- [x] Security/privacy: Vanilla issue messages stay `textContent` sinks; FormData is ignored by `useFormAction`; Form diagnostics remain value-free and omit field keys and submitted values; missing `createDiagnosticsChannel` disables Form diagnostics without changing submit behavior.
- [x] 41/41 HARD performance, bundle, and memory budgets pass on exact-head CI. `packages/form/performance-budgets.json` unchanged (`construct1000MaxMs` 100, React adapter 7000 / 2000 / 1800). CI `construct1000MaxMs`: 29.619 ms. React adapter: 6,978 B minified / 1,816 B gzip / 1,594 B brotli. Memory: 0 retained subscriptions, 0 retained scopes, 0 retained timers, 0 stale commits, 0 unhandled rejections.
- [x] Previously reported local `construct1000MaxMs` misses (142.995 ms and 136.615 ms during P3c review) did not reproduce on this P3d exact-head run. Local `pnpm nx performance form` passed 41/41 with `construct1000MaxMs` 29.96 ms. Isolated quiet construct median was 25.43 ms. Under four CPU busy workers the isolated median was 46.83 ms and still under 100 ms; one sample reached 187.44 ms. Thresholds were not weakened. Canonical evidence remains the exact-head CI gate.
- [x] Phase 3 slices P3a–P3c complete. P3d is this review. Package remains `"private": true`, version `0.1.0-experimental.1`, stability `preview`, unpublished.

Release blockers and documentation status after the Core release-readiness audit:

- **Publication NO-GO:** Published `@vii-labs/core@0.1.0-experimental.3` exports `createDiagnosticsChannel`. A clean packed Form consumer against that registry version type-checked, submitted successfully, and emitted Form diagnostics. Form remains private and unpublished. Form uses a namespace import and disables diagnostics when the factory is absent, which still matters for published `.2`. Form publication requires a separate owner publication decision.
- `packages/form/README.md` §19 now records the current CI bundle measurements: root 58,224 / 13,654 / 11,974; `createField` 17,107 / 4,925 / 4,408. The tarball figure is the `a450b3a` measurement of 105,437 B compressed.
- `docs/architecture/FORM_ARCHITECTURE.md`, `docs/designs/form-phase3/DESIGN.md`, and `docs/designs/form-p3c/DESIGN.md` now record Phase 3 graduation and the remaining publication NO-GO.
- `.changeset/preview-form-candidate.md` remains unconsumed. Its text now matches the current Preview inventory.

### Stage B: Future Publication Authorization (Pending Maintainer Approval)

The following steps are **strictly future actions** and must NOT be executed as part of P1m, P2h, or P3d. They must follow this exact ordered sequence. Stage B remains **NO-GO** until maintainers explicitly authorize Form publication.

0. **Core factory release:** Published `@vii-labs/core@0.1.0-experimental.3` exports `createDiagnosticsChannel`. The Form Core peer remains `>=0.1.0-experimental.2` until a later owner decision raises or re-validates it.

1. **Explicit Maintainer Authorization:** Maintainers formally authorize the public release of `@vii-labs/form`.
2. **Release Format Decision:** Maintainers decide whether the release format is a normal pre-1.0 release (yielding `0.2.0`) or Changesets prerelease mode (yielding `0.2.0-preview.0`).
3. **Publication Pull Request:** Create a dedicated publication PR that removes `"private": true` from `packages/form/package.json` and configures `"publishConfig": { "access": "public" }`.
4. **Prerelease Mode Entry (Conditional):** If the prerelease format was selected in Step 2, run `pnpm changeset pre enter preview` to enter Changesets prerelease mode.
5. **Changesets Versioning:** Run `pnpm changeset version` to consume `.changeset/preview-form-candidate.md`, update `packages/form/package.json`, and generate `packages/form/CHANGELOG.md`.
6. **Changelog & Version Inspection:** Review the generated `CHANGELOG.md` and verify that the resulting version string matches the decision from Step 2.
7. **Validation Gate Verification:** Rerun the complete validation suite (`pnpm validate`, `pnpm test:browser`, `pnpm nx performance form`) against the versioned candidate.
8. **Publish Execution:** Execute the publish workflow with provenance (`pnpm publish --provenance --access public`) using provisioned npm Trusted Publisher tokens.
9. **Registry Artifact Verification:** Verify that the published package artifact and tarball on npm match the release candidate.
10. **Release Tagging:** Create and push the Git release tag (e.g. `v0.2.0` or `v0.2.0-preview.0`) and publish GitHub release notes.
