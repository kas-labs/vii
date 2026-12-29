# Core Experimental Release Security Readiness

Status: publication evidence for `@vii-labs/core@0.1.0-experimental.3` on npm `next`.
This record documents the verified `.3` publish run and registry result. It does not authorize
another tag, workflow dispatch, publication, `latest` update, or environment change.

## Purpose

This record defines the minimum supply-chain evidence and maintainer-controlled setup for
experimental `@vii-labs/core` publication on npm's `next` tag. `.3` is published on `next`.
`latest` remains the accidental `.2` tag. This file remains a runbook for later candidates.
A later workflow dispatch still requires a separate owner publication decision.

## Current repository evidence

| Control | Current evidence | Release-time requirement |
| --- | --- | --- |
| Source review | GitHub CodeQL scans JavaScript/TypeScript and Actions on pull requests and `main`. | Pass on the release commit. |
| Dependency review | GitHub Dependency Review fails pull requests for high-severity dependency changes. | Pass on the release pull request. |
| Repository policy | Governance validates branch names, Conventional Commit subjects, and forbidden attribution. | Pass on the release pull request. |
| Build and consumer proof | `pnpm validate` includes tests, builds, and packed clean consumers. | Re-run from the intended release commit. |
| Production dependency audit | Publish run [52418851693](https://github.com/kas-labs/vii/actions/runs/52418851693) attempt 4 ran `pnpm audit --prod --json` and reported 0 info, low, moderate, high, and critical findings across 466 production dependencies. | Re-run immediately before each later publication and retain the result with the release record. |
| Artifact boundary | The published `.3` registry tarball is 29,904 bytes, 68 entries, SHA-256 `cc75e5bd926b060d9515b6ff4cfa938b7ae8c5d05d307e201ef8ff56ddd1677c`, and matches the RC digest. | Re-inspect each later candidate tarball from its approved tag before publication. |
| Registry preflight | The original `@vii` namespace is owned by an unrelated npm user; `@vii-labs` is owned by `vitalii.kas`. After `.3` publication, `next` is `0.1.0-experimental.3` and accidental `latest` remains `0.1.0-experimental.2`. | Confirm package ownership and dist-tags immediately before each future publication; users must install experimental versions through `@next`. |
| Publisher toolchain | Publish run attempt 4 used Node `v22.23.4`, npm `11.15.0`, and pnpm `10.12.4`. | Keep Node `>=22.23.4` and npm `>=11.5.1` on the protected release runner and record the exact versions. |
| Token authentication | Attempt 4 accepted the `actions/setup-node` placeholder `NODE_AUTH_TOKEN=XXXXX-XXXXX-XXXXX-XXXXX` and did not use an npm token. The guard still fails on any other `NODE_AUTH_TOKEN` or any `NPM_TOKEN`. | Keep OIDC trusted publishing only. |
| Tag provenance | Tag `v0.1.0-experimental.3` peels to `e614f0430b9af117ca708542c9d8a2887c61256c` on `main`. Attempt 4 checked out that tag and passed the ancestry check. Published `.3` has npm provenance. | Re-run the ancestry check on each later immutable tag. |

The audit is a point-in-time registry result, not a claim that future dependency resolution is safe.
It must never be fixed automatically as part of a release.

## Current external setup

On 2026-08-16, the repository gained a protected `npm-publish` GitHub Environment. It requires the
sole maintainer `vitala89` to approve and, by explicit maintainer decision, permits self-approval
because no independent reviewer is available. The bootstrap deployment policy permitted only the exact
`v0.1.0-experimental.2` tag. The `.0` bootstrap failed before publication because `@vii` is not
project-owned. The `.1` direct bootstrap for `@vii-labs` also failed before publication when npm required
interactive 2FA. The `.2` staged bootstrap then failed because the package did not yet exist; the
maintainer published the reviewed `.2` artifact locally with 2FA. The bootstrap secret has been deleted. npm Trusted Publisher is configured for
`publish-core.yml` with stage-only permission (`createStagedPackage`); the npm bootstrap token is revoked.
On 2026-12-29 the Environment permits only the tag `v0.1.0-experimental.3`. Publish run
[52418851693](https://github.com/kas-labs/vii/actions/runs/52418851693) attempt 1 failed because
that tag was not yet allowed. Attempt 2 failed at staging with npm `E401`. The owner reported that
the npm Trusted Publisher configuration had status `Expired`, then deleted and recreated it.
Attempt 4 staged `.3` with provenance. The registry then published `.3` on `next`. `latest`
remained `.2`. Registry metadata lists approver `vitalii.kas`.

## External maintainer setup

The following controls require npm and GitHub maintainer authority and cannot be proven from this
repository alone:

1. Confirm that the `@vii-labs` npm scope remains owned by the intended maintainers and that
   `@vii-labs/core` is available for this publication.
2. Create a protected GitHub Environment named `npm-publish` with required human reviewers and rules
   restricting it to the release tag or protected `main` as approved by maintainers.
3. After the first package exists and the reviewed future publish workflow is prepared, configure npm
   Trusted Publisher with GitHub owner
   `kas-labs`, repository `vii`, that exact workflow filename, the `npm-publish` environment, and the
   `npm stage publish` allowed action only. The workflow must not receive permission for direct
   publication; npm 2FA approval remains the separate human release gate.
4. Remove or restrict any automation npm write tokens. The release workflow must use OIDC and must not
   receive a long-lived `NODE_AUTH_TOKEN`.
5. Record the GitHub environment protection and npm Trusted Publisher configuration in the release PR
   without copying credentials, OIDC tokens, or sensitive account information into the repository.

npm Trusted Publishing uses short-lived OIDC identity rather than a long-lived npm token and generates
provenance automatically for public packages published from public repositories. It requires npm CLI
11.5.1+ and Node.js 22.14+; the release runner must meet those minimums even though ordinary repository
CI currently uses Node 22. See [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) and
[npm provenance](https://docs.npmjs.com/generating-provenance-statements/).

## First-publication bootstrap exception

npm requires a package to exist before a Trusted Publisher or staged publication can be configured. The
first Core candidate therefore requires one maintainer-run direct publication of the reviewed `.2`
artifact with npm's interactive 2FA. Run it locally as `vitalii.kas` from the exact release tag; do not
put an OTP in the repository, a GitHub secret, an issue, a pull request, or chat. The protected `.2`
workflow attempted staged publication and failed closed with npm E404 because the package did not yet
exist; it must not be retried for `.2`. After the manual bootstrap creates `@vii-labs/core`, prepare a
new reviewed candidate workflow using OIDC and `npm stage publish --provenance`, approve that staged
candidate with 2FA, and revoke the bootstrap token. This exception does not permit future token-based
publications.

The short-lived bootstrap token has been removed from GitHub and revoked from npm after the manual
publication. Do not place tokens or OTPs in a repository secret, local file, issue, pull request, or chat.

## Future publish workflow contract

The separately reviewed workflow must be manual and protected, not triggered by ordinary pushes or
pull requests. It must:

- run only on a GitHub-hosted runner after the protected `npm-publish` environment approval;
- grant only `contents: read` and `id-token: write`; the latter can mint an OIDC token but does not by
  itself grant write access to a resource;
- check out the approved immutable release tag and verify it is the intended commit;
- use a clean install with the locked dependency graph, build, test, pack, inspect the Core tarball,
  and re-run the production dependency audit before `npm stage publish`;
- stage only `@vii-labs/core`, only with `--tag next`, and only after verifying the applied version is
  the approved candidate; require a separate npm
  2FA approval before it becomes public;
- fail closed if the package is still private, the version/tag differs, release evidence is missing,
  npm authentication falls back to a token, or any validation fails;
- write no secrets, package contents, diagnostics values, source uploads, telemetry, or arbitrary
  executable project configuration to external services.

GitHub documents that `id-token: write` only permits requesting the OIDC token; resource access is
still defined by the receiving service's trust policy. See [GitHub OIDC permissions](https://docs.github.com/en/actions/reference/security/oidc).

## Release approval order

1. Approve a dedicated release change containing the workflow, the prerelease changeset application,
   generated Core changelog, and version update. Core is already public; do not treat this as a first
   `private` removal.
2. Configure the external GitHub Environment and npm Trusted Publisher against the reviewed workflow.
   Before each publication, confirm that the Trusted Publisher configuration is not expired.
3. Re-run all release-time evidence at the immutable candidate commit and review the tarball.
4. Obtain explicit maintainer approval for the tag and the one-time publish run.
5. Verify the npm `next` artifact, version, provenance, approver, and public package contents after
   publication; record the result and any incident/rollback action.

No step authorizes `latest`, adapters, CLI packages, telemetry, transport, or automatic future
publications. A failed or partial publication follows the corrective-release policy in
`RELEASE_POLICY.md`; published versions are never rewritten.
