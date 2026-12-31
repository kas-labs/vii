# Experimental Core Release Decision

Status: `@vii-labs/core@0.1.0-experimental.3` is published on npm `next`. `latest` remains the accidental `.2` tag. This is not a Stable release.

## Decision

Vii is licensed under Apache-2.0. The first public package was `@vii-labs/core@0.1.0-experimental.2`.
It replaced the unpublishable `@vii/core` candidate after confirming that `@vii` is not
project-owned. The current experimental channel is `@vii-labs/core@0.1.0-experimental.3` on npm
`next`. Core remains experimental and is not a production-support promise. An accidental `latest`
tag still points at `.2`; future candidates must not intentionally update `latest`.

Users must install the experimental channel explicitly with `@vii-labs/core@next`.

React, Angular, Vue, and CLI Core remain private workspace packages.
`@vii-labs/form@0.1.0-experimental.2` is published on npm `next` and remains Preview, not
Stable. Adapters and CLI Core still need their own consumer, compatibility, and release
decisions.

## Preconditions

- keep `@vii-labs/core` runtime-neutral, value-free in diagnostics, and free of hidden network or
  telemetry behavior;
- maintain the Core reference consumer that installs the packed Core artifact rather than a
  workspace alias;
- maintain the adopted changeset workflow and completed public Core package metadata; prepare the
  Core release changeset, changelog entry, known limitations, and support statement;
- validate the candidate package contents, public exports, Node compatibility, performance baseline,
  security scan, and clean-consumer installation;
- configure protected npm trusted publishing and provenance; do not store long-lived registry
  credentials in the repository; follow `CORE_EXPERIMENTAL_RELEASE_SECURITY.md` for evidence and
  external maintainer setup;
- obtain explicit approval for the release commit, tag, and npm publication.

## Release preparation record

The `.2` Changeset was applied for the first experimental publication. The `.3` release applied a
`minor` Core Changeset covering the post-`.2` fixes, `createDiagnosticsChannel`, migration notes,
and the ESM support statement. Experimental prerelease mode remains. This is not a stable `0.1.0`
release. npm distribution remains the separately configured `next` tag. Tag creation and
publication remain protected release actions.

The first candidate used the one-time bootstrap exception in
`CORE_EXPERIMENTAL_RELEASE_SECURITY.md`. The `.3` publication used OIDC Trusted Publishing and
staged approval. Publication evidence is in `docs/release/CORE_EXPERIMENTAL_RELEASE_READINESS.md`.
A later Core publication still requires a separate owner decision.

## Non-goals

- publishing any additional package from this record;
- removing `private` from a package now;
- making APIs, diagnostics protocols, or adapters Stable;
- adding terminal CLI, telemetry, transport, or new security diagnostics producers.
