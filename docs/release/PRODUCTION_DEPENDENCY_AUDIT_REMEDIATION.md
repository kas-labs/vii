# Production Dependency Audit Remediation

Status: remediation evidence. This record does not authorize versioning, Changeset consumption, tag
creation, workflow changes, npm staging, or publication.

Baseline: `main` `68dc45036ef2df63a91d64806621d8893151ea95` after PR #218.
Follows: [`CORE_EXPERIMENTAL_RELEASE_READINESS.md`](./CORE_EXPERIMENTAL_RELEASE_READINESS.md).

## 1. Recommendation

| Gate | Verdict | Reason |
| --- | --- | --- |
| Production dependency audit | **GO** | `pnpm audit --prod --json` reports 0 findings. |
| Core `0.1.0-experimental.3` RC preparation | **GO**, subject to separate owner authorization | The audit blocker is resolved. The RC change must also raise the `publish-core.yml` Node version to at least 22.23.4. |
| Core publication | **NO-GO** | Version, changelog, Changeset, workflow, environment tag, and owner approval remain outstanding. The current workflow's Node 22.17.0 cannot build the website. |
| Form publication | **NO-GO at this audit** | At this 2026-12-28 audit, `@vii-labs/form` remained private and unpublished. Later publication is recorded in `FORM_PUBLICATION_READINESS.md`. |

## 2. Preflight

