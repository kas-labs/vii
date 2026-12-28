# Development Dependency Audit Follow-up

Status: open security follow-up. This record does not authorize dependency upgrades, advisory
suppression, publication-workflow changes, versioning, or publication.

Recorded: 2026-12-28.
Baseline: PR #219 production audit remediation.

## Scope

`pnpm audit --prod --json` reports 0 findings after the production remediation in
[`PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md`](../release/PRODUCTION_DEPENDENCY_AUDIT_REMEDIATION.md).
`pnpm audit --json` still reports development-dependency findings. Those findings are outside the
production audit gate and are not remediated by PR #219.

This follow-up is separate from Core `0.1.0-experimental.3` release-candidate preparation. The
publication workflow's Node.js update also belongs to that later task.

## Current result

Measured on 2026-12-28 with pnpm `10.12.4` and Node `v22.24.0`:

| Audit | Result |
| --- | --- |
| `pnpm audit --prod --json` | PASS; 0 findings |
| `pnpm audit --json` | FAIL; metadata reports 3 critical, 24 high, 24 moderate, and 1 low finding |

## Findings

| Package | Findings (C/H/M/L) | Installed | Patched | Dependency path |
| --- | --- | --- | --- | --- |
| `vite` | 1/1/4/1 | 8.2.1 | `>=8.2.5` | `. > vite` |
| `cross-spawn` | 1/2/0/0 | 7.0.6 | `>=7.1.1` | `. > eslint > cross-spawn` |
| `shell-quote` | 1/0/0/0 | 1.10.0 | `>=1.11.0` | `. > @changesets/cli > launch-editor > shell-quote` |
| `axios` | 0/8/6/0 | 1.18.0 | `>=1.22.0` | `. > axios` |
| `follow-redirects` | 0/3/0/0 | 1.16.0 | `>=1.16.2` | `. > axios > follow-redirects` |
| `brace-expansion` | 0/2/1/0 | 5.0.9 | `>=5.0.12` | `. > eslint > minimatch > brace-expansion` |
| `happy-dom` | 0/2/1/0 | 20.14.5 | `>=21.0.4` | `packages/form > happy-dom` |
| `launch-editor` | 0/1/2/0 | 2.14.1 | `>=2.14.2` | `. > @changesets/cli > launch-editor` |
| `nx` | 0/2/1/0 | 23.1.0 | `>=23.2.1` | `. > nx` |
| `smol-toml` | 0/1/1/0 | 1.6.1 | `>=1.9.0` | `. > nx > smol-toml` |
| `ws` | 0/1/0/0 | 8.21.3 | `>=8.23.0` | `packages/form > happy-dom > ws` |
| `zod` | 0/1/0/0 | 4.4.3 | `>=4.6.6` | `. > zod` |
| `@vitest/mocker` | 0/0/2/0 | 4.1.10 | `>=4.1.12` | `. > vitest > @vitest/mocker` |
| `minimatch` | 0/0/2/0 | 10.2.5, 10.2.6 | `>=11.0.8` | `. > eslint > minimatch`; `. > nx > minimatch` |
| `semver` | 0/0/1/0 | 7.8.4 | `>=7.8.6` | `. > nx > semver` |
| `vitest` | 0/0/1/0 | 4.1.10 | `>=4.1.11` | `. > vitest` |

Root `axios` is pinned to 1.18.0 and `brace-expansion` is overridden to 5.0.9. Both pins predate
these advisories.

## Required follow-up

1. Remediate these development-dependency findings in a separately reviewed security change.
2. Do not mute advisories or exclude workspace packages to obtain a passing full audit.
3. Keep the production audit at 0 findings.
4. Re-run `pnpm audit --json` and `pnpm audit --prod --json` after that change.
5. Do not treat this record as a publication approval or as a substitute for the production audit.
