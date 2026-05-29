# Product Documentation

> [!NOTE]
> Product documentation explains who IAM Atlas serves, why the product exists, and which behavior the system must
> support.

Use product documentation before changing user-visible behavior, interpreting feature requirements, or evaluating
whether a proposed capability belongs in the current product scope.

## Product Decision Context

Start with [stakeholders](stakeholders.md) when a decision depends on whose goals, expectations, or review needs matter.
Use [personas](personas/README.md) to translate those stakeholder groups into concrete usage contexts.
Use [system documentation](system/README.md) when product intent must be expressed as behavior, constraints, quality
goals, architecture, or frontend design direction.

Product documents should describe intent and requirements rather than implementation status.
When a product decision changes observable behavior, update the relevant feature specification instead of burying the
decision in source comments, tests, or change history.

## Product Documentation Boundaries

Keep stakeholder and persona documents focused on user goals, usage context, and decision relevance.
Keep feature specifications focused on observable behavior, constraints, and quality alignment.
Keep architecture and frontend design documents focused on how the system supports documented product behavior.

Use [known limitations and extension points](system/features/limitations-and-extension-points.md) when a change would
move a documented boundary, introduce a future capability, or reinterpret what IAM Atlas intentionally does not do yet.
