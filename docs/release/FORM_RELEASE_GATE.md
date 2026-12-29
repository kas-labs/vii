# Vii Form Release Readiness Gate

Status: Form Production Phase 1 complete. Form Phase 2 product development complete. Form Phase 3 graduation review (P3d) complete. Preview readiness confirmed. Package remains Preview, private, and unpublished.

Publication status: **Deferred / NO-GO** — Package remains `"private": true`. Published `@vii-labs/core@0.1.0-experimental.3` exports `createDiagnosticsChannel`. Form publication still requires explicit maintainer release approval. P3d does not publish, version, tag, or consume the existing Changeset.

The Form publication-readiness audit on exact-head `main` `439fa03` is recorded in
[`FORM_PUBLICATION_READINESS.md`](./FORM_PUBLICATION_READINESS.md). That audit recommends **GO**
for a later owner-authorized RC preparation and **NO-GO** for Form publication. This gate still
does not authorize versioning, publication, or RC preparation.

P3d recommendation:

- **Phase 3 graduation: GO.** P3a–P3c evidence is present on exact-head `main` `e8f3515`. Preview readiness remains confirmed.
- **Form publication: NO-GO.** At P3d, published `@vii-labs/core@0.1.0-experimental.2` did not export `createDiagnosticsChannel`. Published `.3` now exports that factory. Form publication still requires a separate owner decision. See `docs/release/CORE_EXPERIMENTAL_RELEASE_READINESS.md` and `docs/release/FORM_PUBLICATION_READINESS.md`.

---

## 1. Overview & Separation of Concerns

This document defines the release gate for `@vii-labs/form`. It formally separates:

1. **P1m Phase 1 Graduation (Historical, achieved):** Verified Phase 1 package readiness, API snapshot, documentation, packed-consumer matrix, Chromium browser/a11y gate, and 41 HARD performance/bundle budgets. Historical inventory at P1m: 18 runtime exports and 74 named types; Chromium browser suite 31/31.
2. **P2h Phase 2 Graduation (Historical, achieved):** Final Phase 2 API review, documentation sync, and performance audit. Historical inventory at P2h: 35 runtime exports and 93 public named types. Cross-browser acceptance at P2h: Chromium 46/46, Firefox 46/46, WebKit 46/46 (138/138). Packed consumers 8/8 plus Angular 17 signal-only / no-`@angular/forms`. 41/41 HARD gates passed. Package remained unpublished.
3. **P3d Phase 3 Graduation (Achieved as a review):** API, packed-consumer, cross-browser, accessibility, security/privacy, SSR/RSC, memory, and 41 HARD performance audit after P3b and P3c. Current inventory: 36 runtime exports and 97 public named types. Package remains unpublished.
4. **Explicit Publication Gate (Deferred / NO-GO):** The manual maintainer approval process required before making the package publishable, applying Changeset versions, and publishing the package artifact to npm. Published Core `.3` closed the factory gap. Form publication still requires a separate owner decision.

Phase completion is not Stable API status and is not publication. Preview under `docs/governance/API_STABILITY.md` means the design is usable and documented, still subject to refinement; breaking changes require migration notes and explicit release communication.

### Changesets Configuration & Versioning Behavior

The repository Changesets configuration (`.changeset/config.json`) does **not** enable `privatePackages.version: true`. Consequently:

- Packages marked `"private": true` (such as `@vii-labs/form`) are intentionally skipped by `pnpm changeset version`.
- Running `pnpm changeset status` detects zero packages to be bumped while `@vii-labs/form` remains private.
- Version application will occur only when publication is explicitly authorized and `@vii-labs/form` is made publishable in a dedicated publication PR.
- P2h and P3d must not consume `.changeset/preview-form-candidate.md`, bump `0.1.0-experimental.1`, remove `"private": true`, add `publishConfig`, enter prerelease mode, publish, or create a release tag.
- The existing changeset describes the current 36/97 Preview inventory and the three-engine browser gate. A later publication PR must recheck that text before versioning.
- `.changeset/pre.json` currently keeps the repository in `experimental` prerelease mode. In that mode, `pnpm changeset pre enter preview` fails. A disposable dry run on `439fa03` showed that making Form publishable and running `pnpm changeset version` produces `@vii-labs/form@0.1.0-experimental.2` and does not change `@vii-labs/core`.

### Three Distinct Versioning & Stability Concepts

To prevent ambiguity, the following three concepts must never be conflated:

