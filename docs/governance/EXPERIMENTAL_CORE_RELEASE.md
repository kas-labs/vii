# Experimental Core Release Decision

Status: `.2` is published; the next experimental candidate is audit-only until a separate RC and publication approval.

## Decision

Vii is licensed under Apache-2.0. The first public package is `@vii-labs/core@0.1.0-experimental.2`
on npm's `next` channel. It replaced the unpublishable `@vii/core` candidate after confirming that
`@vii` is not project-owned. It is experimental and is not a production-support promise. An accidental
`latest` tag currently also points at `.2`; future candidates must not intentionally update `latest`.

The next experimental candidate proposed by `docs/release/CORE_EXPERIMENTAL_RELEASE_READINESS.md`
is `0.1.0-experimental.3`. That proposal does not authorize versioning or publication.

React, Angular, Vue, and CLI Core remain private workspace packages for this release candidate.
They need their own consumer, compatibility, and release decisions.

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

The `.2` Changeset was applied for the first experimental publication. No pending Core Changeset
currently covers the post-`.2` fixes or `createDiagnosticsChannel`. A later RC preparation change
must add that Changeset, keep experimental prerelease mode, and must not apply a stable `0.1.0`
release. npm distribution remains the separately configured `next` tag. Changeset application,
generated changelog changes, tag creation, and publication remain protected release actions.

The first candidate used the one-time bootstrap exception in
`CORE_EXPERIMENTAL_RELEASE_SECURITY.md`. The next candidate must use OIDC Trusted Publishing and
staged approval. This audit does not modify the publication workflow.

## Non-goals

- publishing any package now;
- removing `private` from a package now;
- making APIs, diagnostics protocols, or adapters Stable;
- adding terminal CLI, telemetry, transport, or new security diagnostics producers.
