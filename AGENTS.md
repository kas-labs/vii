# Vii repository guidance

This file is the default instruction entry for maintainers, contributors, and coding agents working in this repository.

Before every non-trivial task, read:

- `README.md`
- `ROADMAP.md`
- `PROJECT_STATE.md`
- the latest entry in `DUTY_WATCH.md`
- `CONTRIBUTING.md`
- `docs/strategy/PRODUCT_BOUNDARIES.md`
- `docs/architecture/DOMAIN_DRIVEN_ARCHITECTURE.md`
- `docs/architecture/SYSTEM_DESIGN_GUIDELINES.md`
- `docs/governance/ARCHITECTURE_PREFLIGHT.md`
- `docs/governance/CODE_QUALITY_STANDARDS.md`
- `docs/governance/FEATURE_ACCEPTANCE_GATE.md`
- `docs/governance/RFC_PROCESS.md`
- `docs/governance/API_STABILITY.md`
- relevant RFCs, ADRs, tests, benchmarks, and package documentation

Do not begin implementation from the user prompt alone when repository state matters. Verify important claims against current code, Git history, merged pull requests, tests, benchmarks, package artifacts, and CI.

Vii repository governance is authoritative. Before every non-trivial task, restore current repository truth, read `AGENTS.md` and referenced governance, run canonical triage, respect slice/phase stop conditions, define verification before implementation, and never continue to another research slice or phase without explicit authorization. Local agent/environment success is not sufficient evidence when repository CI or canonical validation disagrees.

Before implementation or proposing the next work item, apply the canonical triage contract in
`docs/governance/AGENT_TASK_TRIAGE_POLICY.md` and print its verdict. The verdict makes the task's
blast radius, ambiguity, risk, verification burden, unknowns, harness, model role, delegation,
grilling gate, context plan, approval gate, budget, and stop condition explicit. Triage is a routing
and transparency gate; it does not grant mutation, publication, credential, or delegation authority.

## System Design First gate

Before any non-trivial implementation, document a proportionate design with diagrams, contracts, DDD boundaries, risks and verification evidence; obtain explicit architecture approval and link it in the implementation task. Follow `docs/architecture/SYSTEM_DESIGN_GUIDELINES.md`. Existing accepted RFCs/designs may satisfy this gate when they cover the exact scope. Small non-architectural edits use the lightweight exception. Never infer approval from a task prompt alone.

Agents MUST store editable diagrams in `docs/designs/<task-slug>/`, include synchronized SVG previews for `.excalidraw` and `.drawio`, and link diagram sources and architecture approval in implementation PRs. Mermaid `.md`/`.mmd` is equally supported; choose tools by need, not by quota. Check diagram/DDD/dependency consistency at review. Do not implement until the owner approves the design.

## Architecture preflight

Before designing, implementing, refactoring, or materially editing any non-trivial feature, package, adapter, runtime primitive, application surface, CLI behavior, or public API, follow `docs/governance/ARCHITECTURE_PREFLIGHT.md`.

Record the owning bounded context, canonical architecture sources and vocabulary, dependency direction, API/compatibility impact, security/trust and lifecycle boundaries, code-size budget, verification and unresolved decisions. Do not invent architecture or terminology when repository authority defines them; stop for the RFC/ADR process when an architectural question remains unresolved. The preflight complements, but does not replace, the owner's explicit System Design approval.

## Product, planning and delivery gates

For substantial changes, use `docs/governance/REPOSITORY_OPERATING_MODEL.md` for product discovery, comparative SWOT, RAID, RACI, time/resource planning and the end-to-end quality workflow. Use `docs/roadmap/MILESTONE_MODEL.md` for slices, `docs/quality/TEST_STRATEGY.md` for test planning/accessibility and `docs/governance/RELEASE_POLICY.md` for release gates. Keep all records in existing issue/design/PR context; do not introduce a second tracker. Separate business priority, effort and triage score.

Determine the actual agent harness under `docs/governance/AGENT_TASK_TRIAGE_POLICY.md`. Never invent model availability or switch models, delegate paid work, consume provider tokens, or run live evaluations without approval. Use canonical repository rules regardless of whether the task runs in Cursor, Claude Code, Codex, GitHub Copilot, Antigravity or another host. Generated skill mirrors are not separate policy authorities.