1. **API Stability Tier (`vii.stability: "preview"`):**
   A Vii governance classification under `docs/governance/API_STABILITY.md` indicating that the API surface has graduated from experimental exploration to a hardened candidate, subject to pre-1.0 stability rules. P2h and P3d do not promote Form to Stable.
2. **Package Publishability (`"private": true` vs `"private": false`):**
   A packaging status in `package.json`. While `"private": true` is retained, package publication is strictly blocked and Changesets ignores the package.
3. **npm Semver Release String:**
   The exact version string generated when Changesets versions the package. The repository is already in experimental prerelease mode. A publishable Form with the current `minor` Changeset versions to `0.1.0-experimental.2`. Path A (`0.2.0`) and Path B (`0.2.0-preview.0`) are stale: `changeset pre enter preview` fails while experimental pre mode is active, and `changeset pre exit` would also rewrite Core from `0.1.0-experimental.3` to `0.1.0`.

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

The following steps are **strictly future actions** and must NOT be executed as part of P1m, P2h, P3d, or this publication-readiness audit. Stage B remains **NO-GO** until maintainers explicitly authorize Form publication. Evidence for this sequence is in
[`FORM_PUBLICATION_READINESS.md`](./FORM_PUBLICATION_READINESS.md).

0. **Core factory release:** Published `@vii-labs/core@0.1.0-experimental.3` exports `createDiagnosticsChannel`. RFC 0025 requires the later Form release PR to raise the Core peer to that first factory-exporting version unless the owner explicitly keeps `>=0.1.0-experimental.2`.

1. **Audit merge:** Independent review and owner merge of the Form publication-readiness audit. This does not authorize RC preparation.
2. **RC authorization:** The owner separately authorizes Form RC preparation.
3. **Stay in experimental pre mode:** Do not run `pnpm changeset pre enter preview`. Do not run `pnpm changeset pre exit`. Either command is incompatible with the current Changesets state.
4. **RC pull request:** In a dedicated RC PR, remove `"private": true`, add `"publishConfig": { "access": "public", "tag": "next" }`, add public package metadata, rewrite the packed README so it stays true before and after publication, raise or reconfirm the Core peer, consume `.changeset/preview-form-candidate.md` with `pnpm changeset version`, and confirm `@vii-labs/form@0.1.0-experimental.2` while Core remains `0.1.0-experimental.3`.
5. **Changelog and version inspection:** Review `packages/form/CHANGELOG.md` and confirm Core files did not change.
6. **Validation:** Rerun `pnpm validate`, `pnpm audit --prod --json`, `pnpm pack:check`, `pnpm test:browser`, and `pnpm nx performance form` against the versioned candidate. Inspect the packed tarball digest.
7. **RC merge:** Independent review and owner merge of the RC PR. Merge is not publication.
8. **Release tag:** Create `form-v0.1.0-experimental.2` on the approved `main` commit. Do not use `v0.1.0-experimental.2`; that tag already exists and points to Core `.2`. The GitHub environment tag rule, the Form publish workflow ref and confirm input, and the Form release check must all use the package-prefixed name.
9. **First publication bootstrap:** `@vii-labs/form` does not exist on npm. A Trusted Publisher cannot be configured before the package exists. Core `.2` staged bootstrap failed for a brand-new package. The owner publishes the reviewed tarball once, locally, with interactive npm 2FA, `--access public`, and `--tag next`, from `form-v0.1.0-experimental.2`. Do not use `pnpm publish` without an explicit tag. Do not put an OTP in the repository, a secret, an issue, a pull request, or chat.
10. **First-publication provenance:** The local 2FA bootstrap has no CI provenance attestation, unlike Core `.3`. Replacement evidence is: the tag peels to a commit on `main`; the tarball is built from that tag; the RC records packed size, entry count, SHA-256, SHA-512, and npm integrity; those digests are compared with the registry tarball after publication.
11. **First-publication dist-tags:** Inspect `next` and `latest` immediately. npm requires a `latest` tag and previously rejected removing Core `latest`. The first Form version will likely occupy `latest` even with `--tag next`. That is not a Stable promise. README and website text must keep pointing users at `@vii-labs/form@next`.
12. **Trusted Publisher for later versions:** After the package exists, the owner configures a stage-only npm Trusted Publisher for the reviewed Form workflow and `npm-publish`. Confirm the configuration is not expired.
13. **Later versions:** Use OIDC `npm stage publish --tag next --provenance` from a package-prefixed Form tag. The owner inspects the staged tarball and approves or rejects with npm 2FA. Later versions must not move `latest`.
14. **Registry verification and GitHub release:** Verify the registry tarball against the RC digest, then publish GitHub release notes.
