# Vii Ecosystem Evolution Vision

Status: Vision / Non-committed

## Purpose

This document describes a possible long-term shape for Vii without turning future possibilities into roadmap commitments.

Vii starts as a lightweight, observable TypeScript foundation. If the foundations prove useful in real applications, the same semantics may support a broader application ecosystem across web, server, desktop, mobile, edge, tooling, and AI-assisted development.

The governing rule is:

> Expand by projection from stable foundations, not by rebuilding every ecosystem tool.

Nothing in this document creates a package, public API, delivery date, compatibility promise, or implementation phase.

## Long-term shape

```text
                         Vii
                          |
                 framework-neutral Core
       State / Scope / Task / Flow / Diagnostics
                          |
        Schema / Query / Form / HTTP / Contracts
                          |
      +-------------------+-------------------+
      |                   |                   |
     Web                Server             Platform
      |                   |                   |
 CSR / SSG / SSR      Node/Bun/Deno      Desktop/Mobile/Edge
      |                   |                   |
      +-------------------+-------------------+
                          |
                    Vii Toolchain
          Compiler / Build / CLI / Workspace
                          |
                  AI integration layer
          MCP / models / tools / agents / evals
```

The dependency direction remains outward. Core must not acquire hidden DOM, server, native, build, model-provider, MCP, or agent-runtime dependencies.

## Platform evolution

### Web

Web remains the primary proving ground. Native components, Component IR, Router, Query, CSR, optional SSG/SSR, hydration, and build orchestration should mature here before more expensive platform abstractions are attempted.

### Server

Server development is a natural extension because Scope, Task, Schema, Codec, HTTP, Contracts, Query, and Diagnostics are not inherently browser-specific.

A future server layer should prefer Fetch-compatible request/response semantics and thin runtime adapters for Node, Bun, Deno, edge runtimes, or other compatible hosts.

Vii should not become a NestJS-style replacement merely to own server branding. Server capability should graduate only where Vii ownership, contracts, diagnostics, cancellation, or cross-platform reuse provide distinct value.

### Desktop

Desktop should begin through adapters around mature hosts such as Tauri rather than a new desktop runtime. Vii platform capabilities may expose typed contracts for filesystem, clipboard, windows, notifications, deep links, and similar host features while keeping host-specific implementation outside Core.

### Mobile

Mobile should evolve in stages:

1. prove Vii Core and application modules in React Native / Expo-style consumers through adapters;
2. validate lifecycle, Query, Form, Schema, Task, and Diagnostics semantics on mobile workloads;
3. research native platform capabilities and renderer constraints;
4. consider a Vii-native renderer only if Component IR and real applications demonstrate a meaningful performance, memory, DX, or maintenance advantage.

A WebView wrapper is not sufficient evidence for a native framework claim.

### Edge and workers

Fetch-compatible server contracts, explicit serialization, Scope isolation, and small optional packages should make edge and worker runtimes natural compatibility targets. Compatibility must be fixture-backed and must not assume Node globals.

## Shared platform capability model

Platform-specific APIs should be represented through explicit capabilities rather than leaking host globals through application code.

```text
Application
    |
Vii capability contract
    |
+---+----------+----------+----------+
|              |          |          |
Browser       Tauri     Native     Server/Edge
adapter       adapter    adapter     adapter
```

Candidate capabilities include storage, filesystem, clipboard, notifications, deep links, secure storage, environment/configuration, and runtime metadata.

Capability contracts must remain optional, typed, lifecycle-aware, testable, and security-conscious.

## Full-stack contract opportunity

A long-term advantage may come from one portable contract spanning server and clients without forcing one runtime or transport.

Conceptually:

```text
Schema / Contract
      |
+-----+---------+---------+
|               |         |
Server          Web      Mobile
handler         Query    Query
```

A contract may describe method, path or operation identity, input, output, errors, serialization, and authorization requirements. Server and client implementations remain separate execution boundaries.

Network calls must never be disguised as ordinary local function semantics in diagnostics, security, cancellation, or performance reasoning.

## Toolchain evolution

### Vii Build, not a bundler by default

Vii may own application-specific build semantics while delegating general bundling to mature engines.

