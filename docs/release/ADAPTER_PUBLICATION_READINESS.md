# Adapter Publication Readiness Audit

Status: documentation-only publication-readiness audit for `@vii-labs/react`,
`@vii-labs/angular`, and `@vii-labs/vue`.
This record documents verified registry, metadata, tarball, consumer, and
compatibility evidence.
It does not authorize publication, versioning, tag creation, staging, Trusted
Publisher configuration, workflow changes, RFC 0005 status changes, or merge.
The adapters remain private and experimental.

Audit baseline: `main` `13eeaf6226a0d01158e4ca20744d25f08d10775d` after PR #228.
Published Core: `@vii-labs/core@0.1.0-experimental.3` on npm `next`.
Accidental Core `latest`: `0.1.0-experimental.2`.
Published Form: `@vii-labs/form@0.1.0-experimental.2` on npm `next`.
RFC 0005 status: Draft. This audit does not change that status.

Owner publication decisions recorded on 2027-01-02 are in §16. Those
decisions do not authorize publication. RFC 0005 and
`docs/architecture/ADAPTER_CONTRACT.md` remain Draft after the later
alignment slice.

## 1. Recommendation

| Package | Verdict | Reason |
| --- | --- | --- |
| `@vii-labs/react` | **NO-GO** | Still `"private": true` at `0.0.0`. Missing public `publishConfig`, homepage, repository, bugs, keywords, and changelog. Core peer `>=0.0.0` does not satisfy npm installs of published experimental Core. Packed README is incomplete. RFC 0005 remains Draft. The official adapter does not run the shared compliance suite. No React publish workflow or Trusted Publisher exists. |
| `@vii-labs/angular` | **NO-GO** | Same private/metadata/peer/RFC/compliance/publication-path blockers. Packed README still describes a private package. Angular SSR rendering and hydration remain untested at the packed-consumer boundary. |
| `@vii-labs/vue` | **NO-GO** | Same private/metadata/peer/RFC/compliance/publication-path blockers. Packed README still describes a private package. Vue SSR rendering and hydration remain untested at the packed-consumer boundary. |
| Adapter publication | **NO-GO** | No adapter is ready for a first experimental publication on npm `next`. |
| Core publication | **PUBLISHED on `next`** | This audit does not authorize another Core release or a `latest` update. |
| Form publication | **PUBLISHED on `next`** | This audit does not authorize another Form release. |

Release-together recommendation: do **not** publish the three adapters in one
npm operation. Prepare them in one later release-candidate change so metadata,
Core peers, README wording, and compliance wiring stay aligned. After that RC
is reviewed and merged, publish **one package at a time**. Each name is a new
npm package and needs its own owner 2FA bootstrap, package-prefixed Git tag,
digest record, and later Trusted Publisher. A combined first publication would
multiply first-publish risk without removing those per-package gates.

This audit is the preparation record. Independent review and owner merge of the
documentation PR are required before any RC preparation. This PR does not start
RC preparation.

## 2. Preflight evidence

PR #228 merged as `13eeaf6226a0d01158e4ca20744d25f08d10775d`.

Exact-head `main` checks:

