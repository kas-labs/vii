# Design sources

New System Design work stores editable diagrams in `docs/designs/<task-slug>/`.

Follow [System Design First](../architecture/SYSTEM_DESIGN_GUIDELINES.md). Choose Excalidraw, draw.io, Mermaid or a combination according to the task; do not create placeholder files for unused formats.

- Excalidraw: `name.excalidraw` + `name.svg`
- draw.io: `name.drawio` + `name.svg`
- Mermaid: `name.mmd` or a fenced diagram in `DESIGN.md`; SVG optional

Keep the design's approval evidence and relevant RFC/ADR links in `DESIGN.md`. Existing accepted designs under `docs/architecture/designs/` remain valid; link them rather than duplicating content.

Current Form Phase 3 design records:

- `docs/designs/form-phase3/DESIGN.md` — P3a discovery and P3b architecture gate
- `docs/designs/form-p3c/DESIGN.md` — P3c React 19 Form Actions and RSC boundary hygiene (accepted 2026-12-25; RFC 0026 and ADR 0005 / ADR P3-2)

Release audit records:

- `docs/designs/core-release-readiness/README.md` — Core experimental release-readiness audit pointer