```text
Vii Build
  |- Component IR transforms
  |- route/environment graphs
  |- client/server boundaries
  |- hydration/build manifests
  |- Vii diagnostics
  `- engine adapter
       |- Vite / Rolldown
       |- Bun
       |- Rspack
       `- future engine only if evidence requires it
```

`vii dev` and `vii build` may provide a coherent user experience without making the selected bundler a Vii runtime semantic.

A Vii-owned general-purpose bundler should be considered only if measured Vii-specific requirements cannot be met through replaceable mature engines.

### Vii Workspace, not an Nx replacement by default

Vii may understand project graphs, application graphs, task relationships, affected work, generated metadata, and migration boundaries while delegating execution/cache/orchestration to Nx or other engines when useful.

A future surface may include `vii graph`, `vii affected`, `vii check`, `vii test`, and `vii build`, but command coherence does not justify rebuilding an entire monorepo engine.

## AI-native ecosystem direction

AI should be a first-class integration target but never a hidden runtime dependency.

Vii should distinguish four layers:

```text
Deterministic Vii foundations
          |
AI contracts and provider adapters
          |
Tools / MCP / retrieval / model I/O
          |
Agents / workflows / assistant experiences
```

### Layer 1: deterministic foundations

State, Scope, Task, Flow, Query, Schema, Codec, Contracts, and Diagnostics remain useful without any model. AI integrations consume these foundations rather than changing their semantics.

### Layer 2: model/provider boundary

A future AI integration may define small provider-neutral contracts for model invocation, streaming tokens/events, structured output, cancellation, usage metadata, and model capabilities.

Vii should not create an LLM provider or require one vendor. OpenAI, Anthropic, Google, local models, or future providers should remain adapters behind explicit boundaries when integrations are justified.

Structured output should reuse Schema/Codec contracts where possible instead of creating an AI-only validation system.

### Layer 3: tools and MCP

MCP is a strong interoperability target for exposing and consuming tools, resources, applications, and long-running work.

As of the MCP 2026-07-28 specification, the protocol core is stateless and HTTP-friendly, list results can carry cache hints, tool schemas use full JSON Schema 2020-12, and capabilities such as Tasks and MCP Apps evolve through extensions. Vii should integrate through the official protocol/SDK rather than inventing an incompatible protocol.

Potential Vii roles:

- expose Vii Contracts or server operations as MCP tools through an adapter;
- map the portable subset of Vii Schema to MCP tool input/output JSON Schema;
- consume external MCP tools behind typed contracts;
- bind MCP request lifetime to Vii Scope and AbortSignal cancellation;
- represent long-running MCP Tasks through Task/Flow-compatible adapters where semantics match;
- correlate tool calls through Diagnostics without recording secrets or full prompts by default;
- support MCP Apps only at an application/UI integration layer, never in Core.

MCP transport/session semantics must not leak into Vii Core. Protocol versions and extensions must remain adapter concerns.

### Layer 4: agents and workflows

A future agent layer may coordinate models, tools, memory/retrieval, approvals, and deterministic application actions.

Candidate architecture:

```text
Agent Scope
  |- model adapter
  |- tool registry
  |- MCP clients
  |- Task executions
  |- Flow event stream
  |- approval gates
  |- budget / timeout policy
  `- Diagnostics correlation