- Validate [52976900240](https://github.com/kas-labs/vii/actions/runs/52976900240): PASS.
- CodeQL [52976900245](https://github.com/kas-labs/vii/actions/runs/52976900245): PASS.

Required checks did not fail. The audit continued.

### Task triage

```text
Triage 6/10 (radius 1 · ambiguity 0 · risk 2 · verify 2 · unknowns 1)
Harness: Cursor Cloud Agent · Model: unknown (role: mid-tier) · Effort: high
Delegation: none · Grilling: no · Skills: aif-task-router, aif-docs-sync, aif-project-state-sync, aif-verification-gate
Context/load code: AGENTS.md, PROJECT_STATE.md, RFC 0005, ADAPTER_CONTRACT.md, FORM_PUBLICATION_READINESS.md, packages/react, packages/angular, packages/vue, packages/adapter-testing, scripts/package-validation
Approval: documentation mutation authorized by this audit; publication, versioning, workflow, secrets, RFC 0005 status, RC preparation, and merge not authorized
Budget: documentation-only PR · Stop when: audit PR is ready for independent review and owner merge, or required main CI fails
```

Smallest change that would lower the score: limit the task to recording npm
name availability only.

### Architecture preflight

```text
Architecture Preflight
Task: Framework adapter publication-readiness audit
Bounded context / owner: React, Angular, and Vue adapter edges; Core remains the published runtime peer
Canonical architecture sources:
- docs/architecture/ADAPTER_CONTRACT.md
- docs/governance/RELEASE_POLICY.md
- docs/governance/API_STABILITY.md
- docs/governance/PACKAGE_LIFECYCLE.md
- docs/governance/CORE_EXPERIMENTAL_RELEASE_SECURITY.md
- docs/release/FORM_PUBLICATION_READINESS.md
Relevant RFC / ADR: RFC 0005 Draft
Ubiquitous language: experimental adapter, next tag, first-publication bootstrap, ReadableState, compliance suite
Dependency direction: adapters -> Core public API and framework peers; Core does not import adapters
Public API impact: none in this PR
Security / trust boundary: first-publication 2FA bootstrap, later npm Trusted Publisher, no accidental latest movement
Lifecycle concerns: none for this documentation audit
File-size budget: <=250 preferred; review >300; >400 requires approved exception. No production source changes.
Function-size budget: <=40 preferred; >80 requires approved exception. No production source changes.
Required verification: packed adapter inspection, published-Core consumers, framework minimum tests, Changesets dry run, pnpm validate
Unresolved architecture decisions: owner must accept RFC 0005 updates, versions, dist-tag, Git tag names, Core peer range, and sequential publication before RC preparation
```

System Design First lightweight exception: this is a documentation-only audit.
No production implementation. The proposed later release sequence is:

```mermaid
flowchart TD
  A[Audit PR independent review and owner merge] --> B[Owner decisions: RFC 0005, versions, tags, Core peer]
  B --> C[Adapter RC preparation]
  C --> D[Compliance-suite wiring and remaining contract gaps]
  D --> E[Owner RFC 0005 acceptance]
  E --> F[Sequential first-publication bootstrap]
  F --> G[Per-package Trusted Publisher and later staged releases]
```

## 3. Current adapter state

Verified on 2026-12-31 from this commit and the npm registry:

| Item | `@vii-labs/react` | `@vii-labs/angular` | `@vii-labs/vue` |
| --- | --- | --- | --- |
| Registry | unpublished (`E404`) | unpublished (`E404`) | unpublished (`E404`) |
| Workspace version | `0.0.0` | `0.0.0` | `0.0.0` |
| `private` | `true` | `true` | `true` |
| Stability | `experimental` | `experimental` | `experimental` |
| Core peer | `>=0.0.0` | `>=0.0.0` | `>=0.0.0` |
| Framework peer | `react >=18.0.0` | `@angular/core >=17.0.0` | `vue >=3.2.0` |
| `publishConfig` | absent | absent | absent |
| `homepage` / `repository` / `bugs` / `keywords` | absent | absent | absent |
| `files` | `dist`, `README.md`, `package.json` | same | same |
| `exports` | `"."` types + import | `"."` types + import | `"."` types + import |
| `license` | `Apache-2.0` | `Apache-2.0` | `Apache-2.0` |
| `CHANGELOG.md` | absent | absent | absent |
| Packed LICENSE | present; matches root Apache-2.0 | present; matches root | present; matches root |

`@vii-labs` remains owned by `vitalii.kas`. `@vii-labs/adapter-testing` is also
unpublished. RFC 0005 still names `@kas-labs/vii-react`, `@kas-labs/vii-angular`,
and `@kas-labs/vii-vue`. The implemented packages use `@vii-labs/*`.

Repository packed-consumer fixtures currently install packed adapters with
packed workspace Core, React `19.2.8`, Angular `22.1.1`, and Vue `3.5.41`.
Those fixtures do not install published Core from npm.

## 4. Package metadata

All three packed manifests still contain `"private": true`. `npm publish` of
the current artifacts would refuse publication.

Public package metadata used by published Core and Form is absent:

- `publishConfig.access` / `publishConfig.tag: "next"`
- `homepage`, `repository`, `bugs`, `keywords`
- `CHANGELOG.md` in `files`

`license`, `type: "module"`, `sideEffects: false`, and the single `"."` export
map are present. Deep imports are not part of the declared contract.

LICENSE is packed even though `files` does not list it. pnpm includes the
repository Apache-2.0 `LICENSE`. The later RC should still list LICENSE
explicitly or keep the current pack behavior under a release check.

Packed `devDependencies` rewrite `workspace:*` to `@vii-labs/core@0.1.0-experimental.3`.
That rewrite is a pack artifact, not a published runtime dependency. Runtime
dependencies remain empty; frameworks and Core stay peers.

### README wording

None of the packed READMEs is publication-safe.

- React README ends with the fragment `request-isolated stores and provide equivalent initial data during hydration.` It does not state install, peer, SSR, or experimental-channel instructions.
- Angular README says the package is private while RFC 0005 remains Draft, and that packed proof currently runs against Angular 22.1.1.
- Vue README says the package is private while RFC 0005 remains Draft, and that packed proof currently runs against Vue 3.5.41.

The RC must rewrite each packed README so the same text is true in the
workspace candidate and after publication: install `@vii-labs/<adapter>@next`
with `@vii-labs/core@next`, keep experimental wording, and drop unpublished
claims.

## 5. Core lower bound

`@vii-labs/core >=0.0.0` is not a real lower bound.

Evidence:

1. npm registry versions of `@vii-labs/core` are only `0.1.0-experimental.2` and
   `0.1.0-experimental.3`. No `0.0.0` Core exists.
2. Published `.2` and `.3` both export `state`, `computed`, `batch`, and
   `ReadableState` with `get()` and `subscribe()`. Adapters import only that
   public readable contract. `.3` additionally exports `createDiagnosticsChannel`,
   which the adapters do not use.
3. pnpm clean consumers installed each packed adapter with published
   `@vii-labs/core@0.1.0-experimental.2`, `@vii-labs/core@latest` (`.2`), and
   `@vii-labs/core@next` (`.3`). Runtime smokes passed on both published Core
   versions.
4. npm `10.9.9` cannot install the current packed adapters with either
   published Core version. The peer `>=0.0.0` does not satisfy npm's
   prerelease matching for `0.1.0-experimental.2` or `.3` (`ERESOLVE`).
   pnpm `10.33.4` installs the same combination. Form's peer
   `>=0.1.0-experimental.3` installs with npm against Core `.3`.
5. A disposable rewritten React tarball whose only metadata change was Core
   peer `>=0.1.0-experimental.2` installed with npm against Core `.3`.

First compatible **published** Core version: **`0.1.0-experimental.2`**.

Recommended later RC peer: `>=0.1.0-experimental.2`. That range is the first
published Core that provides the adapter contract, and it is npm-resolvable.
Install docs must still tell users to use `@vii-labs/core@next`, because
accidental Core `latest` remains `.2`. The owner may raise the peer to `.3` for
channel alignment with Form; that is a policy choice, not an adapter API
requirement.

Changesets `3.0.0` already warns that the adapters and CLI Core
`must depend on the current version of @vii-labs/core: 0.1.0-experimental.3 vs >=0.0.0`.

## 6. Framework minimums

Claimed peers were tested, not assumed. Clean pnpm consumers installed the
packed adapter, published `@vii-labs/core@next`, and the named framework
version.

| Claim | Tested version | Result | Adjacent evidence |
| --- | --- | --- | --- |
| React `>=18.0.0` | `18.0.0` | PASS | SSR `renderToStaticMarkup` returned `<span data-value="2">2</span>`. A React 18.0.0 `react-test-renderer` client probe rendered `[0, 1]` across a State write and stopped after unmount. |
| React below claim | `17.0.2` | FAIL | Importing `@vii-labs/react` fails: `useSyncExternalStore` is not exported by React 17.0.2. |
| Angular `>=17.0.0` | `17.0.0` | PASS | `createViiSignal` read, updated, and froze after `dispose()`. `viiSignal` inside `runInInjectionContext` updated to `4` and stayed `4` after injector destroy. |
| Angular below claim | `16.2.12` | PASS for the tested APIs | `createViiSignal` and injection-context `viiSignal` both returned `3` after a State write. This is runtime evidence, not a support-window decision. |
| Vue `>=3.2.0` | `3.2.0` | PASS | `createViiRef` and scoped `useVii` passed; dispose froze the last value. |
| Vue below claim | `3.1.5` | FAIL | Adapter import fails: Vue 3.1.5 does not export `getCurrentScope`. |
| Current fixture pins | React `19.2.8`, Angular `22.1.1`, Vue `3.5.41` | PASS | Same smokes against Core `.2` and `.3` where matrixed. |

Recommended later RC peers, if the owner keeps the current claims:

- React `>=18.0.0`, verified as the first tested working major and as a hard
  fail on 17.0.2.
- Angular `>=17.0.0`, verified working. 16.2.12 also ran the tested APIs, so
  `17.0.0` is a claimed floor rather than the first runtime-compatible Angular
  version. Keep 17 unless the owner explicitly widens the window after more
  Angular 16 coverage.
- Vue `>=3.2.0`, verified as the first tested working version; 3.1.5 fails.

npm consumers of rewritten-peer tarballs also passed React 18.0.0, Angular
17.0.0, and Vue 3.2.0 against Core `next`.

## 7. Packed tarballs

Packed on this commit after building Core and the adapters:

```text
pnpm --filter @vii-labs/react pack --pack-destination /tmp/adapter-audit-pack
pnpm --filter @vii-labs/angular pack --pack-destination /tmp/adapter-audit-pack
pnpm --filter @vii-labs/vue pack --pack-destination /tmp/adapter-audit-pack
```

Local environment: Node `v24.24.0`, pnpm `10.12.4` workspace / `10.33.4` consumer
installs, npm `10.9.9`. Gzip OS byte `0x03`.

| Item | React | Angular | Vue |
| --- | --- | --- | --- |
| File | `vii-labs-react-0.0.0.tgz` | `vii-labs-angular-0.0.0.tgz` | `vii-labs-vue-0.0.0.tgz` |
| Packed size | 6,883 B | 6,189 B | 6,137 B |
| Uncompressed tar size | 26,112 B | 24,064 B | 23,552 B |
| Entries | 7 | 7 | 7 |
| Uncompressed tar SHA-256 | `a6edc9fc0b120ddc48fb163aff1885cce389d7ce93ebf07d4764d4544e2b60a6` | `3f5c9b3f1f9b516641298af6821e0d08bc73dbb53adb32cf3d2968293bc182e4` | `6e36e649de4ad15e6b8414b9085f96536df4ac5cdb668e0adf5c4e1512868c38` |
| Gzip SHA-256 | `4cd8e23d3d9260c2880d775f329c616c563416161d1a6a70eda1204f21e910b9` | `439898805aa09e7ac8747cfd610ccc0531f538c682204abd086045ef5725625c` | `86d1e70f058816d72e4a7e76b6f09df6cb8870d2adf7a0789609b9194d758a10` |
| Gzip SHA-512 | `f9ffe7a8a22e62e10d02b32264e0d5697c7b8f3485e8df4d3a43d27595ea4322b50eed5832d78bec6993f006aaae68ddca8ed504e3b02957ef09f5bb02f05507` | `2e2d1f216a8fb887d686841e9fa7543d340214405d7ea581f2426e02f3c8192113b779db24759cc06e6ddc9513b8046fa6a74c9b42add67c7fdcbf7b8c233258` | `b85fe47d08d1e8f75d4c575a68adee2f4c4462e3bfe1179147c1648484e39e92378060c551e2da24b54300e813e12cefce98f6cd49f41b24fca15d33537e2784` |
| npm integrity | `sha512-+f/nqKIuYuENArMiZODVaXx7jzSF6N9NOkPSdZXqQyK1Du1YMteL7GmT8Aaqrmjdyo7VBOOwKVfvCfW7AvBVBw==` | `sha512-Li0fIWqPuIfWhoQen6dUPTQCFEBdfqWB8kJuAvPIGSETt3nbJHWcwG5t3JUTuARvpqdMm0Kt1nx/3L97jCMyWA==` | `sha512-uF/kfQjR6PddTFdaaK3uL0xEYuO/4ReRR8FkhITjnpI3gGDFUeLaJLVDAOgT4Szvzpj2zUn0GyT8oV0zU34nhA==` |
| npm shasum | `16d2fbc550caf690ade5ecaf83983bbbeef245e1` | `5087d8a1d2a41ff12737945203179c2322c74d5c` | `24dd4de05d552e3a8d94dd68cfe7e562a9e0aba0` |

Tarball contents for each package:

```text
package/LICENSE
package/README.md
package/package.json
package/dist/index.d.ts
package/dist/index.d.ts.map
package/dist/index.js
package/dist/index.js.map
```

These digests are the current unpublished workspace artifacts. An RC that
changes version, README, `private`, peers, or `files` will produce different
tarballs. Re-inspect after versioning. Future publication checks must compare
uncompressed tar SHA-256 values, following the Form gzip OS-byte lesson.

### Clean consumers against published Core

Assignment path: pack each adapter, install it in a clean consumer with
published `@vii-labs/core` from npm.

| Installer | Current packed adapters + published Core | Result |
| --- | --- | --- |
| npm `10.9.9` | React, Angular, Vue | FAIL `ERESOLVE` because peer `>=0.0.0` does not accept experimental Core |
| pnpm | React + Core `.2` / `latest` / `next` | PASS install and SSR smoke |
| pnpm | Angular + Core `.2` / `next` | PASS install and `createViiSignal` smoke |
| pnpm | Vue + Core `.2` / `next` | PASS install and `createViiRef` / scoped `useVii` smoke |
| `tsc --strict --module nodenext` | packed React, Angular, Vue + Core `next` | PASS |

The repository `pnpm pack:check` path still installs packed adapters with
packed workspace Core, not published Core. This audit did not change that
script.

## 8. Public API, lifecycle, SSR, types, bundle, security

### Public API

| Package | Runtime exports | Public types |
| --- | --- | --- |
| `@vii-labs/react` | `useVii` | `ViiSelector`, `ViiEquality` |
| `@vii-labs/angular` | `viiSignal`, `createViiSignal` | `ViiSelector`, `ViiEquality`, `ViiSignalOptions`, `ViiSignalHandle` |
| `@vii-labs/vue` | `useVii`, `createViiRef` | `ViiSelector`, `ViiEquality`, `ViiRef`, `ViiRefHandle` |

Adapters depend on public `ReadableState` and do not reimplement State,
batching, or diagnostics. Packed JavaScript imports only the framework peer:
`react`, `@angular/core`, or `vue`. Framework runtimes are not bundled.

### Lifecycle and cleanup

- React `useVii` subscribes through `useSyncExternalStore`. Unit tests cover
  Strict Mode unmount, single unsubscribe, and no resubscribe on parent
  rerender. 14/14 React tests passed.
- Angular `viiSignal` binds cleanup to `DestroyRef`. `createViiSignal` returns
  an idempotent `dispose()`. 7/7 Angular tests passed.
- Vue `useVii` binds cleanup to the current effect scope. `createViiRef`
  returns an idempotent `dispose()`. Calling `useVii` outside a scope warns in
  development and leaks unless the caller uses `createViiRef`. 9/9 Vue tests
  passed.

Disposed **Computed** stores are only partly handled. After `computed.dispose()`,
Core `get()` throws `Computed is disposed`. Angular and Vue adapters keep the
last selected snapshot and do not throw. React disposed-store behavior was not
separately probed. RFC 0005 requires adapters to handle disposed stores.

### SSR

- React packed fixture and this audit's consumers render the current snapshot
  through `getServerSnapshot`, which currently reuses the client snapshot
  reader. Applications still own request-isolated stores and hydration data.
  Packed React output does **not** start with `"use client"`. Next.js App
  Router consumers may need that directive; Form's React adapter has it.
- Angular and Vue packed fixtures exercise explicit handles, not framework SSR
  renderers. Angular README says hydration-specific integration is not part of
  the provisional contract. Vue README says the adapter defines no hydration
  serialization contract.
- No adapter creates a process-wide user store.

### Types

Packed declarations type-check under `strict` / `nodenext` against published
Core `.3`. Selector overloads preserve snapshot and selected-value inference in
package tests.

### Bundle size

Measured from packed `dist/index.js` with esbuild `0.28.2` minify, framework
and Core marked external. These are artifact measurements, not release budgets.

| Package | Raw | Minified | Minified gzip |
| --- | --- | --- | --- |
| React | 3,903 B | 613 B | 371 B |
| Angular | 1,798 B | 705 B | 391 B |
| Vue | 1,733 B | 783 B | 508 B |

### Dependency and security posture

- Zero runtime dependencies. Frameworks and Core are peers.
- Packed adapter JavaScript has no `fetch`, XHR, WebSocket, `eval`, `innerHTML`,
  storage, cookie, or telemetry matches.
- Vue development warning reads `globalThis.process?.env?.NODE_ENV`. Node
  consumers have `process`. A real browser bundle without a `process` define
  was not executed.
- `pnpm audit --prod --json` reported 0 findings across 466 production
  dependencies.
- This is a bounded source and advisory review, not a penetration test.

### What is untested

- Official adapters running `@vii-labs/adapter-testing`
- Published compliance-suite package
- Diagnostic cause preservation
- React disposed-Computed rendering
- Angular and Vue framework SSR render and hydration
- Parallel SSR request isolation beyond separate store instances
- React `"use client"` / RSC import
- Real-browser Angular and Vue adapters
- Vue browser execution without Node `process`
- npm `11.x` peer resolution of the current `>=0.0.0` range
- 1,000-cycle adapter memory baselines
- Angular zoneless applications
- Trusted Publisher configuration and first publication

## 9. RFC 0005 comparison

RFC 0005 remains Draft. `docs/architecture/ADAPTER_CONTRACT.md` is also Draft
and still uses `@kas-labs/vii`. This audit does not change either status.
A later 2027-01-02 Draft alignment updates those documents to the implemented
`@vii-labs/*` packages. That alignment still does not accept RFC 0005.

Implemented adapters already follow the main design: thin host translation,
Core-owned snapshots/equality/batching, React `useSyncExternalStore`, Angular
Signals plus `DestroyRef`, Vue readonly shallow refs, no bundled framework.

Acceptance gaps the owner still needs closed or explicitly deferred:

1. Update package names from `@kas-labs/vii-*` to `@vii-labs/react`,
   `@vii-labs/angular`, and `@vii-labs/vue`. Vanilla remains Core itself.
2. Resolve or explicitly defer the unresolved RFC questions: final helper
   names, selector overloads, framework support windows, SSR hydration
   contract, adapter diagnostic event names, and whether wrappers share one
   package.
3. Publish or otherwise make available one compliance suite. The current suite
   is private, provisional, and exercised only by a Core-backed reference
   adapter. React, Angular, and Vue tests do not import it.
4. Make each official adapter pass that shared suite. Current suite cases:
   initial snapshot, updates, equal-selection suppression, nested batching,
   unsubscribe, disposal, request isolation, optional server snapshot. Missing
   RFC cases: disposed stores, diagnostic cause preservation, type inference
   as a suite case, packaging without bundled framework runtime.
5. Align `ADAPTER_CONTRACT.md` required capabilities that adapters do not yet
   claim: named stores and diagnostic metadata, documented hydration
   restoration, version-mismatch behavior.
6. Document public APIs with equivalent examples. Current adapter READMEs are
   short and not publication-safe.
7. Record tested support windows from §6 rather than leaving them unresolved
   if publication claims those peers.
8. Keep RFC 0005 Draft until the owner accepts the updated contract. Adapter
   publication of experimental packages still needs that owner decision,
   because official adapters are a public package-boundary change.

Until those items are done or explicitly deferred by the owner, RFC 0005
cannot be accepted from this audit.

## 10. Changesets pre mode

The repository is already in Changesets experimental prerelease mode:

```json
{ "mode": "pre", "tag": "experimental" }
```

`.changeset/config.json` does not enable `privatePackages.version`.
`@changesets/cli` is 3.0.0. Dry runs used disposable copies under `/tmp`. The
workspace, Changesets, and package versions were not modified.

### As-is, adapters still private

- `changeset version` left React, Angular, and Vue at `0.0.0`.
- Core stayed `0.1.0-experimental.3`. Form stayed `0.1.0-experimental.2`.
- Changesets warned that adapter Core peers `>=0.0.0` do not depend on the
  current Core version.

### Publishable adapters, experimental pre mode retained

A temporary copy set the three adapters `"private": false` and added minor
changesets.

| Package | Before | After |
| --- | --- | --- |
| `@vii-labs/react` | `0.0.0` | `0.1.0-experimental.0` |
| `@vii-labs/angular` | `0.0.0` | `0.1.0-experimental.0` |
| `@vii-labs/vue` | `0.0.0` | `0.1.0-experimental.0` |
| `@vii-labs/core` | `0.1.0-experimental.3` | unchanged |
| `@vii-labs/form` | `0.1.0-experimental.2` | unchanged |

`changeset pre enter preview` failed: `changeset pre enter cannot be run when in pre mode.`

Do not exit experimental pre mode to version adapters. That would also rewrite
Core and Form. Do not publish `0.0.0`. Recommended first versions, if the owner
accepts the dry run: `0.1.0-experimental.0` for each adapter. Do not apply
those versions in this audit PR.

## 11. npm names, tags, and first publication

### Name availability

On 2026-12-31:

| Name | Registry |
| --- | --- |
| `@vii-labs/react` | `E404`, available in the owned `@vii-labs` scope |
| `@vii-labs/angular` | `E404`, available |
| `@vii-labs/vue` | `E404`, available |
| `@vii-labs/adapter-testing` | `E404` |
| `@vii/react`, `@vii/angular`, `@vii/vue` | `E404`, but `@vii` is not project-owned |

Publish the `@vii-labs/*` names only.

### Dist-tag

Recommend npm `next`, matching Core and Form. Experimental adapters are not a
Stable or `latest` support promise. Set `"publishConfig": { "access": "public", "tag": "next" }`
in the later RC and pass `--tag next` on every first publication. The first
publication of a new package commonly occupies `latest` as well. That does not
make the adapters Stable. Packed READMEs must tell users to install
`@vii-labs/<adapter>@next` and `@vii-labs/core@next`.

### Git tag scheme

Recommend package-prefixed tags:

```text
react-v<version>
angular-v<version>
vue-v<version>
```

These names cannot collide with Core tags `v<version>` or Form tags
`form-v<version>`. Existing tags:

- `v0.1.0-experimental.0`
- `v0.1.0-experimental.1`
- `v0.1.0-experimental.2` peels to `4c896a9e20c109bf50743c89ac7364999d4528a0`
- `v0.1.0-experimental.3` peels to `e614f0430b9af117ca708542c9d8a2887c61256c`
- `form-v0.1.0-experimental.2` peels to `0829b219db08db999e02af7e7061de2736a5dc78`

Do not create `v0.1.0-experimental.0` or reuse a Core or Form tag for an
adapter. Example first tags if the dry-run versions are accepted:
`react-v0.1.0-experimental.0`, `angular-v0.1.0-experimental.0`,
`vue-v0.1.0-experimental.0`. This audit creates no tag.

### First-publication path

A new package needs a manual owner bootstrap before a Trusted Publisher can
exist.

Core `.2` and Form `.2` established the path:

1. Trusted Publisher cannot be configured until the package exists.
2. Staging a brand-new package failed for Core `.2`. Form's later first
   publication created a `0.0.0-stage` placeholder; that path was not
   re-verified here and is not an approved adapter bootstrap.
3. The owner publishes the reviewed tarball locally with interactive npm 2FA,
   `--access public`, and `--tag next`.
4. That first publication has no CI provenance attestation. Replacement
   evidence is: tag peels to the approved `main` commit; tarball built from
   that tag; recorded uncompressed tar SHA-256 compared with the registry
   artifact.
5. After the package exists, the owner configures a stage-only Trusted
   Publisher. Later versions use OIDC `npm stage publish --tag next --provenance`.

There is no adapter publish workflow. `publish-core.yml` is Core-only.
`publish-form.yml` accepts only `form-v<version>` tags. `npm-publish` currently
does not list adapter tags.

Because each adapter is a distinct new package, first publication stays
sequential even if the RC prepares all three together.

## 12. Release blockers

These block adapter publication. RC preparation can start only after this
audit is reviewed and the owner separately authorizes it.

### Shared publication blockers

1. All three packages remain `"private": true` at `0.0.0`.
2. Packed READMEs are not publication-safe.
3. Core peer `>=0.0.0` is not a real published lower bound and fails npm
   installs of published experimental Core.
4. Missing `publishConfig`, homepage, repository, bugs, keywords, and
   changelog.
5. RFC 0005 and `ADAPTER_CONTRACT.md` remain Draft. Owner acceptance is still
   required after compliance-suite evidence and before first publication.
6. Official adapters do not run the shared compliance suite.
7. No adapter release check, publish workflow, Trusted Publisher, or
   environment tag rule exists.
8. Packed repository consumers still install workspace Core rather than
   published Core.
9. Explicit owner authorization for RC preparation is absent.

### Package-specific blockers

- React: truncated README; no `"use client"` directive; disposed-store SSR
  path untested.
- Angular: SSR render/hydration untested; claimed `>=17.0.0` is verified, but
  16.2.12 also ran the tested APIs, so the support window remained an owner
  decision at audit time. The owner later kept `@angular/core >=17.0.0` on
  2027-01-02.
- Vue: SSR render/hydration untested; development warning depends on
  `process`; browser bundle without `process` is untested.

## 13. Follow-up slices

Do not start these slices from this audit.

1. **Audit review and merge**
   - Scope: independent review and owner merge of this documentation PR.
   - Acceptance: PR checks pass; RFC 0005 status unchanged; no package,
     workflow, tag, or registry change.
   - Status: merged as PR #229 at `b22c9dd`.

2. **Owner publication decisions**
   - Scope: decide versions, `next` dist-tag policy, Core peer, Git tag names,
     sequential publication order, and whether RFC 0005 must be Accepted
     before first experimental publication.
   - Acceptance: written owner decision. No implementation in that decision
     record unless separately authorized.
   - Status on 2027-01-02: recorded in §16. The decisions do not authorize
     publication, tagging, staging, or RC preparation.

3. **RFC 0005 and adapter-contract alignment**
   - Scope: update Draft RFC 0005 and `ADAPTER_CONTRACT.md` to implemented
     `@vii-labs/*` names, APIs, tested support windows, and explicit deferred
     questions. Do not accept the RFC in the same change unless the owner
     separately accepts it.
   - Acceptance: RFC text matches implemented adapters; remaining questions
     listed; status still Draft unless the owner accepts.
   - Status on 2027-01-02: Draft alignment is recorded in those documents.
     RFC 0005 remains Draft. Acceptance waits for compliance-suite evidence
     and a later owner decision before first publication.

4. **Adapter release-candidate preparation**
   - Scope: one RC that makes the three adapters publishable together:
     remove `private`, apply versions, add `next` publish metadata, raise Core
     peers to an npm-resolvable published Core range, rewrite READMEs, add
     changelogs, pin release checks, and install packed adapters with
     published Core using both pnpm and npm.
   - Acceptance: `pnpm validate` passes; npm and pnpm clean consumers succeed
     against published Core; packed READMEs stay true after publication;
     versions remain experimental; no tag or publication.

5. **Compliance-suite wiring**
   - Scope: run the shared suite against React, Angular, and Vue adapters; add
     missing disposed-store, diagnostic, type, and packaging evidence or record
     owner-approved deferrals.
   - Acceptance: each official adapter has suite evidence; gaps are closed or
     explicitly deferred; suite remains unpublished unless a separate decision
     publishes it.

6. **RFC 0005 acceptance**
   - Scope: owner acceptance after slices 3–5 evidence exists.
   - Acceptance: RFC 0005 status becomes Accepted only by owner decision.

7. **Sequential first publication**
   - Scope: after RC merge, publish one adapter at a time. Suggested order:
     React, Angular, Vue. Each package gets its own prefixed tag, owner 2FA
     bootstrap, digest comparison, and dist-tag inspection.
   - Acceptance: registry tarball uncompressed SHA-256 matches the RC record;
     `next` points at the published version; no workflow dispatch; later
     packages wait until the previous first publication is recorded.

8. **Trusted Publisher and later staged releases**
   - Scope: after each package exists, configure a stage-only Trusted
     Publisher, environment tag rule, and reviewed publish workflow.
   - Acceptance: later versions stage with provenance; first-publication
     bootstrap is not reused.

## 14. Non-goals of this audit

- preparing an adapter release candidate
- publishing, staging, or tagging any package
- bumping versions, consuming Changesets, or removing `"private": true`
- changing RFC 0005 status
- modifying runtime code, package manifests, workflows, npm secrets, or
  protected environments
- merging this PR
- starting the next slice

## 15. Validation evidence

Local audit environment: Node `v24.24.0`, pnpm `10.12.4`, npm `10.9.9`, git
`13eeaf6` before documentation edits.

| Check | Result |
| --- | --- |
| Exact-head `main` Validate [52976900240](https://github.com/kas-labs/vii/actions/runs/52976900240) | PASS |
| Exact-head `main` CodeQL [52976900245](https://github.com/kas-labs/vii/actions/runs/52976900245) | PASS |
| `pnpm --filter @vii-labs/adapter-testing test` | PASS 9/9 |
| `pnpm --filter @vii-labs/react test` | PASS 14/14 |
| `pnpm --filter @vii-labs/angular test` | PASS 7/7 |
| `pnpm --filter @vii-labs/vue test` | PASS 9/9 |
| Packed adapter inspection | PASS; digests in §7 |
| pnpm published-Core consumers | PASS for Core `.2` and `.3` |
| npm published-Core consumers of current tarballs | FAIL `ERESOLVE` |
| Framework minimum tests | PASS at claimed mins; React 17.0.2 and Vue 3.1.5 FAIL as expected |
| `pnpm audit --prod --json` | PASS; 0 findings across 466 production dependencies |
| `pnpm validate` | PASS; React 14/14, Angular 7/7, Vue 9/9, adapter-testing 9/9, Core 94/94, Form 542/542; packed Core/React/Angular/Vue consumers validated |
| `pnpm format:check` | PASS |
| `git diff --check` | PASS |

No package was published, staged, or tagged.

## 16. Owner publication decisions (2027-01-02)

The project owner recorded these first-publication decisions on 2027-01-02.
They do not authorize publication, tagging, staging, Trusted Publisher
configuration, workflow changes, version bumps, RFC 0005 acceptance, or
adapter release-candidate preparation.

| Decision | Recorded value |
| --- | --- |
| First versions | `0.1.0-experimental.0` for `@vii-labs/react`, `@vii-labs/angular`, and `@vii-labs/vue` |
| npm dist-tag | `next` |
| Core peer | `@vii-labs/core >=0.1.0-experimental.2` |
| Framework peers | React `>=18.0.0`; `@angular/core >=17.0.0`; Vue `>=3.2.0` |
| Git tags | `react-v<version>`, `angular-v<version>`, `vue-v<version>` |
| Publication order | One package at a time: React, then Angular, then Vue |
| RFC 0005 | Align the Draft now. Accept it only after compliance-suite evidence exists and before the first publication |

Workspace manifests on current `main` still declare version `0.0.0`,
`"private": true`, and Core peer `>=0.0.0`. Applying the recorded versions
and peers belongs to a later, separately authorized RC slice.

### Core peer range limitation

`>=0.1.0-experimental.2` matches published Core `0.1.0-experimental.2` and
`0.1.0-experimental.3`. It does not match a prerelease of a later minor, for
example `0.2.0-experimental.0`. npm and node-semver admit a prerelease only
when a comparator names a prerelease of the same `[major, minor, patch]`
tuple. The Core peer must be revisited at the next Core minor.

A disposable node-semver `7.8.6` check on 2027-01-02 confirmed:

| Version | `>=0.1.0-experimental.2` |
| --- | --- |
| `0.1.0-experimental.2` | matches |
| `0.1.0-experimental.3` | matches |
| `0.2.0-experimental.0` | does not match |
| `0.2.0` | matches |

Install docs must still tell users to use `@vii-labs/core@next`, because
accidental Core `latest` remains `0.1.0-experimental.2`.

### What these decisions do not do

- They do not start slice 4, adapter release-candidate preparation.
- They do not accept RFC 0005.
- They do not create Git tags or npm dist-tags.
- They do not change runtime code, tests, package manifests, versions,
  Changesets, workflows, or repository settings.
