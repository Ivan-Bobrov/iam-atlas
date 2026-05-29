# System Documentation

> [!NOTE]
> System documentation turns product intent into behavior, quality priorities, architecture, and frontend design
> direction.

System documentation describes IAM Atlas behavior and technical boundaries.
It is more specific than stakeholder or persona documentation and broader than source code.

## Choose The Owning Document

Use [quality goals](quality-goals.md) when a change affects maintainability, reliability, interaction capability,
performance efficiency, or flexibility.
Use [feature specifications](features/README.md) when a change affects observable behavior, user-facing constraints, or
quality alignment.
Use [frontend architecture](frontend/architecture/frontend-architecture.md) when a change affects React state,
rendering, persistence, graph layout, search derivation, or workspace responsibilities.
Use [frontend tech stack](frontend/tech-stack.md) before changing frontend libraries, build tooling, or runtime
expectations.
Use [UI design foundations](frontend/ui-ux-design/ui-design-foundations.md) before changing visual design, interaction
patterns, component composition, or token interpretation.

## Maintenance Rules

Do not duplicate the same requirement across several system documents.
Instead, let one document own the requirement and let other documents link to it only when they depend on that source of
truth.

Feature specifications should own what the system must do.
Architecture should own how frontend responsibilities are separated.
Tech stack documentation should own library and tooling choices.
UI design foundations should own visual and interaction conventions.

Use [known limitations and extension points](features/limitations-and-extension-points.md) when a boundary spans several
features or depends on both product and architecture decisions.