```

Important invariants:

- an agent run has explicit ownership and disposal;
- cancellation is first-class;
- tool side effects are explicit and policy-controlled;
- model output is untrusted input until validated;
- authorization happens at the tool/server boundary, not because a model requested an action;
- retries distinguish model calls, reads, and side-effecting writes;
- budgets for tokens, time, tool calls, concurrency, and retained context are explicit;
- human approval can be required for sensitive or destructive operations;
- prompts, secrets, personal data, and tool payloads are not captured by Diagnostics by default;
- deterministic application behavior must not silently depend on probabilistic model output.

### Vii Assistant

The existing Vii Assistant direction remains separate from production application semantics. It may use structured Diagnostics and repository metadata to explain execution, suggest fixes, generate tests, assist migrations, inspect performance, or help author Vii applications.

Assistant capabilities should be replaceable and removable. An application built with Vii must remain buildable, testable, debuggable, and runnable without an AI service.

## AI development experience

Vii can also become easier for coding agents to understand without embedding AI into runtime packages.

Potential future work:

- machine-readable package and capability manifests;
- stable architecture metadata and ownership graphs;
- generated JSON Schema for public configuration/contracts;
- concise agent-facing documentation derived from canonical docs;
- deterministic CLI inspection commands;
- MCP server exposing safe repository/framework knowledge and diagnostics;
- structured migration plans and codemod contracts;
- reproducible eval fixtures for AI-generated Vii code;
- security policies describing which tools/actions require approval.

The goal is not "AI writes everything." The goal is to make Vii semantics legible to both humans and tools.

## Candidate AI application research sequence (Vision)

The following are dependency-ordered candidate slices, not new active phases, stable APIs, or package commitments. Application AI serves developers building AI features; developer AI tooling serves people and agents authoring Vii applications. Neither requires Intentloom or InLoom at runtime. Intentloom remains an external integration for development workflow orchestration, not a duplicate application AI runtime.

| Candidate slice | Scope and exit evidence |
| --- | --- |
| AI-0: Build vs buy | Compare mature AI SDK adapters, official MCP SDK and thin Vii contracts with one named consumer. Record distinct value, threat model, maintenance and token/runtime costs; stop if integration suffices. |
| AI-1: Model boundary | Provider-neutral model capabilities, invocation, usage and typed streaming/structured output; fake provider, cancellation, malformed output, timeout and provider-error fixtures. Keys remain server-side or in explicitly secured local hosts. |
| AI-2: Tools and MCP | Typed tool registry and server-side authorization; MCP client and server adapters with discovery, tools, resources, prompts, schema validation, transport/lifecycle and version negotiation through official SDK; hostile server/tool metadata, disconnect, cancellation, permission and replay fixtures. |
| AI-3: Application UI | Opt-in headless chat/event state, framework adapters (React/Angular/Vue/Vanilla), then validated mobile/desktop consumers; partial/final output, accessible streaming announcements and reconnect. MCP Apps are optional isolated UI with explicit origin, capability and message validation. |
| AI-4: Durable execution | Optional persisted event streams, sequence IDs, replay/resume, idempotency, checkpoint/recovery and bounded buffers. Distinguish reconnect from repeat tool execution. Test restart, duplicate events, partial writes and retention/deletion. |
| AI-5: Agents and workflows | Explicit bounded orchestration, human approval, tool policy, time/token/concurrency limits and deterministic evaluation fixtures. Optional retrieval, memory and context compaction with provenance, tenant isolation, consent and deletion. Multi-agent orchestration and sandbox/code execution require separate threat models and approval; no arbitrary host execution. |
| AI-6: Developer experience | Versioned package-local SKILL.md assets generated from canonical docs, opt-in discovery/installation, drift and provenance checks, read-only framework MCP tools, sanitized diagnostics and deterministic eval fixtures. No automatic trust in third-party skills or MCP servers. |

Dependencies point inward: application UI and developer tooling consume optional AI contracts; model adapters and MCP adapters implement external boundaries; Task/Flow/Scope/Schema/Contracts/Diagnostics remain deterministic and independent. Server-side policy authorizes every privileged tool independently of model output or UI approval. Treat retrieved content, prompts, tool metadata and model responses as untrusted. Deny by default, redact logs, separate tenants, constrain egress and preserve user-visible errors and cancellation. Browser/mobile bundles never contain provider secrets. Live provider evaluation and external data transfer require separate authorization.

Reference review (2026-12-01): a modular TypeScript AI SDK illustrates provider-neutral adapters, streaming, typed tools, MCP and optional durability/memory packages (https://tanstack.com/ai/latest/docs/getting-started/overview, https://tanstack.com/ai/latest/docs/tools/mcp). Package-distributed coding skills are described at https://tanstack.com/intent/latest/docs/overview. These are comparative inputs, not dependencies, compatibility commitments or a mandate to clone the SDK. Review the current MCP specification and SDK at the actual research gate.

Candidate mobile/desktop sequence is maintained in `../architecture/DESKTOP_MOBILE_RESEARCH.md`. Both tracks require a separately approved System Design, bounded prototype, real consumer, independent review and graduation decision before implementation or package creation. Preserve current roadmap priority.

## Agent-ready, polyglot and verifiable ecosystem (Vision)

Owner discussion: 2026-12-25. This expands the existing vision, not the current implementation plan. It does not create packages, adopt a new language, change the public API, accept an RFC, establish support tiers, or authorize a new research slice.

### Product direction and comparative inputs

Vii should be an open, observable application ecosystem usable by both developers and coding agents. Understandable execution, explicit ownership, deterministic behavior and progressive adoption remain its differentiators.

| Reference | Lesson to investigate for Vii |
| --- | --- |
| [TanStack product tenets](https://tanstack.com/tenets) and [libraries](https://tanstack.com/libraries) | Framework-neutral foundations, optional integrations and independently useful libraries. |
| [TanStack Intent](https://tanstack.com/intent/latest/docs/overview) | Ship reviewed Agent Skills with the relevant library version instead of relying on an agent's possibly stale training data. |
| [TanStack Oracles](https://tanstack.com/blog/introducing-tanstack-oracles) | Compare implementations against independent specifications or reference models; improve verification without treating model-generated tests as proof. |
| [Laravel Rust](https://laravel.com/blog/introducing-laravel-for-rust) and [Laravel Go](https://laravel.com/blog/introducing-laravel-for-go) | Preserve consistent capabilities and developer conventions while using idiomatic language-specific implementations. Both were announced as beta in December 2026, not evidence that Vii needs a port. |
| [Laravel Boost](https://laravel.com/php/docs/boost) and [Laravel MCP](https://laravel.com/php/ai/mcp) | Version-aware agent guidance, focused skills, inspection and documentation tooling, with development-time assistance separate from application-facing MCP. |
| [Anthropic Rattle](https://github.com/anthropics/rattle) and [AnTT](https://github.com/anthropics/rattle/tree/main/antt) | Explicit contracts, proof obligations and a small trusted verification boundary; evaluate their ideas independently of language adoption. |

Reference review date: 2026-12-25. These are comparative inputs, not dependencies, API clones, benchmarks, compatibility claims or commitments to feature parity. Revalidate primary sources at each research gate.

### Agent-ready development and application boundaries

Extend the existing AI-6 developer-experience candidate rather than creating a parallel AI runtime.

- Package-local, reviewed skills and runnable examples tied to installed artifact versions; a skills catalog may be generated from canonical documentation, with provenance, compatibility metadata and drift checks. Discover on demand, use allowlists and never execute or trust installation-time instructions automatically.
- Machine-readable public package/API/stability manifests, ownership and dependency metadata, configuration schemas and deterministic CLI diagnostics. Start from existing package metadata and CLI envelopes rather than inventing a second source of truth.
- Optional local read-only framework MCP integration for version-matched documentation search, package discovery, project inspection and redacted diagnostics; use the official SDK. Mutations remain separate, previewable, task-scoped, explicitly approved and enforced by the host. Compare integration with existing tooling before creating a Vii-owned implementation.
- Agent evaluation fixtures measure whether agents use the correct installed API, preserve package boundaries and avoid known lifecycle/security mistakes. Prefer offline deterministic fixtures and record model/configuration, outcome, cost and limits if separately approved live evaluations are necessary.
- Application AI remains distinct: model providers, tools, structured output, streaming and agent workflows use the existing AI-0–AI-5 candidate sequence and are opt-in. Tool authorization, schema validation, cancellation, bounded execution, approval and redaction remain deterministic. Intentloom governs engineering work and InLoom executes/assists; neither becomes a Vii production dependency.

Candidate first consumer: a packed Core/Form example application with a pinned version, a small reviewed skill, a documented task and deterministic acceptance checks. Compare with plain documentation and existing agent tooling; require a reproducible benefit before expanding coverage. Do not start before the relevant package/CLI contracts and review gates are ready.

### Portable contracts and language integrations

Vii is TypeScript/JavaScript-first. Vanilla JS and TS share the same runtime; no second implementation is needed. Polyglot interoperability means preserving relevant observable semantics across explicit boundaries, not reimplementing the reactive graph, renderer, or entire ecosystem in every language.

A future, narrow portable subset of existing Contracts, Codec, Schema and Diagnostics research could describe:

- versioned operation identity, request/response data and explicit error taxonomy;
- compatible serialization, null/optional fields, numeric precision, identifiers and timestamps;
- request lifecycle, deadlines/cancellation, idempotency and authorization requirements;
- bounded, redacted diagnostic events and correlation without leaking payloads or authority.

Prefer standards where they fit (JSON Schema for portable data, OpenAPI for HTTP contracts and MCP for model/tool interoperability). Distinguish transport contracts from language-native domain models; do not make a wire format the internal runtime or assume all language types round-trip without loss. Version negotiation, unknown fields, migrations, malformed input, resource limits, trust boundaries and failure behavior need explicit conformance evidence. Network operations stay visible, and cancellation across a process boundary is cooperative rather than assumed instantaneous.

```text
TypeScript/JavaScript Vii application (existing foundation)
          |