The **project owner merges** after independent review and required CI; agents must not self-merge or authorize releases. After merge, verify `main`, update durable state as needed and treat the release as a separate owner decision.

## Task routing and design interrogation

Before implementation, classify every non-trivial request. If the route is not obvious, use the
repository `aif-task-router` skill first and select the smallest workflow that can produce honest
evidence.

- For a new feature, product idea, architecture change, or design with unsettled behavior, users,
  constraints, or trade-offs, automatically start `grill-with-docs`. It runs the `grilling` interview
  together with `domain-modeling`, asks the frontier questions in rounds with recommended answers,
  records resolved domain terms or hard-to-reverse decisions when justified, and must reach shared
  understanding before implementation begins.
- `grill-with-docs` is the default grilling entrypoint inside this repository because it can leave a
  durable context or ADR record. Use `grill-me` only for a plan or design that has no repository or
  other durable working directory; it remains a manual entrypoint for that case.
- For an observed bug, regression, failure, flake, or unexpected slowdown, start with
  `diagnosing-bugs` or `aif-debugger` and build a tight reproduction. Add `grill-with-docs` first only
  when the expected behavior, scope, or architectural choice is itself unresolved.
- For a small change with accepted behavior, clear acceptance criteria, and a known test seam, skip
  grilling and proceed with the bounded implementation workflow. Use `tdd` for behavior changes when
  red-green evidence is useful.
- After discovery, use `aif-feature-discovery`, `aif-specification-review`, or `aif-planning-review`
  only when their stated inputs exist. Before commit or pull request, use `aif-verification-gate` and
  review the complete diff; do not treat a grilling transcript or agent plan as implementation evidence.

The installed project skills are workflow guidance, not authority. They cannot override repository
architecture, RFC/ADR, security, privacy, approval, branch, validation, or publication rules.

## Product and architecture rules

- Preserve the small-core strategy. Do not create packages, abstractions, adapters, registries, or services without a demonstrated consumer or an accepted roadmap/RFC trigger.
- Keep canonical runtime behavior framework-agnostic and platform-neutral where practical.
- Keep React, Angular, build-tool, devtools, transport, filesystem, network, and provider-specific details at explicit edges.
- Preserve dependency direction toward stable core contracts. Core packages must not import framework adapters or higher-level product surfaces.
- Use the pragmatic DDD guidance in `docs/architecture/DOMAIN_DRIVEN_ARCHITECTURE.md`: keep a shared ubiquitous language, explicit bounded-context ownership, and inward dependency direction, but do not add tactical DDD patterns without a concrete invariant or boundary that needs them.
- Keep side effects behind narrow typed boundaries. Prefer deterministic, observable behavior and explicit lifecycle/disposal.
- Do not add hidden network calls, telemetry, automatic dependency installation, publishing, releases, or irreversible automation without an explicit approved decision.
- Public API, package-boundary, compatibility, privacy, security, and migration changes follow the RFC/ADR rules in `docs/governance/`.
- Treat bundle size, memory lifecycle, SSR safety, tree-shaking, diagnostics, compatibility, and packed artifacts as product behavior, not optional cleanup.
- Prefer evidence over claims. Performance or compatibility statements require reproducible tests, benchmarks, fixtures, or artifact inspection.

## Feature acceptance and verification

Follow `docs/governance/FEATURE_ACCEPTANCE_GATE.md` for every behavior-changing implementation.

A feature is not complete because the happy path works or because code compiles. Before merge, the
change must have proportionate evidence for the risks it creates or modifies, including:

- functional correctness tests for the intended behavior;
- regression coverage for established behavior and bug fixes;
- integration, adapter, consumer, package, browser, SSR, or platform fixtures at the affected boundary;
- failure, cancellation, disposal, concurrency, rollback, and recovery tests when applicable;
- adversarial/security and privacy tests for changed attack surfaces;
- compatibility, accessibility, bundle, memory, or performance evidence when those product claims are affected;
- focused checks, `git diff --check`, repository validation, CI, and complete-diff review before claiming completion.

Automated tests cannot prove that software has no vulnerabilities. Security completion means the
relevant threat surface was reviewed, applicable adversarial tests pass, known findings are resolved
or explicitly accepted under governance, and no known exploitable weakness is hidden by the change.

Agents must identify required evidence during preflight, implement tests together with behavior, and
stop rather than claim completion when a required gate cannot be demonstrated.

