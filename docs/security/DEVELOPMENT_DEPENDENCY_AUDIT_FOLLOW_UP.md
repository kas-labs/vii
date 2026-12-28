# Development Dependency Audit Follow-up

Status: remediation evidence. This record does not authorize advisory suppression,
publication-workflow changes, versioning, or publication.

Recorded: 2026-12-28.
Baseline: `main` `c99d24000f40b52d1904a0d2c554e96bf27b1a35` after PR #219.

## Scope

`pnpm audit --prod --json` reports 0 findings after the production remediation in
[`PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md`](../release/PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md).
This change remediates the development-dependency findings that PR #219 left open.

This work is separate from Core `0.1.0-experimental.3` release-candidate preparation. The
publication workflow's Node.js update also belongs to that later task.

## Preflight

PR #219 merged on 2026-12-28 03:52 CET. Exact-head `main` Validate
[52212676153](https://github.com/kas-labs/vii/actions/runs/52212676153) and CodeQL
[52212676131](https://github.com/kas-labs/vii/actions/runs/52212676131) passed.

```text
Triage 8/10 (radius 2 · ambiguity 1 · risk 2 · verify 2 · unknowns 1)
Harness: Cursor Cloud Agent · Model: unknown (role: frontier) · Effort: high
Delegation: none · Grilling: no · Skills: aif-task-router, aif-security-review, aif-verification-gate, aif-docs-sync, aif-project-state-sync
Context/load code: package.json, pnpm-lock.yaml, packages/form/package.json, nx.json, PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md
Approval: dependency mutation authorized by the task; publication, versioning, workflow, and merge not authorized
Budget: manifests, lockfile, and security docs · Stop when: PR is ready for independent review and owner merge
```

Smallest change that would lower the score: remediate only the three critical findings.

```text
Architecture Preflight
Task: Development dependency audit remediation
Bounded context / owner: repository supply chain; development toolchain
Canonical architecture sources:
- docs/security/SECURITY_ARCHITECTURE.md
- docs/release/PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md
- docs/governance/CORE_EXPERIMENTAL_RELEASE_SECURITY.md
Relevant RFC / ADR: none required
Ubiquitous language: development dependency audit, production dependency audit, packed consumer, override
Dependency direction: unchanged; Core has no runtime dependencies
Public API impact: none
Security / trust boundary: third-party npm packages in the development and test graph
Lifecycle concerns: none
File-size budget: no production source changes
Function-size budget: no production source changes
Required verification: full and production audits, pnpm validate, pack:check, browser tests, Form performance, website build, PR CI
Unresolved architecture decisions: none
```

System Design First lightweight exception: this change updates development dependency versions and
Nx configuration only.

## Result

Measured on 2026-12-28 with pnpm `10.12.4` and Node `v22.24.0`:

| Audit | Before | After |
| --- | --- | --- |
| `pnpm audit --json` | FAIL; 52 findings (3 critical, 24 high, 24 moderate, 1 low) across 822 dependencies | PASS; 0 findings across 830 dependencies |
| `pnpm audit --prod --json` | PASS; 0 findings across 470 dependencies | PASS; 0 findings across 466 dependencies |

No advisory is muted and no workspace package is excluded. The lower production dependency count
comes from pnpm deduplicating in-range transitive resolutions in the website graph.

## Findings before and after

| Package | Findings (C/H/M/L) | Before | Patched | After | Dependency path |
| --- | --- | --- | --- | --- | --- |
| `vite` | 1/1/4/1 | 8.2.1 | `>=8.2.5` | 8.2.6 | `. > vite` |
| `cross-spawn` | 1/2/0/0 | 7.0.6 | `>=7.1.1` | 7.1.2 | `. > eslint > cross-spawn` |
| `shell-quote` | 1/0/0/0 | 1.10.0 | `>=1.11.0` | 1.12.0 | `. > @changesets/cli > launch-editor > shell-quote` |
| `axios` | 0/8/6/0 | 1.18.0 | `>=1.22.0` | 1.22.0 | `. > axios` |
| `follow-redirects` | 0/3/0/0 | 1.16.0 | `>=1.16.2` | 1.16.3 | `. > axios > follow-redirects` |
| `brace-expansion` | 0/2/1/0 | 5.0.9 | `>=5.0.12` | 5.0.12, 5.1.6 | `. > eslint > minimatch > brace-expansion` |
| `happy-dom` | 0/2/1/0 | 20.14.5 | `>=21.0.4` | 21.0.4 | `packages/form > happy-dom` |
| `launch-editor` | 0/1/2/0 | 2.14.1 | `>=2.14.2` | 2.14.2 | `. > @changesets/cli > launch-editor` |
| `nx` | 0/2/1/0 | 23.1.0 | `>=23.2.1` | 24.1.1 | `. > nx` |
| `smol-toml` | 0/1/1/0 | 1.6.1 | `>=1.9.0` | 1.9.0 | `. > nx > smol-toml` |
| `ws` | 0/1/0/0 | 8.21.3 | `>=8.23.0` | 8.23.4 | `packages/form > happy-dom > ws` |
| `zod` | 0/1/0/0 | 4.4.3 | `>=4.6.6` | 4.6.7 | `. > zod`; `. > @angular/forms > zod` |
| `@vitest/mocker` | 0/0/2/0 | 4.1.10 | `>=4.1.12` | 4.1.12 | `. > vitest > @vitest/mocker` |
| `minimatch` | 0/0/2/0 | 10.2.5, 10.2.6 | `>=11.0.8` | 11.0.28 | `. > eslint > minimatch`; `. > nx > minimatch` |
| `semver` | 0/0/1/0 | 7.8.4 | `>=7.8.6` | 7.8.6 | `. > nx > semver` |
| `vitest` | 0/0/1/0 | 4.1.10 | `>=4.1.11` | 4.1.12 | `. > vitest` |

The two `minimatch` advisories each affected two installed versions, so metadata counted 52
findings across 50 advisories.

## Dependency changes

| Location | Dependency | Before | After |
| --- | --- | --- | --- |
| `package.json` | `vite` | 8.2.1 | 8.2.6 |
| `package.json` | `vitest` | 4.1.10 | 4.1.12 |
| `package.json` | `nx` | 23.1.0 | 24.1.1 |
| `package.json` | `eslint` | 10.8.0 | 10.15.0 |
| `package.json` | `typescript-eslint` | 8.65.0 | 8.73.0 |
| `package.json` | `axios` | 1.18.0 | 1.22.0 |
| `package.json` | `zod` | `^4.4.3` | `^4.6.6` |
| `packages/form/package.json` | `happy-dom` (dev) | `^20.14.5` | `^21.0.4` |
| `scripts/package-validation/validate-form.mjs` | `happy-dom` (packed-consumer harness) | 20.0.10 | 21.0.4 |
| `package.json` | override `axios` | 1.18.0 | removed |
| `package.json` | override `brace-expansion` | 5.0.9 | removed |
| `package.json` | override `nx>minimatch` | none | 11.0.28 |

- Vite 8.2.6 is the first published release after the `>=8.2.5` fix. Vitest stays on 4.1.
- ESLint 10.15.0 and typescript-eslint 8.73.0 are the first releases of each that depend on
  `minimatch` 11.
- Nx 23.2.1 fixes the Nx advisories but keeps `minimatch` 10.2.5. Nx 23.3 adds `undici` 7.29.0,
  which has its own advisories. Overriding Nx 23 to `minimatch` 11 is unsafe because Nx 23 calls
  `minimatch.makeRe`, which `minimatch` 11 removed. Nx 24.1.1 is the first Nx release that depends
  on `minimatch` 11 and `semver` 7.8.6.
- Nx 24.1.1 pins `minimatch` 11.0.8, which has a low advisory fixed in 11.0.10. The `nx>minimatch`
  override uses the 11.0.28 release already resolved for ESLint.
- The `axios` and `brace-expansion` overrides are removed because every remaining consumer now
  resolves a patched version on its own.
- Stale in-range resolutions of `cross-spawn`, `launch-editor`, `shell-quote`, `ws`, and `zod`
  under `@angular/forms` were refreshed in the lockfile. `@changesets/cli` stays at 3.0.0.
- happy-dom 21 is required because no 20.x release fixes the high advisories. The two Form tests
  that use happy-dom do not load stylesheets or iframes, so the new defaults need no configuration.

## Nx 24 configuration

- `nx.json` sets `neverConnectToCloud: true`. Without it, Nx 24 contacts `cloud.nx.app` at the start
  of a task run and sends the GitHub repository slug to build an onboarding link. A local socket
  probe observed that connection before the setting and no connection after it.
- The root `lint`, `typecheck`, `test`, and `build` scripts pass `--outputStyle=static`. Nx 24
  otherwise hides successful task output in CI, which would remove the test counts from Validate
  logs.

## Compatibility evidence

Local environment: Node `v22.24.0`, pnpm `10.12.4`, `pnpm install --frozen-lockfile`.

| Check | Result |
| --- | --- |
| `pnpm validate` | PASS; Core 94/94, Form 542/542, CLI Core 48/48, React 14/14, Angular 7/7, Vue 9/9 |
| Nx | PASS; all 13 projects resolve and every configured target runs |
| ESLint | PASS; root and 12 project lint targets |
| Vite and Vitest | PASS; 12 test targets and the Vite 8.2.6 browser test server |
| Changesets | PASS; `pnpm changeset status` exits 0 and reports no packages to bump |
| `pnpm pack:check` | PASS; Core, reference, React, Angular, Vue, CLI Core, and Form consumers |
| Packed Form + published `@vii-labs/core@0.1.0-experimental.2` | PASS |
| `pnpm test:browser` | PASS 198/198 |
| `pnpm nx performance form` | PASS 41/41; `construct1000MaxMs` 28.308 ms |
| `pnpm --filter @vii/web build` | PASS; 25 pages |

## Residual risks

1. **Unresolved findings.** None in the workspace lockfile at the time of measurement.
2. **`nx>minimatch` override.** The override exceeds Nx's exact pin within the same major. Remove
   it once Nx depends on a patched `minimatch`.
3. **SVGO overrides.** The `svgo` overrides from PR #219 remain because SVGO 4.1.0 is still the
   latest release.
4. **Nx 24.** This is a major upgrade. The repository uses only `nx:run-commands` targets and no Nx
   plugins. Removing `neverConnectToCloud` would restore the Nx Cloud onboarding request.
5. **Disposable packed consumers.** Packed-consumer checks still install the recorded framework
   compatibility versions, including Vue 3.5.41 and 3.3.13, outside the workspace lockfile.
6. **Research baselines.** Historical HTTP and Schema benchmark results were measured with
   `axios@1.18.0` and `zod@4.4.3`. Reruns now use `axios@1.22.0` and `zod@4.6.7`.
7. **Point-in-time result.** Re-run both audits before any publication. This record is not a
   publication approval.