versioned operation/data/diagnostics contracts (candidate)
          |
          +-- Rust tooling/native/WASM adapter (candidate)
          +-- Go server/service adapter (candidate)
          +-- Python AI/data service adapter (candidate)
```

This is a conceptual interoperability map, not an accepted System Design or runtime dependency graph.

| Candidate | Smallest discovery and prospective evidence | Stop condition |
| --- | --- | --- |
| Portable-0: contracts inventory | Select one real operation, map its existing TS contract to a standard format, document semantics and compare code generation/ordinary HTTP integration with a Vii-specific approach. Add shared golden vectors only after design approval. | No distinct need beyond standard tooling. |
| Portable-1: Rust | Investigate one valuable native, WASM or tooling boundary (e.g. Tauri-backed application integration); compare existing Rust/WASM tools, FFI isolation, typed errors, portability and packaging costs. | No measured value or unacceptable maintenance/security cost. |
| Portable-2: Go | Investigate one idiomatic HTTP service consuming the portable operation contract; demonstrate matching validation, error, timeout and trace behavior in a real TS client. | Existing API/client generation is sufficient. |
| Portable-3: Python | Investigate one optional AI/data service consuming a validated contract; compare existing provider SDKs, timeouts, redaction and schema mappings. Keep credentials at the service boundary. | No consumer or real benefit over existing adapters. |

Portable-0 must precede language-specific protocol commitments. Rust is a candidate first systems-language investigation, not a fixed preference if another consumer has stronger evidence; Go and Python remain demand-driven. No promise of package parity, shared binary ABI, a universal IR for all languages, cross-language source compilation, or an additional language runtime inside Core. New language toolchains, registries, packages, support tiers and CI matrices require separate cost, licensing, supply-chain and maintainership decisions.

### Independent behavioral verification and formal methods

Extend the existing test strategy and Vii-specific testing research with independently maintained specifications where they improve confidence:

| Candidate | Smallest prospective evidence |
| --- | --- |
| Verify-0: independent reference model | Compare one existing deterministic invariant (State batching/disposal, Form stale-validation cancellation or Query rollback) with a small independently authored reference model. Replay generated sequences and preserve minimized regressions. |
| Verify-1: contract conformance | Map approved requirements to property-based/model-based tests, deliberate faulty variants, cross-adapter golden cases and redacted diagnostic trace assertions. Measure detection of known faults and maintenance/runtime costs; do not replace required suites. |
| Verify-2: formal-methods feasibility | Evaluate pre/postconditions, explicit state-machine specifications and existing proof/model-checking tools against one small algorithm; document assumptions, trusted computing base, proof scope and gaps. Stop if ordinary tests provide equivalent practical confidence. |

Rattle is a Rust-like research language using AnTT for contracts and proofs. Its repository explicitly describes it as a research preview, not maintained or accepting contributions, not security audited, and limited to x86-64 Linux. Do not use it to deploy or verify untrusted code. Its verified-backend approach is interesting, but proofs are relative to the specification, assumptions and trusted components; they do not prove an application secure or its requirements correct. See [Rattle language README](https://github.com/anthropics/rattle/blob/main/rattle/README.md).

Rattle/AnTT is a monitoring and comparative research topic only. No compiler build, dependency, production use, formal-verification claim, language port or package is authorized by this vision. If a separately approved feasibility study later justifies an experiment, use an isolated deterministic toy example, review licensing/toolchain/trust constraints, compare alternative techniques, record proof limitations and stop without adoption unless the evidence and maintenance case support it.

### 2027 planning lens (not a delivery calendar)

| Priority | Candidate direction | Gate before expansion |
| --- | --- | --- |
| P0 | Continue the approved roadmap: Core/State, Form (including its existing Phase 3 and release prerequisites), framework adapters, CLI, Query graduation and real consumer evidence. | Existing milestone/quality/release gates; no publication without owner decision. |
| P1 | Agent-ready developer experience and independent behavioral verification on an existing stable-enough seam. | Approved bounded research, real consumer, build-vs-buy, deterministic evals and no Core dependency. |
| P2 | Schema/Contracts/Codec, HTTP, Task/Flow, UI and platform integration as already prioritized by the roadmap. | Existing capability-specific graduation gates and applications demonstrating need. |
| P3 | Portable language contracts and demand-driven Rust/Go/Python investigations; formal-methods/Rattle monitoring. | Separate discovery, architecture approval, conformance/security/maintenance evidence and owner-controlled promotion. |

These priorities are a planning lens, not a second tracker or new ordering of committed slices. P1–P3 must not interrupt approved work. Each candidate advances only through the existing Research/Planned/Committed definitions, a concrete consumer, Build-vs-Buy, System Design First and RFC/ADR when applicable, independent validation and maintainer approval. No timelines or feature parity promises.

## Performance and size principles

Future platform and AI work must preserve the same discipline as Core:

- no AI/model/MCP dependency in Core;
- no mobile/server/SSR cost in a basic browser consumer;
- no agent runtime in applications that only need model invocation;
- provider adapters remain separately installable and tree-shakable;
- streaming should apply backpressure and bounded buffering;
- agent/tool concurrency must be bounded;
- context, traces, tool results, and model messages require explicit retention policies;
- large model SDKs should not become mandatory transitive dependencies when thin HTTP/provider adapters are sufficient;
- memory, bundle, startup, allocation, network, and TypeScript compiler costs require reproducible evidence.

## Suggested evolution order

This is dependency order, not schedule:

```text
Core / Scope / Diagnostics
        |