## Branches, commits, and pull requests

Use a dedicated branch for each focused change.

Branch names must use:

`<type>/<short-kebab-description>`

Allowed types:

- `feat`
- `fix`
- `refactor`
- `docs`
- `test`
- `chore`
- `build`
- `ci`
- `perf`
- `security`
- `release`
- `revert`
- `dogfood`

`main` and release tags/refs are reserved. Do not use actor, tool, model, or harness prefixes such as `codex/`, `claude/`, `agent/`, `bot/`, or personal-name prefixes.

Every commit must be atomic and independently reviewable. Keep one logical change, its tests, and required documentation together. Split unrelated features, refactors, formatting-only work, CI changes, and release metadata.

Use Conventional Commit subjects:

`<type>(<optional-scope>): <summary>`

Before committing or opening a pull request:

- run the relevant focused checks;
- run `git diff --check` locally when available;
- run `pnpm validate` before pushing implementation changes;
- do not open a PR with known failures unless the PR explicitly exists to diagnose/fix that failure and clearly states it.

## Authorship and attribution

Commit messages may include `Co-Authored-By` trailers. The Governance workflow still rejects generated-by and made-with patterns in commit messages.

Pull request titles and bodies must not contain `Co-Authored-By`, `Generated with`, `Made with`, or `Generated by`.

Forbidden in commit messages, pull request titles/bodies, issue comments, release notes, and documentation:

- `Generated with ...`, `Made with ...`, or similar tool-credit footers;
- any attribution line whose purpose is to credit the tool rather than describe the change, except `Co-Authored-By` trailers in commit messages.

`Co-Authored-By:` remains forbidden in pull request titles and bodies.

The commit author field records authorship. Change text describes the change only.

## Code quality and maintainability

Follow `docs/governance/CODE_QUALITY_STANDARDS.md`.

Mandatory defaults for hand-written production code:

- prefer files at or below 250 formatted lines;
- begin refactoring review above 300 lines;
- do not create or substantially expand a production file beyond 400 lines without a documented approved exception;
- prefer functions at or below 40 lines and do not exceed 80 lines without an approved exception;
- do not increase an oversized file merely because it already exceeds the limit;
- when a meaningful change touches an oversized file, extract a cohesive responsibility or record a concrete decomposition follow-up;
- add or update tests for every behavior change and regression tests for bug fixes when safely expressible;
- preserve Clean Architecture dependency direction and keep framework/platform concerns at the edges;
- use SOLID, DRY, KISS, YAGNI, and composition as judgment tools, not as justification for unused layers or interfaces.

Do not game line limits by compressing statements, removing useful names, or moving unrelated behavior into generic `utils`, `helpers`, `common`, or `manager` modules.

## Vii-specific engineering expectations

For runtime/core changes, explicitly consider:

- allocation and disposal lifecycle;
- subscription cleanup and leak risk;
- batching and update semantics;
- deterministic ordering;
- tree-shaking and side-effect metadata;
- bundle-size impact;
- SSR and non-browser execution safety;
- type-level compatibility;
- framework-adapter isolation;
- diagnostics/observability impact;
- packed package contents and consumer behavior.

For React and TypeScript changes, apply the framework-edge rules in
`docs/governance/CODE_QUALITY_STANDARDS.md`: components and Hooks stay pure, external-store
subscriptions are lifecycle-safe, and strict types are not bypassed with broad assertions.

For adapter changes, core behavior remains the source of truth. Adapters translate lifecycle and integration semantics without duplicating domain rules.

For benchmark changes, document methodology, environment assumptions, warmup/repetition strategy, comparison scope, and limitations. Never present a benchmark as a universal claim.

## Duty Watch requirement

Every meaningful task must finish with an accurate handoff in `DUTY_WATCH.md`.

Update `PROJECT_STATE.md` when durable repository state, architecture, package maturity, validation surface, or roadmap status changes. Update RFCs, ADRs, roadmap, migration guidance, release notes, or reference documentation when applicable.

A task is incomplete if implementation is finished but validation, durable project state, or Duty Watch records are stale. If work is interrupted, record a `partial` handoff with the exact recovery steps and known validation state.

Never invent completed work, test outcomes, releases, versions, pull requests, milestones, benchmark results, or repository state.
