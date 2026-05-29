# System Documentation

> [!NOTE]
> This ownership guide maps system-level questions to the documents that own them.
> Update it when system documentation boundaries or primary system entry points change.

System documentation turns product intent into behavior, quality priorities, architecture, and frontend design
direction.

## Ownership

- [Quality Goals](quality-goals.md) owns the prioritized quality attributes used for trade-offs.
- [Feature Specifications](features/README.md) own observable behavior, user-facing constraints, and quality scenarios.
- [Frontend Architecture](frontend/architecture/frontend-architecture.md) owns React responsibility boundaries, state,
  persistence, graph rendering, and derived view models.
- [Frontend Tech Stack](frontend/tech-stack.md) owns technology choices.
- [UI Design Foundations](frontend/ui-ux-design/ui-design-foundations.md) owns Figma alignment, design-token
  translation, typography, iconography, and component naming.
- [Limitations and Extension Points](features/limitations-and-extension-points.md) owns cross-feature boundaries and
  extension points.

Do not duplicate the same requirement across several system documents.
Let one document own the rule and let dependent documents link to it.