PR #218 merged on 2026-12-28 00:29 CET. Exact-head `main` Validate
[52188290541](https://github.com/kas-labs/vii/actions/runs/52188290541) and CodeQL
[52188290547](https://github.com/kas-labs/vii/actions/runs/52188290547) passed.

```text
Triage 8/10 (radius 2 · ambiguity 1 · risk 2 · verify 2 · unknowns 1)
Harness: Cursor Cloud Agent · Model: unknown (role: frontier) · Effort: high
Delegation: none · Grilling: no · Skills: aif-task-router, aif-verification-gate, aif-docs-sync, aif-project-state-sync
Context/load code: apps/web, fixtures/vue, pnpm-lock.yaml, publish-core.yml, CORE_EXPERIMENTAL_RELEASE_READINESS.md
Approval: dependency mutation authorized by the task; publication, versioning, workflow, and merge not authorized
Budget: manifests, lockfile, and release-gate docs · Stop when: PR is ready for independent review and owner merge
```

Smallest change that would lower the score: limit the task to the Vue fixture patch upgrade.

```text
Architecture Preflight
Task: Production dependency audit remediation
Bounded context / owner: repository supply chain; apps/web and the Vue fixture
Canonical architecture sources:
- docs/governance/CORE_EXPERIMENTAL_RELEASE_SECURITY.md
- docs/release/CORE_EXPERIMENTAL_RELEASE_READINESS.md
- docs/security/SECURITY_ARCHITECTURE.md
Relevant RFC / ADR: none required
Ubiquitous language: production dependency audit, packed consumer, release gate
Dependency direction: unchanged; Core has no runtime dependencies
Public API impact: none
Security / trust boundary: third-party npm packages in the website and Vue fixture graphs
Lifecycle concerns: none
File-size budget: no production source changes
Function-size budget: no production source changes
Required verification: production audit, pnpm validate, website build, Vue and packed consumers, cross-browser, Dependency Review, CodeQL
Unresolved architecture decisions: none
```

System Design First lightweight exception: this change updates dependency versions only.

## 3. Findings before and after

`pnpm audit --prod --json` on the baseline reported 57 findings across 508 production dependencies:
1 critical, 21 high, 28 moderate, and 7 low. After remediation it reports 0 findings across 470
production dependencies. No advisory is muted and no workspace package is excluded.

| Package | Findings (C/H/M/L) | Before | Patched | After | Dependency path |
| --- | --- | --- | --- | --- | --- |
| `vite` | 1/1/4/1 | 8.2.1 | `>=8.2.5` | 8.4.6 | `apps/web > astro > vite` |
| `undici` | 0/7/9/3 | 8.10.0 | `>=8.12.2` | 8.14.1 | `apps/web > astro > unifont > undici` |
| `devalue` | 0/4/2/1 | 5.9.2 | `>=5.9.3` | 6.0.4 | `apps/web > astro > devalue` |
| `domutils` | 0/2/4/0 | 3.2.2 | `>=4.1.0` | 4.1.2 | `apps/web > astro > svgo > css-select > domutils` |
| `@vue/server-renderer` | 0/1/0/0 | 3.5.41 | `>=3.5.42` | 3.5.48 | `fixtures/vue > vue > @vue/server-renderer` |
| `sharp` | 0/1/0/0 | 0.35.4 | `>=0.35.5` | 0.35.6 | `apps/web > astro > sharp` |
| `http-cache-semantics` | 0/1/0/0 | 4.2.0 | `>=4.3.0` | 4.3.0 | `apps/web > astro > http-cache-semantics` |
| `parse5` | 0/1/0/0 | 7.3.0 | `>=8.1.1` | removed | `apps/web > @astrojs/starlight > @astrojs/mdx > rehype-raw > hast-util-raw > parse5` |
| `smol-toml` | 0/1/1/0 | 1.6.1 | `>=1.9.0` | 1.9.1 | `apps/web > @astrojs/starlight > @astrojs/markdown-satteri > @astrojs/internal-helpers > smol-toml` |
| `source-map-js` | 0/1/0/0 | 1.2.1 | `>=1.2.2` | 1.3.0 | `apps/web > @astrojs/starlight > astro-expressive-code > … > postcss > source-map-js` |
| `zod` | 0/1/0/0 | 4.4.3 | `>=4.6.6` | 4.6.7 | `apps/web > @astrojs/starlight > @astrojs/sitemap > zod` |
| `astro` | 0/0/2/2 | 7.2.9 | `>=7.4.7` | 7.5.3 | `apps/web > astro` |
| `css-what` | 0/0/3/0 | 7.0.0 | `>=8.1.0` | 8.1.0 | `apps/web > astro > svgo > css-what` |
| `postcss-selector-parser` | 0/0/2/0 | 6.1.4 | `>=6.1.6` | 6.1.6 | `apps/web > @astrojs/starlight > astro-expressive-code > … > postcss-nested > postcss-selector-parser` |
| `semver` | 0/0/1/0 | 7.8.5 | `>=7.8.6` | 7.8.6 | `apps/web > astro > semver` |

Exposure: the website is a static build of repository-owned content, and `fixtures/vue` is a private
test fixture. Most findings affect build tooling or the development server. The critical `vite`
finding concerns a network-exposed development server. `@vii-labs/core` has no runtime dependencies.

## 4. Dependency changes

| Manifest | Dependency | Before | After |
| --- | --- | --- | --- |
| `apps/web/package.json` | `astro` | 7.2.9 | 7.5.3 |
| `apps/web/package.json` | `@astrojs/starlight` | 0.41.10 | 0.43.4 |
| `fixtures/vue/package.json` | `vue` | 3.5.41 | 3.5.48 |
| `packages/vue/package.json` | `vue` (dev) | 3.5.41 | 3.5.48 |
| `packages/form/package.json` | `vue` (dev) | 3.5.41 | 3.5.48 |
| `package.json` | `esbuild` (dev) | supplied by Astro 7.2.9 | 0.28.2 |
| `package.json` | override `svgo>css-select` | none | 7.0.0 |
| `package.json` | override `svgo>css-what` | none | 8.1.0 |

- Astro 7.4.7 is the first release that fixes every Astro finding. Starlight 0.43 resolves
  `@astrojs/mdx` 8.2, which requires Astro `^7.5.0`, so Astro is pinned at 7.5.3.
- Transitive packages that remained on stale in-range versions were refreshed with `pnpm update`.
- `svgo@4.1.0` is the latest release and still declares `css-select@^6` and `css-what@^7`. The two
  overrides apply only under `svgo`. `css-select@7.0.0` brings `domutils@4.1.2`.
- Astro 7.5 no longer depends on `esbuild`. Form's Angular test transform and bundle measurement use
  Vite's optional `esbuild` peer, so the previously resolved `esbuild@0.28.2` is now declared at the root.

## 5. Compatibility evidence

Local environment: Node `v22.24.0`, pnpm `10.12.4`, clean `pnpm install --frozen-lockfile`.

| Check | Result |
| --- | --- |
| `pnpm audit --prod --json` | PASS; 0 findings |
| `pnpm validate` | PASS; Core 94/94, Form 542/542, Vue adapter 9/9, Vue fixture 1/1 |
| Website build | PASS; 25 pages, same routes as the baseline |
| Website docs rendering | Desktop layout matches the baseline; the mobile menu opens; no browser console errors |
| SVGO with overrides | 754 comparisons over upstream SVGO 4.1.0 plugin fixtures matched the unoverridden dependencies, including 34 inputs both rejected |
| Packed Core, reference, React, Angular, Vue, and CLI Core consumers | PASS |
| Packed Form consumers | PASS; Vue 3.3.13 and 3.5.41 |
| Packed Form + published `@vii-labs/core@0.1.0-experimental.2` | PASS |
| `pnpm test:browser` | PASS 198/198 |
| `pnpm nx performance form` | PASS 41/41; `construct1000MaxMs` 25.856 ms |
| Website build on Node 22.17.0 | FAIL; Astro 7.5.3 requires Node `>=22.23.4`. The baseline website builds on 22.17.0. |

## 6. Residual risks and blockers

1. **Publication toolchain.** `publish-core.yml` pins Node 22.17.0 and runs `pnpm validate`, which
   builds the website. Astro 7.5.3 refuses that Node version. Every Astro release that fixes all
   Astro findings requires Node `>=22.23.4`. The later RC change must raise the workflow's Node
   version. This remediation does not modify the workflow.
2. **Alternative not taken.** Astro 7.3.8 still supports Node 22.17.0. A lockfile-only trial with
   Starlight 0.42.11 and additional overrides left one moderate and one low Astro finding, so the
   production audit would still fail.
3. **SVGO overrides.** The overrides exceed SVGO's declared ranges. Remove them once SVGO depends on
   the patched majors.
4. **Development dependencies.** The development-dependency findings left by this change were
   remediated separately in
   [`DEVELOPMENT_DEPENDENCY_AUDIT_FOLLOW_UP.md`](../security/DEVELOPMENT_DEPENDENCY_AUDIT_FOLLOW_UP.md).
   They are outside the production audit gate.
5. **Packed Vue consumers.** The disposable packed-consumer checks still install Vue 3.5.41 and
   3.3.13. They are outside the workspace lockfile and keep the recorded compatibility matrix.
6. **Point-in-time result.** Re-run `pnpm audit --prod --json` immediately before any publication.
