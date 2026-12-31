# Form Publication Readiness Audit

Status: publication record for `@vii-labs/form@0.1.0-experimental.2`.
The owner published that Preview version on npm `next` on 2026-12-31.
This record documents verified registry, tag, tarball, and clean-consumer evidence.
Later Form versions use the reviewed stage-only workflow in
`.github/workflows/publish-form.yml`. This record does not authorize another
publication, a `latest` update, Trusted Publisher configuration, environment
tag-rule changes, GitHub release notes, or merge.
Form remains Preview, not Stable.

The 2026-12-29 audit remains below. Owner decision 2026-12-29 authorized Form RC
preparation only. Tag creation, workflow dispatch, npm publication, npm or GitHub settings
changes, and merge were unauthorized at that audit.

RC baseline: `main` `3c4ae984b309bcc88bef84e3116414c587f36654` after PR #224.
Audit baseline: `main` `439fa03370292f037ea93be5255109e069f51639` after PR #222.
Publication baseline: `main` `0829b219db08db999e02af7e7061de2736a5dc78` after PR #225.
Published Form: `@vii-labs/form@0.1.0-experimental.2` on npm `next` and accidental `latest`.
Published Core: `@vii-labs/core@0.1.0-experimental.3` on npm `next`.
Accidental Core `latest`: `0.1.0-experimental.2`.
First Form version: `0.1.0-experimental.2` on npm `next`.
First Form Git tag: `form-v0.1.0-experimental.2`.
Form Core peer: `>=0.1.0-experimental.3`.

RC preparation evidence is in §12. Publication evidence is in §13.

Current publication status is recorded in §13. §§1–12 remain the 2026-12-29 audit and RC
preparation record.

## 1. Recommendation

| Gate | Verdict | Reason |
| --- | --- | --- |
| Form Release Candidate preparation | **GO** | Phase 3 Preview readiness is already confirmed. Published Core `.3` exports `createDiagnosticsChannel`. Exact-head `main` Validate and CodeQL succeeded. Local `pnpm validate`, `pnpm audit --prod --json`, `pnpm pack:check`, `pnpm test:browser` 198/198, and `pnpm nx performance form` 41/41 passed on this commit. The RC preparation change must resolve the blockers in §9. |
| Form publication | **NO-GO** | Form remains private at `0.1.0-experimental.1`. The packed README still describes an unpublished candidate. There is no Form publish workflow, no Trusted Publisher for `@vii-labs/form`, and no owner publication approval. |
| Core publication | **PUBLISHED on `next`** | `@vii-labs/core@0.1.0-experimental.3` is already on `next`. This audit does not authorize another Core release or a `latest` update. |

This audit is the preparation record. Independent review and owner merge of the documentation PR
are required before any RC preparation change. This PR does not start RC preparation.

## 2. Preflight evidence

PR #222 merged on 2026-12-29 02:36 CET as `439fa03370292f037ea93be5255109e069f51639`.

Exact-head `main` checks:

- Validate [52426470540](https://github.com/kas-labs/vii/actions/runs/52426470540): PASS, including
  `pnpm validate`, Form browser 198/198, and Form performance 41/41 HARD.
  CI `construct1000MaxMs`: 20.46 ms. CI packed tarball: 105,464 B.
- CodeQL [52426470499](https://github.com/kas-labs/vii/actions/runs/52426470499): PASS.

Required checks did not fail. The audit continued.

### Task triage

```text
Triage 8/10 (radius 2 · ambiguity 1 · risk 2 · verify 2 · unknowns 1)
Harness: Cursor Cloud Agent · Model: unknown (role: frontier) · Effort: high
Delegation: none · Grilling: no · Skills: aif-task-router, aif-docs-sync, aif-project-state-sync, aif-verification-gate
Context/load code: AGENTS.md, PROJECT_STATE.md, FORM_RELEASE_GATE.md, CORE_EXPERIMENTAL_RELEASE_READINESS.md, CORE_EXPERIMENTAL_RELEASE_SECURITY.md, RFC 0025, packages/form, .changeset, publish-core.yml
Approval: documentation mutation authorized by this audit; publication, versioning, workflow, secrets, Form publication, RC preparation, and merge not authorized
Budget: documentation-only PR · Stop when: audit PR is ready for independent review and owner merge, or required main CI fails
```

Smallest change that would lower the score: limit the task to recording the Stage B sequence
correction only.

### Architecture preflight

```text
Architecture Preflight
Task: Form publication-readiness audit
Bounded context / owner: @vii-labs/form release governance; Core remains the published runtime peer
Canonical architecture sources:
- docs/governance/RELEASE_POLICY.md
- docs/governance/API_STABILITY.md
- docs/governance/CORE_EXPERIMENTAL_RELEASE_SECURITY.md
- docs/release/FORM_RELEASE_GATE.md
- docs/release/CORE_EXPERIMENTAL_RELEASE_READINESS.md
- rfcs/0025-diagnostics-producer-channel.md
- adr/0004-restricted-diagnostics-producer-channel.md
Relevant RFC / ADR: RFC 0025 Accepted; ADR 0004 Accepted
Ubiquitous language: Preview Form, experimental Core, next tag, first-publication bootstrap, stage-only publication
Dependency direction: Form -> Core public API; Core does not import Form
Public API impact: none in this PR
Security / trust boundary: first-publication 2FA bootstrap, later npm Trusted Publisher, no accidental latest movement
Lifecycle concerns: none for this documentation audit
File-size budget: <=250 preferred; review >300; >400 requires approved exception. No production source changes.
Function-size budget: <=40 preferred; >80 requires approved exception. No production source changes.
Required verification: packed Form inspection, Changesets dry run, pnpm validate, browser, performance, CI
Unresolved architecture decisions: owner must accept the recommended version, dist-tag, Git tag name, and Core peer range before RC preparation
```

System Design First lightweight exception: this is a documentation-only audit. No production
implementation. The proposed release sequence is recorded in
[`docs/designs/form-release-readiness/release-sequence.mmd`](../designs/form-release-readiness/release-sequence.mmd).

## 3. Current Form and Core state

Verified on 2026-12-29 from this commit and the npm registry:

| Item | Observed |
| --- | --- |
| `@vii-labs/form` registry | unpublished (`E404`) |
| Workspace Form version | `0.1.0-experimental.1` |
| Form `private` | `true` |
| Form stability | `preview` |
| Form Core peer | `>=0.1.0-experimental.2` |
| Form `publishConfig` | absent |
| Form `homepage` / `repository` / `keywords` | absent |
| `@vii-labs/core` versions | `0.1.0-experimental.2`, `0.1.0-experimental.3` |
| Core `next` | `0.1.0-experimental.3` |
| Core `latest` | `0.1.0-experimental.2` (accidental) |
| Published `.3` factory | present |
| Published `.2` factory | absent |

RFC 0025 release dependency gate item 1 is now satisfied: a Core version containing
`createDiagnosticsChannel` is published. Items 2 and 3 remain open: raise the Form Core peer to
the first factory-exporting Core, and install that Core in packed Form consumers.

Form still uses a namespace import and disables diagnostics when the factory is absent. That
compatibility path still matters for published `.2`.

`pnpm pack:check` still installs packed Form with published `@vii-labs/core@0.1.0-experimental.2`.
PR #222 recorded a separate packed Form check against published `.3`. Repository scripts were not
changed by this audit.

## 4. Changesets dry run

The repository is already in Changesets experimental prerelease mode:

```json
{ "mode": "pre", "tag": "experimental" }
```

`.changeset/config.json` does not enable `privatePackages.version`. `@changesets/cli` is 3.0.0.

Dry runs used disposable copies under `/tmp`. The workspace, Changesets, and package versions were
not modified.

### As-is, Form still private

- `pnpm changeset status` reported no packages to bump.
- `pnpm changeset version` left Form at `0.1.0-experimental.1` and Core at `0.1.0-experimental.3`.
- `.changeset/preview-form-candidate.md` remained unconsumed.
- `pnpm changeset pre enter preview` failed: `changeset pre enter cannot be run when in pre mode.`

### Publishable Form, experimental pre mode retained

The temporary copy set Form `"private": false` only, then ran `changeset version`.

| Package | Before | After |
| --- | --- | --- |
| `@vii-labs/form` | `0.1.0-experimental.1` | `0.1.0-experimental.2` |
| `@vii-labs/core` | `0.1.0-experimental.3` | `0.1.0-experimental.3` (unchanged) |
| Form Core peer | `>=0.1.0-experimental.2` | `>=0.1.0-experimental.2` (unchanged) |

Changesets consumed `.changeset/preview-form-candidate.md` and wrote `packages/form/CHANGELOG.md`.
Core `package.json` and `CHANGELOG.md` did not change.

### Stale Stage B Path A

A second temporary copy set Form publishable, ran `changeset pre exit`, then `changeset version`.

| Package | After Path A simulation |
| --- | --- |
| `@vii-labs/form` | `0.1.0` |
| `@vii-labs/core` | `0.1.0` |
| Form Core peer | `>=0.1.0` |

Exiting experimental pre mode would graduate Core as well as Form. That is incompatible with the
published experimental Core channel. The stale Stage B claim that Path A yields Form `0.2.0` is
false for the current Changesets state.

Path B is also stale: `changeset pre enter preview` cannot run while experimental pre mode is
active, and switching tags would still require leaving the current pre mode first.

## 5. Recommended version, dist-tag, and Core peer

### Version

Recommend `@vii-labs/form@0.1.0-experimental.2`.

Justification:

- the repository remains in Changesets experimental prerelease mode;
- the current Changeset is `minor`;
- the dry run produced `0.1.0-experimental.2` and did not change Core;
- unpublished workspace `0.1.0-experimental.1` has never been a registry version;
- this is not a Stable `0.1.0` or `latest` support promise.

Do not apply this version in the audit PR.

### Dist-tag

Recommend npm `next`, matching Core and `docs/governance/RELEASE_POLICY.md`. Form is Preview, not
Stable.

How to avoid an accidental `latest` like Core `.2`:

- set `"publishConfig": { "access": "public", "tag": "next" }` in the RC;
- pass `--tag next` on the first publication and on every later stage or publish;
- never omit `--tag`;
- assert the tag in the later Form release check;
- inspect `npm view @vii-labs/form dist-tags` immediately after the first publication.

npm CLI docs say `latest` is set unless `--tag` is used. Registry history is stricter: Core `.2`
left `latest` on `.2`, the owner could not remove `latest` (`E400`), and npm requires a `latest`
tag to exist. The first publication of a new package commonly assigns both the requested tag and
`latest`. For Form, that first version will likely occupy `latest` even with `--tag next`. That
does not make Form Stable. The packed README must tell users to install `@vii-labs/form@next` and
`@vii-labs/core@next`. Later Form versions must not move `latest`.

### Core peer range

Recommend raising the Form peer to `>=0.1.0-experimental.3` in the RC.

RFC 0025 requires the later Form release PR to raise the peer to the first Core version that
exports `createDiagnosticsChannel`. That version is published `.3`.

| Choice | Effect |
| --- | --- |
| Keep `>=0.1.0-experimental.2` | Packed Form still installs against accidental Core `latest` `.2`. Diagnostics stay disabled on that Core. This preserves the current `.2` consumer script, but it contradicts RFC 0025 items 2 and 3. |
| Raise to `>=0.1.0-experimental.3` | Matches RFC 0025. Consumers must install a factory-capable Core, currently `@vii-labs/core@next`. Users on Core `latest` `.2` will see a peer mismatch. The RC must update package-boundary tests, pack validation, and `release:core:check`. Keep a published `.2` check only as a capability-detection regression if the owner still wants that evidence. |

This audit recommends `.3`. The owner decides before RC preparation.

### Git release tag

Recommend the package-prefixed tag `form-v0.1.0-experimental.2`.

The Core scheme would name Form `0.1.0-experimental.2` as `v0.1.0-experimental.2`. That tag already
exists and peels to `4c896a9e20c109bf50743c89ac7364999d4528a0`, the Core `.2` bootstrap commit.
Reusing it would retarget or collide with the published Core `.2` release. This audit does not
change or create any tag.

The later RC and publication path must use `form-v0.1.0-experimental.2` in all of these places:

- the GitHub `npm-publish` environment tag rule;
- the Form publish workflow `ref` and confirm input;
- the Form release check.

Do not use `v0.1.0-experimental.2` for Form. Later Form versions need the same package prefix, for
example `form-v0.1.0-experimental.3`.

## 6. Packed Form tarball

Packed on this commit after `pnpm validate`:

```text
pnpm --filter @vii-labs/form pack --pack-destination /tmp/form-audit-pack
```

| Item | Value |
| --- | --- |
| File | `vii-labs-form-0.1.0-experimental.1.tgz` |
| Size | 105,464 bytes packed; 533,602 bytes unpacked |
| Entries | 255, matching the current Form allowlist |
| SHA-256 | `6e8e9059c5872a330998a075990bb0174cfce58765e1ff914f8bca8ab30c20c1` |
| SHA-512 | `c13f929964f62764d5c5090c02d539463e4b6f7505b0af1df68e3fe1b0feaf05470cfb384d5d15edb79072cc893788bdbe2b75ac6d50e2bd4f3a970b5fbf097f` |
| npm integrity | `sha512-wT+SmWT2J2TVxQkMAtU5Rj5Lb3UFsK8d9o4/4bD+rwVHDPs4TV0V7beQcsyJN4i9vit1rG1Q4r1POpcLX78Jfw==` |
| npm shasum | `046d992645cf411a123e3ccb024b194888f9727b` |
| LICENSE | present |
| CHANGELOG.md | absent |
| `private` | `true` |
| Deep import `@vii-labs/form/dist/core/field.js` | rejected `ERR_PACKAGE_PATH_NOT_EXPORTED` |

This digest is the current unpublished workspace artifact. An RC that changes version, README,
`private`, peers, or `files` will produce a different tarball. Re-inspect after versioning.

### Exports

Packed `exports` declare `.`, `./react`, `./vanilla`, `./angular`, and `./vue`, each with `types`
and `import` only.

Runtime exports from the packed or workspace build:

- root: `createField`, `createFieldArray`, `createFieldGroup`, `createForm`, `createNumberParser`,
  `createStringParser`, `standardSchema`
- `./react`: `Controller`, `FormProvider`, `useController`, `useField`, `useFieldArray`, `useForm`,
  `useFormAction`, `useFormContext`
- `./vanilla`: `bindField`, `bindForm`, `focusFirstInvalid`, `focusInvalid`
- `./angular`: `VII_FORM_TOKEN`, `ViiControlValueAccessor`, `ViiFieldDirective`,
  `createAngularField`, `createAngularFieldArray`, `createAngularForm`, `injectViiForm`,
  `provideViiForm`
- `./vue`: `createVueField`, `createVueFieldArray`, `createVueForm`, `provideForm`,
  `useFormContext`, `useViiField`, `useViiFieldArray`, `useViiForm`, `vViiField`

That is the current 36 runtime export inventory. `@vii-labs/form/react` starts with `"use client"`.
The root entry does not.

### Peer dependencies

```json
{
  "@vii-labs/core": ">=0.1.0-experimental.2",
  "react": ">=18.0.0",
  "@angular/core": ">=17.0.0",
  "@angular/forms": ">=17.0.0",
  "vue": ">=3.3.0"
}
```

Framework peers are optional. `@vii-labs/core` is required. `@standard-schema/spec` is a
`^1.1.0` type-consumed dependency.

### README wording

The packed README does **not** stay true before and after publication.

Current packed text that becomes false after publication:

- `Private / Unpublished`
- publication remains NO-GO until a published Core exports `createDiagnosticsChannel`
- `"private": true`
- version remains `0.1.0-experimental.1`
- the package is not yet published to the public npm registry
- peer `@vii-labs/core` (`>=0.1.0-experimental.2`) if the RC raises the peer

Relative links to `../../docs/governance/API_STABILITY.md` and
`../../docs/performance/FORM_P1L_BASELINE.md` do not resolve from the npm tarball.

§19 still cites the `a450b3a` tarball measurement of 105,437 B. This commit packed 105,464 B.

The RC must rewrite the packed README so the same text is true in the workspace candidate and
after publication, following the Core `.3` pattern: install the Preview channel explicitly, keep
stability wording, and drop branch-only unpublished claims.

## 7. Stale Stage B sequence

`docs/release/FORM_RELEASE_GATE.md` Stage B is stale. It still says:

- Path A yields `0.2.0`, or Path B yields `0.2.0-preview.0`;
- run `pnpm changeset pre enter preview`;
- publish with `pnpm publish --provenance --access public` and Trusted Publisher tokens.

Those steps fail or are unsafe on this commit:

1. Experimental pre mode is already active, so `changeset pre enter preview` fails.
2. A publishable Form in the current pre mode versions to `0.1.0-experimental.2`, not `0.2.0`.
3. Exiting pre mode to force a normal version would also rewrite Core to `0.1.0`.
4. `pnpm publish` is not the repository publication contract. Core `.3` used OIDC
   `npm stage publish --tag next --provenance`.
5. `@vii-labs/form` does not exist on npm, so a Trusted Publisher cannot be configured yet.
6. Core `.2` staged bootstrap failed because npm did not allow staging a brand-new package.
   Current npm staged-publishing docs describe a public `0.0.0-stage` placeholder for a new
   package. This audit did not stage or publish, so that placeholder path remains unverified
   here and is not an approved Form bootstrap.

Corrected Stage B is recorded in `FORM_RELEASE_GATE.md`. Summary:

1. Independent review and owner merge of this audit.
2. Separate owner authorization to prepare the Form RC.
3. RC stays in experimental pre mode. Do not run `changeset pre enter preview` or `changeset pre exit`.
4. Make Form publishable, apply `0.1.0-experimental.2`, add changelog and `next` publish metadata,
   rewrite the README, and update pins.
5. Independent review and owner merge of the RC.
6. The owner creates `form-v0.1.0-experimental.2` on the approved `main` commit. Do not create
   `v0.1.0-experimental.2`; that tag already belongs to Core `.2`.
7. First publication is an owner-run 2FA bootstrap of the reviewed tarball with `--access public`
   and `--tag next`. Trusted Publisher cannot be configured before the package exists. That local
   bootstrap has no CI provenance attestation, unlike Core `.3`. Replacement evidence is defined
   in §7.1.
8. After `@vii-labs/form` exists, the owner configures a stage-only Trusted Publisher for the
   reviewed Form workflow. Later versions use OIDC `npm stage publish --tag next --provenance`
   and npm 2FA approval.

## 7.1 First-publication provenance

Core `.3` was staged by GitHub Actions through Trusted Publishing. The published `.3` registry
record includes SLSA provenance and an npm publish attestation.

The first `@vii-labs/form` publication cannot use that path. The package does not exist yet, so a
Trusted Publisher cannot be configured, and the Core `.2` lesson is that a brand-new package could
not be staged. The owner therefore publishes the reviewed tarball locally with interactive npm
2FA. That bootstrap publish has **no CI provenance attestation**.

The evidence that replaces CI provenance for the first Form publication is:

1. `form-v0.1.0-experimental.2` peels to the approved commit, and that commit is on `main`.
2. The published tarball is built from that tagged commit, not from an untagged working tree.
3. The RC records packed size, entry count, SHA-256, SHA-512, and npm integrity before publication.
4. After publication, compare the uncompressed tar SHA-256 of the recorded candidate and the
   registry tarball. Gzip SHA-256, SHA-512, and npm integrity can differ when only the gzip
   header OS byte differs. That OS-byte difference is not a failed publication when the
   uncompressed tar streams are identical. A different uncompressed tar digest is a failed
   publication, not a documentation correction.

Later Form versions return to the Core `.3` contract: OIDC stage-only publication with provenance,
then digest comparison against the RC record.

## 8. Validation evidence

Local environment: Node `v22.24.0`, pnpm `10.12.4`, git `439fa03`. Commands used `CI=true`.
Budgets were not changed.

| Check | Result |
| --- | --- |
| Exact-head `main` Validate [52426470540](https://github.com/kas-labs/vii/actions/runs/52426470540) | PASS; browser 198/198; performance 41/41; `construct1000MaxMs` 20.46 ms |
| Exact-head `main` CodeQL [52426470499](https://github.com/kas-labs/vii/actions/runs/52426470499) | PASS |
| `pnpm validate` | PASS; Core 94/94 tests, Form 542/542 tests |
| Packed Core, reference, React, Angular, Vue, and CLI Core consumers | PASS |
| Packed Form + published `@vii-labs/core@0.1.0-experimental.2` | PASS; diagnostics-disabled coverage remains |
| Mixed Core/Form `vii.trace` `0.1` | PASS |
| `pnpm audit --prod --json` | PASS; 0 findings across 466 production dependencies |
| `pnpm pack:check` | PASS |
| `pnpm test:browser` | PASS 198/198 |
| `pnpm nx performance form` | PASS 41/41; `construct1000MaxMs` 50.685 ms; tarball 105,464 B |
| `git diff --check` | PASS |

No required check failed on this audit run.

## 9. Release blockers

These block Form publication. RC preparation can start only after this audit is reviewed and the
owner separately authorizes it. The RC must resolve the preparation blockers.

### RC preparation blockers

1. Form remains `"private": true` at `0.1.0-experimental.1`.
2. The pending Form Changeset is unconsumed.
3. Stage B, Path A, and Path B in `FORM_RELEASE_GATE.md` were stale; the RC must follow the
   corrected experimental-mode sequence.
4. Packed Form README wording is unpublished-candidate text and is not publication-safe.
5. Form lacks `publishConfig.tag: "next"`, `homepage`, `repository`, `bugs`, `keywords`, and
   `CHANGELOG.md` in `files`.
6. Package-boundary tests, `validate-form.mjs`, and `release:core:check` pin `private: true`,
   version `0.1.0-experimental.1`, and peer `>=0.1.0-experimental.2`.
7. RFC 0025 requires raising the Core peer to `.3` unless the owner explicitly keeps `.2`.
8. Packed Form CI coverage still installs published Core `.2`. RFC 0025 item 3 wants the factory
   Core after publication.
9. There is no reviewed Form publish workflow or Form release check.
10. The Core-scheme tag `v0.1.0-experimental.2` already exists and points to Core `.2`. The RC
    must adopt a package-prefixed Form tag such as `form-v0.1.0-experimental.2` and use that name
    in the GitHub environment tag rule, the Form publish workflow ref and confirm input, and the
    Form release check.
11. Explicit owner authorization for RC preparation is absent.

### Publication blockers

1. Independent review and owner merge of this audit.
2. Separate owner authorization, independent review, and owner merge of the RC PR.
3. First `@vii-labs/form` publication cannot use a Trusted Publisher until the package exists.
4. `npm-publish` currently permits only `v0.1.0-experimental.3`. Form needs its own tag rule for
   `form-v0.1.0-experimental.2`.
5. Owner inspection of first-publication dist-tags, including the likely automatic `latest`.
6. The first local 2FA publication has no CI provenance attestation. The owner must record the
   tag commit, confirm it is on `main`, build the tarball from that tag, and compare the recorded
   digests with the registry artifact.
7. After the package exists, owner configuration of a stage-only Trusted Publisher, with expiry
   checked before later versions.
8. Explicit owner approval for tag, first publication or later staging, and npm 2FA.

## 10. Steps only the owner can perform

1. Independently review and merge this audit PR. Agents must not merge.
2. Separately authorize Form RC preparation.
3. Decide the Form version, `next` dist-tag policy, and Core peer range if the recommendations
   in §5 are not accepted.
4. Independently review and merge the later RC PR.
5. Create `form-v0.1.0-experimental.2` on the approved `main` commit. Do not create or move
   `v0.1.0-experimental.2`.
6. Perform the first `@vii-labs/form` publication with interactive npm 2FA from that tag. Do not
   put an OTP in the repository, a secret, an issue, a pull request, or chat.
7. Inspect the published tarball and dist-tags immediately after first publication. Record that
   the local bootstrap has no CI provenance attestation, compare the recorded digests with the
   registry artifact, and record that `latest` cannot be removed.
8. After the package exists, configure npm Trusted Publisher for the reviewed Form workflow,
   `npm-publish`, and `npm stage publish` only. Confirm the configuration is not expired.
9. Retarget or extend the protected `npm-publish` environment to `form-v0.1.0-experimental.2`.
10. For later Form versions, dispatch the workflow, inspect the staged tarball, and approve or
    reject with npm 2FA.
11. Create GitHub release notes after registry verification.
12. Decide whether website acquisition text should mention published Form. This audit does not
    change the website.

## 11. Non-goals of this audit

- preparing the Form release candidate
- publishing, staging, or tagging any package
- bumping versions, consuming Changesets, or removing `"private": true`
- modifying workflows, npm secrets, or protected environments
- changing runtime code, budgets, or package metadata
- merging this PR

## 12. RC preparation record

Owner decision 2026-12-29 authorized RC preparation with version `0.1.0-experimental.2`, npm
dist-tag `next`, git tag `form-v0.1.0-experimental.2`, and Core peer `>=0.1.0-experimental.3`.
At RC completion, publication, tagging, settings changes, and merge remained unauthorized and
`@vii-labs/form` was not published. There is no Form publish workflow in this RC. The first
publication was planned as a manual 2FA bootstrap. Later publication evidence is in §13.

### Preflight

Exact-head `main` `3c4ae984b309bcc88bef84e3116414c587f36654` after PR #224:

- Validate [52530816929](https://github.com/kas-labs/vii/actions/runs/52530816929): PASS
- CodeQL [52530817035](https://github.com/kas-labs/vii/actions/runs/52530817035): PASS
- Local `pnpm validate` before RC changes: PASS

The repository stayed in Changesets experimental pre mode. `changeset pre enter` and
`changeset pre exit` were not run.

### Versioning

- Rechecked `.changeset/preview-form-candidate.md` against the current 36 runtime export / 97
  public type API and added migration and peer notes.
- Removed Form `private`, added public `next` publish metadata, and shipped `CHANGELOG.md`.
- `pnpm version:packages` produced `@vii-labs/form@0.1.0-experimental.2`.
- Core version, `packages/core/package.json`, and `packages/core/CHANGELOG.md` did not change.
- Changesets did not raise the Form Core peer. The RC set `@vii-labs/core` to
  `>=0.1.0-experimental.3`.
- Packed Form consumers now install published Core `.3` with diagnostics active. The published
  Core `.2` consumer remains as a capability-detection regression.

### Release check

`pnpm release:form:check` asserts Form version, `publishConfig`, Core peer, `files`, changelog,
and forbidden README wording. It also asserts that no Form publish workflow exists yet.

### Candidate tarball

Packed locally from the RC workspace after versioning:

```text
pnpm --filter @vii-labs/form pack --pack-destination /tmp/form-rc-pack
```

| Item | Value |
| --- | --- |
| File | `vii-labs-form-0.1.0-experimental.2.tgz` |
| Size | 105,574 bytes packed; 534,634 bytes unpacked |
| Entries | 256, including `LICENSE`, `CHANGELOG.md`, `README.md`, and `package.json` |
| SHA-256 | `54ec501d41e60933f61403e4252a5218d323dc9e765e6cddacaa965cf1faaccf` |
| SHA-512 | `9dbcdb7fe026e17809918a70913ff763541b3f285cd5d3b3c6ac7453de7eef46d3966b38d7b6983c70bd78e9888d99b809366132932a792269019ed007370918` |
| npm integrity | `sha512-nbzbf+Am4XgJkYpwkT/3Y1QbPyhc1dOzxqx0U95+70bTlms417aYPHC9eOmIjZm4CTZhMpMqeSJpAZ7QBzcJGA==` |
| npm shasum | `6116d6a6b031382d5d25c867f7a9cfe95643668b` |
| `private` | absent |
| `publishConfig` | `{ "access": "public", "tag": "next" }` |
| Exports | `.`, `./react`, `./vanilla`, `./angular`, `./vue` |
| Core peer | `>=0.1.0-experimental.3` |

These digests are the RC inspection result for this workspace candidate. They are not a
published registry artifact. Re-inspect after merge from `form-v0.1.0-experimental.2` before
publication.

### Owner bootstrap commands

These commands are for the owner after independent review and merge. This RC does not tag,
publish, or change settings. Do not put an OTP in the repository, a secret, an issue, a pull
request, or chat.

Replace `<approved-main-commit>` with the merged RC commit on `main`. Do not use
`v0.1.0-experimental.2`; that tag belongs to Core `.2`. Root `pnpm pack` is not the Form pack
command.

```bash
git fetch origin
git checkout main
git pull origin main
git tag -a form-v0.1.0-experimental.2 <approved-main-commit> -m "@vii-labs/form 0.1.0-experimental.2"
git push origin form-v0.1.0-experimental.2
git checkout form-v0.1.0-experimental.2
pnpm install --frozen-lockfile
pnpm --filter @vii-labs/core build
pnpm --filter @vii-labs/form build
mkdir -p ./artifacts
pnpm --filter @vii-labs/form pack --pack-destination ./artifacts
sha256sum ./artifacts/vii-labs-form-0.1.0-experimental.2.tgz
# or: shasum -a 256 ./artifacts/vii-labs-form-0.1.0-experimental.2.tgz
# recorded SHA-256: 54ec501d41e60933f61403e4252a5218d323dc9e765e6cddacaa965cf1faaccf
npm login
npm publish ./artifacts/vii-labs-form-0.1.0-experimental.2.tgz --access public --tag next
npm view @vii-labs/form dist-tags
```

The first local 2FA bootstrap has no CI provenance attestation. After publication, compare the
uncompressed tar SHA-256 of the registry tarball with the candidate, record both gzip digests
when they differ, and inspect `next` and `latest`. The first Form version will likely occupy
`latest` even with `--tag next`. That is not a Stable promise.
Install `@vii-labs/form@next` and `@vii-labs/core@next`. If `npm view` returns `E404` shortly
after a successful publish, wait and retry. Do not republish.

### Bootstrap command verification

A clean checkout of the RC commit ran every owner command except tag creation, tag push,
`npm login`, and `npm publish`. Tagging and publication remain unauthorized.

| Command | Result |
| --- | --- |
| `git checkout form-v0.1.0-experimental.2` | FAIL; tag does not exist yet |
| Root `pnpm pack` | FAIL; `ERR_PNPM_PACKAGE_VERSION_NOT_FOUND` |
| `pnpm install --frozen-lockfile` | PASS |
| `pnpm --filter @vii-labs/core build` | PASS |
| `pnpm --filter @vii-labs/form build` | PASS |
| `pnpm --filter @vii-labs/form pack --pack-destination ./artifacts` | PASS; `vii-labs-form-0.1.0-experimental.2.tgz`, 105,574 B |
| `sha256sum` / `shasum -a 256` | PASS; `54ec501d41e60933f61403e4252a5218d323dc9e765e6cddacaa965cf1faaccf` |
| `npm view @vii-labs/form dist-tags` | FAIL; registry `E404` because `@vii-labs/form` is unpublished |
| Tag, push, `npm login`, `npm publish` | not run |

### RC validation

Local environment: Node `v22.24.0`, pnpm `10.12.4` / `10.33.4`. Budgets were not changed.

| Check | Result |
| --- | --- |
| Exact-head `main` Validate / CodeQL on `3c4ae98` | PASS |
| Local `pnpm validate` before RC changes | PASS |
| `pnpm validate` after RC changes | PASS; Form 542/542; packed Form + published `.3` diagnostics active; packed Form + published `.2` diagnostics disabled |
| `pnpm release:core:check` | PASS |
| `pnpm release:form:check` | PASS |
| `pnpm audit --prod --json` | PASS; 0 findings across 466 production dependencies |
| `pnpm pack:check` | PASS |
| `pnpm test:browser` | PASS 198/198 |
| `pnpm nx performance form` | FAIL locally: `construct1000MaxMs` 135.552 ms, then 162.309 ms on rerun. Threshold remains 100 ms. This RC does not change Form runtime. Canonical evidence remains the exact-head CI gate. |
| `pnpm --filter @vii/web build` | PASS; 25 pages |
| `git diff --check` | PASS |
| PR Validate [52623541188](https://github.com/kas-labs/vii/actions/runs/52623541188) | PASS; browser 198/198; performance 41/41; `construct1000MaxMs` 21.405 ms; tarball 105,577 B |
| PR CodeQL [52623541271](https://github.com/kas-labs/vii/actions/runs/52623541271) | PASS |

### Remaining publication blockers at RC completion

1. Independent review and owner merge of the RC PR.
2. Owner creation of `form-v0.1.0-experimental.2` on the approved `main` commit.
3. Owner first publication with interactive npm 2FA from that tag.
4. Digest comparison and dist-tag inspection after publication.
5. After the package exists, owner configuration of a stage-only Trusted Publisher and the
   Form publish workflow.
6. `npm-publish` currently permits only `v0.1.0-experimental.3`. Form needs its own tag rule
   for `form-v0.1.0-experimental.2`.

## 13. Publication record

Verified on 2026-12-31 after the owner published `@vii-labs/form@0.1.0-experimental.2`.
This section records observed publication evidence. It does not authorize another release,
Trusted Publisher configuration, workflow or environment changes, GitHub release notes, or
merge. Form remains Preview.

### Merge, tag, and main checks

- PR #225 merged on 2026-12-29 23:22 UTC as `0829b219db08db999e02af7e7061de2736a5dc78`.
- Annotated tag `form-v0.1.0-experimental.2` was created on 2026-12-31 01:33 CET by
  Vitalii Kasap and peels to that commit. The tagged commit is on `main`.
- Exact-head `main` Validate
  [52636075427](https://github.com/kas-labs/vii/actions/runs/52636075427): PASS.
- Exact-head `main` CodeQL
  [52636075380](https://github.com/kas-labs/vii/actions/runs/52636075380): PASS.
- No GitHub Release exists for this tag. This record does not create one.

### First publication

The owner published from a local tarball with interactive npm web authentication after the
registry returned `PUT 401`. The publish command was
`npm publish ./artifacts/vii-labs-form-0.1.0-experimental.2.tgz --access public --tag next`.
npm `11.21.3` and Node `v22.23.2` were used. The registry packument lists publisher
`vitalii.kas`, `_from` `file:artifacts/vii-labs-form-0.1.0-experimental.2.tgz`, and no
`gitHead`. Dist attestations are absent. Core `.3` has SLSA provenance; this first Form
publication does not.

npm created the package at 2026-12-31 01:34:42 CET with the staged-publishing placeholder
`0.0.0-stage`. `@vii-labs/form@0.1.0-experimental.2` was published at 2026-12-31 01:35:58 CET.
The placeholder description is `Temporary package placeholder for staged publishing`. It is
not an installable Form release.

### Registry verification

Verified from the npm registry on 2026-12-31:

| Item | Observed |
| --- | --- |
| Versions | `0.0.0-stage`, `0.1.0-experimental.2` |
| `next` | `0.1.0-experimental.2` |
| `latest` | `0.1.0-experimental.2` |
| Published | 2026-12-31 01:35:58 CET |
| Maintainer | `vitalii.kas` |
| Publisher | `vitalii.kas`; not GitHub Actions Trusted Publishing |
| Tarball | `https://registry.npmjs.org/@vii-labs/form/-/form-0.1.0-experimental.2.tgz` |
| Size | 105,574 bytes packed; 534,634 bytes unpacked |
| Entries | 256 |
| Registry gzip SHA-256 | `77bd7baa282483bda4e5d41ad1c868090ff478fbd3bc0a2bb12ca68c7e0719e4` |
| Registry gzip SHA-512 | `06a56e98673b5450418ffc2e190aaeb6d770fb3284f696b7d1ecb86eef02b67300a0c26583bcacafa076f2d2067c9b740250dde3e30fa667729dd5b500efdd52` |
| npm integrity | `sha512-BqVumGc7VFBBj/wuGQquttdw+zKE9pa30ey4bu8CtnMAoMJlg7ysr6B28tIGfJt0AlDd4+MPpmdyndW1AO/dUg==` |
| npm shasum | `1a7521c2c446fb543332b5e5d0438aa67011f1d2` |
| Gzip OS byte | `0x13` |
| Recorded RC gzip SHA-256 | `54ec501d41e60933f61403e4252a5218d323dc9e765e6cddacaa965cf1faaccf` |
| Recorded RC gzip SHA-512 | `9dbcdb7fe026e17809918a70913ff763541b3f285cd5d3b3c6ac7453de7eef46d3966b38d7b6983c70bd78e9888d99b809366132932a792269019ed007370918` |
| Uncompressed tar SHA-256 | `32c5f2afed8af8b9c1509f101bd9259df0316803d0dd7f563ee1820feab3ed04` |
| Provenance | absent |
| Stability | `preview` |

The published gzip digest is not the RC gzip digest. Rewriting only the registry tarball OS
byte from `0x13` to `0x03` reproduces the recorded RC SHA-256 and SHA-512. The uncompressed
tar streams are identical. The cause is the gzip header OS byte: Darwin wrote `0x13` for the
published tarball; the RC digest was recorded from a Linux `0x03` gzip wrapper. Future Form
publication checks must compare uncompressed tar digests.

`latest` and `next` both resolve to `0.1.0-experimental.2`. That is not a Stable promise.
Users must install `@vii-labs/form@next` and `@vii-labs/core@next`.

### Registry visibility delay

During the first publish, `npm view @vii-labs/form dist-tags` returned `E404` at
2026-12-31 01:34:43 CET, after the registry `PUT 401` and while npm web authentication was
still in progress. npm then printed that the package was being processed and might take a
few minutes to become available. A later `npm view` at 2026-12-31 01:51:02 CET succeeded.
This verification session also received a successful registry response. A transient `E404`
after a successful publish is not a reason to republish.

### Clean-install TypeScript check

Run on 2026-12-31 in a clean temporary project with Node `v22.23.2`:

```text
npm init -y
npm install @vii-labs/form@next @vii-labs/core@next typescript@5.9.3 --ignore-scripts
npx tsc -p tsconfig.json --pretty false
```

`npm ls` resolved `@vii-labs/form@0.1.0-experimental.2` and
`@vii-labs/core@0.1.0-experimental.3`. The consumer imported Form and Core. `tsc --noEmit`
exited 0. `createDiagnosticsChannel` was present. `form.submit()` returned `succeeded`.
Form diagnostics were active and emitted `form.submission.started`,
`form.validation.started`, `form.validation.completed`, `form.submission.submitting`, and
`form.submission.succeeded`.

### Remaining gates

- Form remains Preview. Publication does not promote Form to Stable.
- Later versions use the reviewed stage-only workflow. The owner must still configure the
  Trusted Publisher and an exact Form tag rule before a later dispatch can stage a package.
- GitHub release notes remain an owner step after this record is reviewed.
- This record does not authorize a `latest` update, adapter publication, or another Form
  release.
- Do not republish `@vii-labs/form@0.1.0-experimental.2`.

## 14. Later staged publication

`.github/workflows/publish-form.yml` is the reviewed Form stage-only workflow. It is
`workflow_dispatch` only, uses the protected `npm-publish` environment, grants
`contents: read` and `id-token: write`, pins the same action SHAs as `publish-core.yml`,
and runs Node `22.23.4` with npm `11.15.0`. It does not hardcode a Form version.

The workflow runs only on a tag ref `form-v<version>`. It requires
`packages/form/package.json` version to equal `<version>` and the confirm input to equal
`publish-form-v<version>`. It fails if the tag commit is not on `main` or if
`@vii-labs/form@<version>` already exists on npm. The token guard accepts only an unset
`NODE_AUTH_TOKEN` or the `actions/setup-node` placeholder.

After those guards, the workflow runs frozen install, `pnpm validate`,
`pnpm release:form:check`, and `pnpm audit --prod`, packs Form, prints gzip and
uncompressed-tar SHA-256, then runs
`npm stage publish <tarball> --access public --tag next --provenance`.
Later digest checks must compare uncompressed tar SHA-256 values. A gzip-only mismatch
caused by the gzip OS byte is not a failed publication when the uncompressed tar streams
match.

This workflow does not publish. npm 2FA approval remains the separate human release gate.
Do not dispatch it, create a tag, stage a package, or change repository settings from a
workflow-preparation change.

### Owner steps before a later Form release

These steps require npm and GitHub maintainer authority. They cannot be proven from this
repository alone. Do not copy credentials, OIDC tokens, or OTPs into the repository, an
issue, a pull request, or chat.

1. Independently review and merge the Form publish-workflow change. Merge is not a release.
2. On npm, configure a Trusted Publisher for `@vii-labs/form` with:
   - GitHub owner `kas-labs`
   - repository `vii`
   - workflow filename `publish-form.yml`
   - environment `npm-publish`
   - allowed action `stage publish only`
   - `npm publish` unchecked
   - configuration not expired
3. On the protected GitHub `npm-publish` environment, add an exact `form-v<version>` tag
   rule for the candidate being released. Repeat that exact tag rule for each later Form
   release. Do not reuse a Core `v<version>` tag.
4. Confirm the Trusted Publisher is still stage-only and not expired immediately before
   dispatch.
5. After a separately approved release, the owner creates `form-v<version>` on the approved
   `main` commit, dispatches `publish-form.yml` on that tag with confirm
   `publish-form-v<version>`, inspects the staged tarball, and approves or rejects with npm
   2FA. Later versions must not move `latest`.
