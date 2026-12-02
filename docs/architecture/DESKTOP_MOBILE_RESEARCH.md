# Desktop and Mobile Research Boundaries

## Purpose

Vii should be able to support desktop and mobile applications without claiming universal UI portability or creating new native runtimes.

This document defines research boundaries rather than committed implementation.

## Shared foundation

The following layers should be reusable across web, desktop, mobile, and server where their contracts are platform-neutral:

- State
- Query core
- Form core
- validation
- contracts
- diagnostics
- design tokens
- domain logic
- testing utilities

## Desktop direction

Tauri is the primary desktop research target because it allows Vii applications to retain a web frontend while accessing controlled native capabilities.

Research areas:

- application and window scopes
- filesystem capabilities
- secure storage
- native menus and notifications
- command transport
- permission validation
- desktop diagnostics
- packaging and update integration boundaries

Vii must not replace Tauri tooling, Rust commands, signing, bundling, or operating-system security.

## Mobile directions

Mobile work is divided into two distinct categories.

### Web-based mobile

Potential targets:

- Capacitor
- Tauri Mobile
- Progressive Web Apps

These can reuse web UI and framework adapters while adding explicit native capability adapters.

### Native UI mobile

Potential targets:

- React Native and Expo
- later platform-native integrations if justified

Native UI is a separate rendering target. Vii Web Components and DOM-based UI cannot be assumed to run unchanged.

## UI reuse policy

Reusable across targets:

- semantic design tokens
- behavior contracts where platform-appropriate
- validation and application logic
- component naming and interaction intent

Not guaranteed to be shared unchanged:

- rendered component implementation
- navigation
- focus behavior
- gestures
- accessibility semantics
- keyboard and safe-area behavior

## Platform profiles

Vii UI may research profiles such as:

```text
web
compact-desktop
touch
native
```

Profiles may affect density, touch targets, interaction assumptions, and composition. They do not create a universal renderer.

## Research sequence

1. Validate runtime-neutral Core in browser and Node.js.
2. Validate framework adapters and resource ownership.
3. Prototype one small Tauri application.
4. Prototype one small Capacitor application.
5. Evaluate a React Native / Expo consumer only after shared logic and diagnostics are stable. Test Metro resolution, Hermes, packaged exports, cancellation, app foreground/background, offline/reconnect, Form/Query behavior where available, and native accessibility. Do not equate browser success with mobile compatibility.
6. Evaluate native renderer feasibility only after the Web Component IR and renderer have reproducible evidence, and an adapter-based consumer demonstrates an unmet need. Compare a React Native Fabric integration, other mature hosts, and deferral; no React-independent Fabric access or ABI stability is assumed.
7. Investigate platform-specific native desktop views separately from Tauri WebView hosting, then optional shared CLI orchestration. Delegate native builds, signing, updates and store distribution to established tooling.

## Prototype criteria

A platform prototype must test:

- installation and build
- state lifecycle
- capability injection
- scope disposal
- diagnostics
- offline or reconnect behavior where relevant
- secure permission boundaries
- packaging constraints

## Candidate native renderer and toolchain research (Vision)

Angular Native (https://ng-native.com/, reviewed 2026-12-01) demonstrates an alternative component model targeting native mobile and desktop views and using Expo tooling. This is feasibility evidence for studying the approach, not evidence that Vii can reuse its implementation or that Fabric is a stable standalone renderer API.

Candidate boundaries: Component IR and renderer contract own semantic component creation, bindings, keyed children, events and Scope disposal; host adapters own native handles, layout, gestures, accessibility trees and capabilities. Native UI is a separate target, not a WebView. Tauri/Capacitor use the Web renderer and explicit host capabilities. The first target for true native UI research is iOS/Android; macOS/Linux native host investigation is optional, Windows desktop starts with Tauri research. No parity promise.

Compare build-vs-buy options using one consumer with native inputs, forms, list virtualization, navigation/deep links, foreground/background, keyboard/safe areas and accessible focus. Require real-device evidence, lifecycle/leak and startup/bundle measurements, host-version compatibility, error recovery, permission-denial tests and maintenance estimates. Add signed build/update and store packaging checks only for the supported targets. CLI may delegate to Metro/Expo/EAS, Tauri and Capacitor; do not rebuild them. A custom renderer or additional target advances only with an accepted design, evidence and owner authorization.

## Non-goals

Vii will not initially create:

- a desktop runtime
- a mobile bridge
- a native rendering engine
- an alternative to Tauri or Capacitor CLI
- a promise of one UI implementation for all platforms
- native mobile components before a validated consumer exists
