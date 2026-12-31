# Core Experimental Release Readiness Audit

Status: publication record for `@vii-labs/core@0.1.0-experimental.3`.
The owner published that experimental version on npm `next` on 2026-12-29.
This record documents verified registry, tag, workflow, and tarball evidence.
It does not authorize another publication, a `latest` update, Form publication, or merge.

RC baseline: `main` `27f0539e3d8b868b5af23463896b3f9d2b2fb4bf` after PR #220.
Audit baseline: `main` `a450b3a42364a63ee5e32af2b45313e9a8c3ce7d` after PR #217.
Published Core: `@vii-labs/core@0.1.0-experimental.3` on npm `next`.
Previous published Core: `@vii-labs/core@0.1.0-experimental.2`, still the accidental `latest` tag.

## 1. Recommendation

| Gate | Verdict | Reason |
| --- | --- | --- |
| Core Release Candidate preparation | **MERGED** | PR #221 merged as `e614f0430b9af117ca708542c9d8a2887c61256c`. Workspace Core is `0.1.0-experimental.3`. Form later published as `0.1.0-experimental.2` with peer `>=0.1.0-experimental.3`. |
| Core publication | **PUBLISHED on `next`** | Tag `v0.1.0-experimental.3` peels to that merge commit. npm `next` resolves to `0.1.0-experimental.3`. `latest` remains `0.1.0-experimental.2`. This is not a Stable release. |
| Form publication | **PUBLISHED on `next`** | `@vii-labs/form@0.1.0-experimental.2` was published later, on 2026-12-31. Form remains Preview, not Stable. See `FORM_PUBLICATION_READINESS.md`. |

The original audit remains in §§2–10. RC preparation evidence is recorded in §11.
Publication evidence is recorded in §12.

## 2. Preflight evidence

PR #217 merged on 2026-12-27 23:34 CET as `a450b3a42364a63ee5e32af2b45313e9a8c3ce7d`.

Exact-head `main` checks:

- Validate [52181982954](https://github.com/kas-labs/vii/actions/runs/52181982954): PASS, including
  `pnpm validate`, Form browser 198/198, and Form performance 41/41 HARD.
  CI `construct1000MaxMs`: 20.83 ms.
- CodeQL [52181983001](https://github.com/kas-labs/vii/actions/runs/52181983001): PASS.

Required checks did not fail. The audit continued.

### Task triage

```text
Triage 8/10 (radius 2 · ambiguity 1 · risk 2 · verify 2 · unknowns 1)
Harness: Cursor Cloud Agent · Model: unknown (role: frontier) · Effort: high
Delegation: none · Grilling: no · Skills: aif-task-router, aif-docs-sync, aif-project-state-sync, aif-verification-gate
Context/load code: AGENTS.md, PROJECT_STATE.md, ROADMAP.md, RELEASE_POLICY.md, FORM_RELEASE_GATE.md, EXPERIMENTAL_CORE_RELEASE.md, CORE_EXPERIMENTAL_RELEASE_SECURITY.md, publish-core.yml, packages/core, RFC 0025, ADR 0004
Approval: documentation mutation authorized by this audit; publication, versioning, workflow, secrets, Form publication, and merge not authorized
Budget: documentation-only PR · Stop when: audit PR is ready for independent review and owner merge, or required main CI fails
```

Smallest change that would lower the score: limit the task to Core README publication-status
correction only.

### Architecture preflight

```text
Architecture Preflight
Task: Core experimental release-readiness audit
Bounded context / owner: @vii-labs/core release governance; Form remains a private consumer
Canonical architecture sources:
- docs/governance/RELEASE_POLICY.md
- docs/governance/EXPERIMENTAL_CORE_RELEASE.md
- docs/governance/CORE_EXPERIMENTAL_RELEASE_SECURITY.md
- docs/release/FORM_RELEASE_GATE.md
- rfcs/0025-diagnostics-producer-channel.md
- adr/0004-restricted-diagnostics-producer-channel.md
Relevant RFC / ADR: RFC 0025 Accepted; ADR 0004 Accepted
Ubiquitous language: experimental Core, next tag, createDiagnosticsChannel, stage-only publication
Dependency direction: Form -> Core public API; Core does not import Form
Public API impact: none in this PR; workspace Core already exports the factory
Security / trust boundary: npm Trusted Publisher, protected npm-publish environment, no latest update
Lifecycle concerns: none for this documentation audit
File-size budget: <=250 preferred; review >300; >400 requires approved exception. No production source changes.
Function-size budget: <=40 preferred; >80 requires approved exception. No production source changes.
Required verification: packed Core consumers, Form published-Core coverage, pnpm validate, CI
Unresolved architecture decisions: none for this audit
```

System Design First lightweight exception: this is a documentation-only audit. No production
implementation. The proposed release sequence is recorded in
[`docs/designs/core-release-readiness/release-sequence.mmd`](../designs/core-release-readiness/release-sequence.mmd).

## 3. Core delta since published `0.1.0-experimental.2`

Published tag: `v0.1.0-experimental.2` at `4c896a9e20c109bf50743c89ac7364999d4528a0`.
Workspace `packages/core/package.json` remains `0.1.0-experimental.2` and is unchanged since that tag.

Core commits after that tag, oldest first:

- `51d14e1` prevent ambient scope from capturing computed dependency subscriptions
- `c3b1aff` release self-unsubscribed resources from owning scope immediately
- `0fa61ae` reject asynchronous work in Scope and Diagnostics execution contexts
- `419f416` neutralise abandoned async work to prevent unhandled promise rejections
- `9a9a78c` permit thenable values in computed tracking
- `576bc4e` deferred cycle guard and restored scope-graph hierarchy
- `1323fea` optimize notifier churn, guard runaway scheduler, harden diagnostics
- `326193a` keep subscribers alive across recompute races, throws, and scheduler cutoffs
- `c19e6fc` document Core computed caveat
- `28f4ced` P3b `createDiagnosticsChannel()` integration

Public API delta versus the published `.2` entrypoint:

- runtime: add `createDiagnosticsChannel`
- types: add `DiagnosticEventPackage`, `DiagnosticCount`, `DiagnosticEnumToken`,
  `DiagnosticEventSchema`, `DiagnosticFieldSchema`, `DiagnosticsChannel`,
  `DiagnosticsChannelOptions`, `DiagnosticsProducerNamespace`, `DiagnosticsProducerPackage`
- `DiagnosticEvent.package` widens from `"@vii-labs/core"` to `"@vii-labs/core" | "@vii-labs/form"`
- `Scope.use()` now returns an idempotent detach handle `() => void` instead of `void`

Existing State, Computed, Batch, Scope, and `createDiagnostics` exports remain. RFC 0025 and ADR
0004 classify the factory as experimental.

Observable behavior changes that the next changelog must describe:

- `scope.run()` and `diagnostics.run()` throw a `TypeError` when the callback returns a thenable or
  Promise. Callers must keep those callbacks synchronous.
- A scheduler or notifier flush that exceeds 10,000 jobs or notifications reports a runaway-cycle
  error and discards the remaining queued work.
- Computed subscribers now receive notifications that `.2` could drop after an intervening `get()`
  or a throwing recompute.
- TypeScript consumers that assumed `DiagnosticEvent.package` was only `"@vii-labs/core"` must accept
  the widened union.

These are pre-1.0 experimental changes. They are not strictly backward compatible for callers that
relied on the old behavior.

## 4. Registry, Changesets, and package metadata

Verified on 2026-12-27 from the npm registry:

| Item | Observed |
| --- | --- |
| Versions | `0.1.0-experimental.2` only, published 2026-08-17 00:15 CEST |
| `next` | `0.1.0-experimental.2` |
| `latest` | `0.1.0-experimental.2` (accidental; npm previously rejected removal) |
| Maintainer | `vitalii.kas` |
| Tarball | `https://registry.npmjs.org/@vii-labs/core/-/core-0.1.0-experimental.2.tgz` |
| Integrity | `sha512-IZHOleBsh8ZZcYpa4yo2EzCnbSP523vYGm0giAWXZLxN9NWaq9x34Vg2psw2e+V26CdtYyIC36JELveGjxuSPw==` |
| Provenance attestations | absent; `.2` was a local 2FA bootstrap publish |
| `@vii-labs/form` | unpublished (`E404`) |

Published `.2` tarball exports `createDiagnostics` and does not export `createDiagnosticsChannel`.

Changesets (`@changesets/cli` 3.0.0):

- `.changeset/pre.json` remains `{ "mode": "pre", "tag": "experimental" }`
- `.changeset/pre/experimental-core-candidate.md` is the already-applied `.2` record
- `pnpm changeset status` reports no packages to bump
- no pending Core changeset exists for the post-`.2` runtime and API changes
- `.changeset/preview-form-candidate.md` remains unconsumed because Form is private
- private adapters and CLI Core declare `@vii-labs/core` `>=0.0.0`, which Changesets reports as a
  prerelease-range warning; versioning still succeeds

A simulation in a disposable worktree showed that either a `patch` or a `minor` Core changeset
produces `0.1.0-experimental.3`. The same run rewrites the Form peer to `>=0.1.0-experimental.3`.
That would fail `packages/form/test/package-boundary.test.ts` and
`scripts/package-validation/validate-form.mjs`, which both pin `>=0.1.0-experimental.2`.

`packages/core/package.json` is public-configured with `publishConfig.tag: "next"`. The packed
workspace manifest is identical to the published `.2` manifest, so a future RC must apply a new
version before packing the candidate tarball. `packages/core/CHANGELOG.md` has only the `.2` entry.

## 5. Recommended version

Recommend `0.1.0-experimental.3` on npm `next`, using a `minor` Core changeset.

Justification:

- `.2` is already published and must not be rewritten
- the repository remains in Changesets experimental prerelease mode
- the next experimental increment after `.2` is `.3`, confirmed by the Changesets simulation
- a `minor` changeset matches the pre-1.0 policy for new features and documented breaking changes
- this is not a Stable `0.1.0` or `latest` release

Do not apply this version in the audit PR.

## 6. `publish-core.yml` inspection

The current workflow is a one-time `.2` bootstrap contract. It was not modified. All three recorded
runs (`.0`, `.1`, `.2`) failed.

| Control | Current state | Next-candidate requirement |
| --- | --- | --- |
| Trigger | `workflow_dispatch` only | keep manual |
| Confirm input | hardcoded `publish-v0.1.0-experimental.2` | must name the approved next version |
| Git ref | `refs/tags/v0.1.0-experimental.2` | must use the approved next tag and verify it is on `main` |
| Environment | `npm-publish`; one required reviewer `vitala89`, self-review allowed; only tag `v0.1.0-experimental.2` permitted | keep protected; replace the allowed tag with `v0.1.0-experimental.3` |
| Permissions | `contents: read`, `id-token: write` | keep |
| Toolchain | Node 22.17.0, npm 11.15.0 | keep at or above the staged-publishing minimums (npm 11.15.0, Node 22.14.0) and raise Node to at least 22.23.4 for the website build |
| Dependency audit | `pnpm audit --prod --json` over the whole workspace | remediated in [`PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md`](./PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md); re-run before publication |
| Dist-tag | `--tag next` | keep; do not pass `latest` |
| Stage-only | `npm stage publish` | keep |
| Provenance | `--provenance` | keep and verify the attestation after approval |
| Auth | workflow still passes `secrets.NPM_TOKEN` as `NODE_AUTH_TOKEN` | remove the token and use OIDC only |
| Version check | `pnpm release:core:check` asserts `.2` and requires `NPM_TOKEN` | assert the approved next version and reject token authentication |

The GitHub environment settings were read through the GitHub API. Repository docs record that the
bootstrap token was deleted and that Trusted Publisher is configured for stage-only publishing.
The npm Trusted Publisher settings were not inspected and remain an owner-verified external control.

## 7. Proposed secure release procedure

This procedure is a proposal. It is not authorized by this audit.

```mermaid
sequenceDiagram
  participant Owner
  participant Review as Independent review
  participant RC as RC preparation PR
  participant Main
  participant Tag as Release tag
  participant Env as npm-publish environment
  participant Npm as npm stage / 2FA

  Owner->>Review: Review the Core release-readiness audit PR
  Review->>Owner: Review outcome
  Owner->>Main: Merge the audit only
  Owner->>RC: Authorize RC preparation separately
  RC->>RC: Add Core changeset and apply 0.1.0-experimental.3
  RC->>RC: Keep Form peer and published .2 coverage
  RC->>RC: Retarget workflow and release check to .3, OIDC only, next tag only
  RC->>Review: Review the RC PR and CI evidence
  Review->>Owner: Review outcome
  Owner->>Main: Merge the RC after required CI
  Owner->>Env: Allow only the v0.1.0-experimental.3 tag
  Owner->>Tag: Create v0.1.0-experimental.3 on the approved commit
  Tag->>Env: Dispatch publish-core.yml on that tag
  Owner->>Env: Approve the protected environment
  Env->>Npm: Stage @vii-labs/core with --tag next and provenance
  Owner->>Npm: Inspect the staged tarball and tag
  alt Staged package is correct
    Owner->>Npm: Approve with npm 2FA
    Npm->>Owner: next=.3 and latest remains .2
  else Staged package is wrong
    Owner->>Npm: Reject with npm 2FA
    Npm->>Owner: next and latest remain .2
  end
```

### Release sequence

1. The owner separately authorizes RC preparation.
2. In the RC PR, add a `minor` Core changeset covering the §3 changes and migration notes.
3. Run `pnpm version:packages` and confirm `0.1.0-experimental.3`.
4. Restore the Form peer to `>=0.1.0-experimental.2` so the published `.2` compatibility coverage
   stays in place. RFC 0025 raises that peer in the later Form release PR.
5. Update `publish-core.yml` and `scripts/release-validation/validate-core-release-candidate.mjs`
   for `.3`. Remove `NODE_AUTH_TOKEN`, keep `--tag next`, and fail if the tag commit is not on `main`.
6. Resolve the production dependency audit failure in a separately reviewed dependency change, and raise the workflow Node version to at least 22.23.4.
7. Update the Core README and website acquisition text for `.3`.
8. Re-run validation, inspect the `.3` tarball, and record its digest.
9. After independent review and owner merge, the owner retargets `npm-publish` to the `.3` tag and
   confirms the npm Trusted Publisher allows only `npm stage publish` for `publish-core.yml` and
   `npm-publish`. Direct `npm publish` and `npm dist-tag` stay disabled.
10. The owner records the current dist-tags, creates `v0.1.0-experimental.3` on the approved commit,
    dispatches the workflow on that tag, and approves the environment.
11. The owner inspects the staged package with `npm stage view` and `npm stage download`, checks that
    its tag is `next`, and approves it with npm 2FA.
12. Verify `next` is `.3`, `latest` is still `.2`, the provenance attestation exists, and a clean
    install of `@vii-labs/core@next` exports `createDiagnosticsChannel`.

### Required approvals

1. Independent review and owner merge of this audit.
2. Separate owner authorization to prepare the RC.
3. Independent review and owner merge of the RC PR.
4. Owner approval of the immutable tag, protected environment, staged package, and npm 2FA.

### Risks

- An omitted `--tag` would default to `latest`. Keep the explicit flag and assert it in the release check.
- A leftover `NPM_TOKEN` would allow token fallback. Remove the reference and confirm no npm write tokens remain.
- Changesets rewrites the Form peer automatically. Check that diff in the RC PR.
- The repository-wide `experimental` prerelease mode also governs Form versioning.
- `latest` keeps serving `.2`, which lacks the factory. Documentation must keep pointing users to `@next`.
- The `npm-publish` environment allows self-review by the sole maintainer.
- The `subscription-disposal` microbenchmark is slower than `.2` on this host (§8).

### Recovery

- Before staging: fix forward on a new commit. Do not move a tag that has already been used.
- Staged but wrong: reject it with `npm stage reject` and npm 2FA. `next` and `latest` stay on `.2`.
- Workflow or staging failure: leave `.2` as the current `next` artifact and correct forward.
- After approval: do not unpublish or rewrite a published version. If needed, the owner can point
  `next` back to `.2` with `npm dist-tag add` and publish a corrective `.4`.
- If `latest` moves, record the incident and have the owner restore it to `.2`. Do not invent a
  placeholder stable version.
- Form remains private throughout this Core sequence.

## 8. Validation evidence

Local environment: Node `v22.24.0`, pnpm `10.12.4`, git `a450b3a`.

| Check | Result |
| --- | --- |
| `pnpm validate` | PASS; Core 94/94 tests, Form 542/542 tests |
| Packed Core, reference, React, Angular, Vue, and CLI Core consumers | PASS |
| Packed Form + published `@vii-labs/core@0.1.0-experimental.2` | PASS; diagnostics disabled |
| Mixed Core/Form `vii.trace` `0.1` | PASS |
| `pnpm test:browser` | PASS 198/198 |
| Exact-head CI Form performance | PASS 41/41; `construct1000MaxMs` 20.83 ms |
| Local `pnpm nx performance form` | FAIL `construct1000MaxMs` 181.429 ms, then 180.076 ms on rerun. Threshold unchanged. Canonical evidence remains CI. |
| `pnpm release:core:check` | PASS against the current `.2` contract |
| Packed workspace Core contents | PASS; 68 entries matching the allowlist, LICENSE and CHANGELOG present, deep imports rejected |
| Packed workspace Core `createDiagnosticsChannel` | PASS |
| ESM consumer of packed workspace Core | PASS; factory active; event `form.submission.started` |
| TypeScript consumer of packed workspace Core | PASS with `NodeNext` and `bundler` resolution |
| CJS `require("@vii-labs/core")` | FAIL `ERR_PACKAGE_PATH_NOT_EXPORTED`; Core declares ESM `import`/`types` only |
| CJS consumer using dynamic `import()` | PASS |
| Backward-compatible State/Computed/Scope/trace | PASS on packed workspace Core and published `.2` State |
| Core source sink scan | PASS; no `eval`, `new Function`, `fetch`, `XMLHttpRequest`, or `sendBeacon` |
| `pnpm audit --prod --json` | FAIL; 57 findings (1 critical, 21 high, 28 moderate, 7 low) in `apps/web` and `fixtures/vue`. `@vii-labs/core` has no runtime dependencies. |

CJS is not a declared Core contract. The next changelog should keep ESM as the supported module
format unless a separate RFC adds `require`.

### Size and performance

The Core Alpha budget in `docs/quality/PERFORMANCE_BUDGETS.md` does not define its measurement
method. The baseline reference of 11.8 kB raw / 4.4 kB gzip matches the Vanilla consumer output
recorded in `PROJECT_STATE.md`.

| Measurement | Published `.2` | Workspace Core |
| --- | ---: | ---: |
| esbuild minified bundle, raw / gzip | 6,473 / 2,642 B | 11,374 / 4,333 B |
| Unminified `dist/*.js`, raw / gzip | 20,944 / 4,244 B | 37,575 / 8,005 B |
| Packed tarball | 19,352 B | 29,472 B |

The minified bundle is within the 15.0 kB / 5.0 kB Alpha limit. The unminified output is not, and
the published `.2` output already exceeded the raw limit on that measure.

`pnpm benchmark:core` completed. A same-host comparison of the published `.2` and workspace builds
used three runs each with nine repetitions. Most cases were within about 11%. `subscription-disposal`
fell from about 6.7M to 3.1M ops/s in all three runs. The notifier now stores subscriptions in a
`Set`, which is the likely cause. The RC review should decide whether this is acceptable.

The Core Alpha throughput budgets are not met by either build on this host or by the committed
Apple M4 baseline. This audit does not reclassify Core as Alpha.

## 9. Release blockers for publication

These block publication, not RC preparation:

1. Package version, changelog, and packed tarball name are still `0.1.0-experimental.2`.
2. No pending Core Changeset covers the post-`.2` fixes and `createDiagnosticsChannel`.
3. `publish-core.yml` is hardcoded to `.2` and still references `NPM_TOKEN`.
4. `scripts/release-validation/validate-core-release-candidate.mjs` asserts the `.2` contract.
5. `pnpm audit --prod --json` failed at this baseline. [`PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md`](./PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md) resolves it, but the upgraded website requires Node `>=22.23.4`, so `publish-core.yml` must raise its Node 22.17.0 pin.
6. `npm-publish` permits only `v0.1.0-experimental.2`. Trusted Publisher settings must be reconfirmed.
7. Changesets would raise the Form peer to `.3`; the RC PR must keep it at `.2`.
8. Explicit owner approval for tag, staging, and npm 2FA is absent.
9. Form remains private; Form publication is a later separate gate.

## 10. Non-goals of this audit

- publishing or staging npm packages
- bumping versions, consuming Changesets, or creating tags
- modifying `publish-core.yml`, npm secrets, or protected environments
- publishing Form
- changing runtime behavior
- merging this PR

## 11. RC preparation record

Owner decision 2026-12-28 authorized RC preparation only. Tag creation, workflow dispatch, npm
staging or publication, npm or GitHub environment settings, Form publication, and merge remain
unauthorized.

### Preflight

Exact-head `main` `27f0539e3d8b868b5af23463896b3f9d2b2fb4bf` after PR #220:

- Validate [52351190673](https://github.com/kas-labs/vii/actions/runs/52351190673): PASS
- CodeQL [52351190658](https://github.com/kas-labs/vii/actions/runs/52351190658): PASS
- Local `pnpm validate` before RC changes: PASS

### Versioning

- Added a `minor` Core changeset covering the §3 changes, migration notes, and the ESM support
  statement.
- `pnpm version:packages` produced `@vii-labs/core@0.1.0-experimental.3`.
- Changesets skipped private `@vii-labs/form`. `.changeset/preview-form-candidate.md` was not
  consumed, deleted, or altered.
- Changesets rewrote the Form peer to `>=0.1.0-experimental.3`. The RC restored
  `>=0.1.0-experimental.2` so packed Form + published `.2` coverage stays in place.
- Form remains private at `0.1.0-experimental.1`.

### Workflow and release check

`publish-core.yml` and `scripts/release-validation/validate-core-release-candidate.mjs` now target
`.3`. The workflow is OIDC-only, keeps `npm stage publish --tag next --provenance`, pins Node
`22.23.4` and npm `11.15.0`, and fails if the tag commit is not on `main`. The token guard accepts
only an unset `NODE_AUTH_TOKEN` or the `actions/setup-node` placeholder
`XXXXX-XXXXX-XXXXX-XXXXX`, and fails on any other `NODE_AUTH_TOKEN` or any `NPM_TOKEN`. The
release check executes that guard script and asserts the packed Core README has no branch-specific
or pre-publication wording.

### Candidate tarball

Packed locally from the RC workspace after versioning:

| Item | Value |
| --- | --- |
| File | `vii-labs-core-0.1.0-experimental.3.tgz` |
| Size | 29,904 bytes packed; 117,954 bytes unpacked |
| Entries | 68, matching the Core allowlist, including `LICENSE`, `CHANGELOG.md`, and `README.md` |
| SHA-256 | `cc75e5bd926b060d9515b6ff4cfa938b7ae8c5d05d307e201ef8ff56ddd1677c` |
| SHA-512 | `e659c184c5a2e996835c21d45888358f1a04caabe6775f8d610ad577073eecc5dd03f1dad682e31723a48bf4b046da3036c8f412df86180452c33d4c03485df8` |
| npm integrity | `sha512-5lnBhMWi6ZaDXCHUWIg1jxoEyqvmd1+NYQrVdwc+7MXdA/Ha1oLjFyOki/SwRtowNsj0Et+GGARSwz1MA0hd+A==` |
| Runtime exports | `ScopeDisposalError`, `batch`, `computed`, `createDiagnostics`, `createDiagnosticsChannel`, `createScope`, `state` |

This digest is the RC inspection result. The published registry tarball was re-inspected after
publication and matches these size, entry, and digest values. See §12.

### Subscription-disposal benchmark

See §11.1. Recommendation: **accept** the regression for this experimental RC. Do not change
runtime code without a separate owner decision.

### RC validation

Local environment: Node `v22.24.0` for investigation and `v22.23.4` for `pnpm` scripts, pnpm
`10.12.4`.

| Check | Result |
| --- | --- |
| Exact-head `main` Validate / CodeQL on `27f0539` | PASS |
| Local `pnpm validate` before changes | PASS |
| `pnpm validate` after RC changes | PASS; Core 94/94, Form 542/542; packed Form + published `.2` PASS |
| `pnpm release:core:check` | PASS against the `.3` OIDC contract |
| `pnpm audit --prod --json` | PASS; 0 findings across 466 production dependencies |
| `pnpm pack:check` | PASS, including packed Form + published `@vii-labs/core@0.1.0-experimental.2` |
| `pnpm test:browser` | PASS 198/198 |
| `pnpm nx performance form` | FAIL locally: `construct1000MaxMs` 111.137 ms, then 110.458 ms on rerun. Threshold remains 100 ms. This RC does not change Form runtime. |
| PR Validate [52381116038](https://github.com/kas-labs/vii/actions/runs/52381116038) | PASS, including Form performance 41/41 and `construct1000MaxMs` 26.159 ms |
| PR CodeQL [52381116088](https://github.com/kas-labs/vii/actions/runs/52381116088) | PASS |
| `pnpm --filter @vii/web build` | PASS; 25 pages |
| `git diff --check` | PASS |

### Remaining publication blockers at RC completion

These blockers were open when the RC record was written. Publication evidence is in §12.

1. Independent review and owner merge of the RC PR.
2. Owner retarget of `npm-publish` to `v0.1.0-experimental.3` and reconfirmation of Trusted
   Publisher stage-only settings.
3. Owner tag, workflow dispatch, staged-package inspection, and npm 2FA.
4. Form remains private.

## 11.1 Subscription-disposal investigation

The official `subscription-disposal` microbenchmark repeatedly creates one State subscription and
immediately unsubscribes it, with no ambient Scope.

Same-host isolated comparison, Node `v22.24.0`, 50,000 iterations, 9 repetitions:

| Build | Median ops/s |
| --- | ---: |
| Published `@vii-labs/core@0.1.0-experimental.2` | 7,197,798 |
| Workspace `0.1.0-experimental.3` | 3,127,998 |

That reproduces the audit observation of about 6.7M to 3.1M ops/s.

Cause:

- `1323fea` changed notifier storage from an `Array` to a `Set` so unsubscribe is O(1) under
  fan-out churn.
- Isolated 1-element `Array.push`/`splice` measured about 7.4M–10.0M ops/s; `Set.add`/`delete`
  measured about 3.9M–4.4M ops/s.
- Default `SubscribeOptions = {}` allocation was not the cause.
- `c3b1aff` added detach-handle bookkeeping so a self-unsubscribed resource leaves its owning
  Scope immediately. That extra work is required for the leak fix.

The same `.3` runtime is faster where the Set and detach changes matter:

| Scenario | Published `.2` | Workspace `.3` |
| --- | ---: | ---: |
| Subscribe/unsubscribe with 100 live subscribers | 3,540,039 ops/s | 6,417,196 ops/s |
| 1,000 scoped subscribe/unsubscribe cycles, then `scope.dispose()` | 1,843 ops/s | 3,273 ops/s |

`.2` retained self-unsubscribed resources on the owning Scope until dispose. `.3` releases them
immediately. The official microbenchmark does not measure that path.

`docs/quality/PERFORMANCE_BUDGETS.md` does not set a subscription-disposal budget. Recommendation:
accept the microbenchmark regression for this experimental RC. A later runtime change needs owner
approval and must preserve O(1) fan-out unsubscribe and immediate Scope resource release.

## 12. Publication record

Verified on 2026-12-29 after the owner published `@vii-labs/core@0.1.0-experimental.3`.
This section records observed publication evidence. It does not authorize another release.

### Merge, tag, and main checks

- PR #221 merged as `e614f0430b9af117ca708542c9d8a2887c61256c`.
- Annotated tag `v0.1.0-experimental.3` was created on 2026-12-29 01:39 CET and peels to that
  commit. The tagged commit is on `main`.
- Exact-head `main` Validate
  [52393856199](https://github.com/kas-labs/vii/actions/runs/52393856199): PASS.
- Exact-head `main` CodeQL
  [52393856132](https://github.com/kas-labs/vii/actions/runs/52393856132): PASS.
- `npm-publish` now permits only the tag `v0.1.0-experimental.3`. The required reviewer remains
  `vitala89`, and self-review remains allowed.

### Publish workflow

Run [52418851693](https://github.com/kas-labs/vii/actions/runs/52418851693) was dispatched by
`vitala89` on tag `v0.1.0-experimental.3` at commit `e614f04`.

| Attempt | Result | Observed evidence |
| --- | --- | --- |
| 1 | FAIL | Environment protection rejected tag `v0.1.0-experimental.3`. The job had no steps. |
| 2 | FAIL | Validation through pack passed. `npm stage publish` signed provenance, then failed with npm `E401`. The owner reported that the npm Trusted Publisher configuration had status `Expired`, then deleted and recreated it. |
| 3 | CANCELLED | Cancelled during `Set up job`. |
| 4 | PASS | Finished 2026-12-29 01:58 CET. Toolchain: Node `v22.23.4`, npm `11.15.0`, pnpm `10.12.4`. Token guard accepted the `actions/setup-node` placeholder. `pnpm audit --prod --json` reported 0 findings across 466 production dependencies. Packed tarball matched the RC digest. `npm stage publish --tag next --provenance` staged `@vii-labs/core@0.1.0-experimental.3` with id `6bab9d8f-9404-4d81-82b1-9b2f33882bbf`. Provenance was published to the Sigstore transparency log at index `4616923129`. |

The workflow stages the package. The registry later made `.3` public. Registry metadata for
`@vii-labs/core@0.1.0-experimental.3` lists publisher `GitHub Actions` through Trusted Publisher
`github`, and approver `vitalii.kas`. Email addresses are omitted.

### Registry verification

Verified from the npm registry on 2026-12-29:

| Item | Observed |
| --- | --- |
| Versions | `0.1.0-experimental.2` and `0.1.0-experimental.3` |
| `next` | `0.1.0-experimental.3` |
| `latest` | `0.1.0-experimental.2` (accidental; not updated by this publication) |
| Published | 2026-12-29 02:03 CET |
| Maintainer | `vitalii.kas` |
| Approver | `vitalii.kas` |
| Publisher | `GitHub Actions`, Trusted Publisher `github` |
| Tarball | `https://registry.npmjs.org/@vii-labs/core/-/core-0.1.0-experimental.3.tgz` |
| Size | 29,904 bytes packed; 117,954 bytes unpacked |
| Entries | 68 |
| SHA-256 | `cc75e5bd926b060d9515b6ff4cfa938b7ae8c5d05d307e201ef8ff56ddd1677c` |
| SHA-512 | `e659c184c5a2e996835c21d45888358f1a04caabe6775f8d610ad577073eecc5dd03f1dad682e31723a48bf4b046da3036c8f412df86180452c33d4c03485df8` |
| npm integrity | `sha512-5lnBhMWi6ZaDXCHUWIg1jxoEyqvmd1+NYQrVdwc+7MXdA/Ha1oLjFyOki/SwRtowNsj0Et+GGARSwz1MA0hd+A==` |
| npm shasum | `121974ca0b8600901304131f6f1e50d670210e7d` |
| Provenance | present; SLSA provenance v1 and npm publish attestation |
| `@vii-labs/form` | unpublished |

The published tarball exports `ScopeDisposalError`, `batch`, `computed`, `createDiagnostics`,
`createDiagnosticsChannel`, `createScope`, and `state`. A clean install of `@vii-labs/core@next`
resolved to `0.1.0-experimental.3` and imported `createDiagnosticsChannel`. The packed README
matches the publication-status-independent text.

Users must still install the experimental channel with `@vii-labs/core@next`. The accidental
`latest` tag still points at `.2`.

### Clean-install TypeScript check

Run on 2026-12-29 in `/tmp/core-next-typecheck` with Node `v22.24.0`:

```text
npm init -y
npm install @vii-labs/core@next typescript@5.9.3 --ignore-scripts
npx tsc -p tsconfig.json --pretty false
```

The consumer imported `batch`, `computed`, `createDiagnostics`, `createDiagnosticsChannel`,
`createScope`, and `state`, and called `createDiagnosticsChannel`. `npm ls @vii-labs/core`
resolved to `0.1.0-experimental.3`. `tsc` exited 0.

### Packed Form compatibility with published Core `.3`

This check used a clean temporary project. Repository scripts were not changed. Existing packed
Form coverage against published `@vii-labs/core@0.1.0-experimental.2` remains in
`scripts/package-validation/validate-form.mjs`.

```text
pnpm --filter @vii-labs/form pack --pack-destination /tmp/form-core3-pack
```

The consumer installed that packed `@vii-labs/form@0.1.0-experimental.1` tarball and registry
`@vii-labs/core@0.1.0-experimental.3`
(`https://registry.npmjs.org/@vii-labs/core/-/core-0.1.0-experimental.3.tgz`).

```text
npm install --ignore-scripts
npx tsc -p tsconfig.json
node dist/main.js
```

Result: PASS. Type-check succeeded. The consumer imported Form and Core. `createDiagnosticsChannel`
was present. `form.submit()` returned `succeeded`. Form diagnostics were active and emitted
`form.submission.started`, `form.validation.started`, `form.validation.completed`,
`form.submission.submitting`, and `form.submission.succeeded`.

### Remaining gates

- `@vii-labs/form@0.1.0-experimental.2` is published on npm `next` with peer `@vii-labs/core >=0.1.0-experimental.3`. Form remains Preview, not Stable.
- Packed Form compatibility coverage against published `.2` remains in place.
- Before each later publication, confirm that the npm Trusted Publisher configuration is not expired.
- This record does not authorize a `latest` update, adapter publication, or another Core release.