Query / Schema / Form / HTTP / Task / Flow
        |
Router / Contracts / Codec
        |
Web components / Component IR / Build
        |
Application framework + server research
        |
Desktop / edge adapters
        |
React Native / mobile adapters
        |
native renderer research only if justified
```

AI work can advance mostly orthogonally after the required deterministic seams exist:

```text
Schema + Task + Flow + Contracts + Diagnostics
        |
model/provider adapters
        |
structured output + streaming
        |
MCP adapters / tool registry
        |
agent/workflow research
        |
Assistant and advanced AI-native tooling
```

## Non-goals

This vision does not authorize Vii to build:

- a new LLM;
- a model hosting platform;
- an MCP fork or proprietary replacement protocol;
- an unbounded autonomous-agent runtime;
- a package manager;
- a general-purpose bundler without evidence;
- an Nx replacement without evidence;
- a mobile native renderer before adapter-based validation;
- a desktop runtime;
- a cloud platform merely to complete a product checklist.

## Graduation gates

A vision item moves into Research only when there is a concrete problem, consumer, or architectural dependency to investigate.

Research moves into Planned only when it has:

1. a distinct Vii value proposition;
2. a small public contract;
3. clear ownership and cancellation semantics;
4. security/privacy boundaries;
5. bundle, memory, runtime, and type-check budgets;
6. portability evidence;
7. build-vs-buy comparison;
8. real consumer fixtures;
9. maintenance cost proportional to user value;
10. no hidden dependency added to Core.

## Summary

The long-term ambition is not to make Vii own every layer. It is to make a small set of Vii semantics reusable across many layers.

Web proves the model first. Server, desktop, mobile, edge, build, workspace, MCP, models, and agents may then become optional projections or integrations around the same explicit ownership, cancellation, contracts, and diagnostics foundations.
