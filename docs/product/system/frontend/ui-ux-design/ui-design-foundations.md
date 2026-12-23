# UI Design Foundations

> [!NOTE]
> This reference owns durable UI design guidance and the relationship between Figma and implemented tokens.
> Update it when design-source ownership, token translation, or reusable UI policy changes.

IAM Atlas uses Figma for design intent and the frontend stylesheet for implemented token mapping.
Documentation explains how those sources relate to each other.
It should not copy every design variable into prose.

## Design Artifacts

The design artifacts are organized in two Figma files:

- [Design System](https://www.figma.com/design/dYwxI836bN9dCta1NFpISU/IAM-Atlas-Design-System)
- [Mockups](https://www.figma.com/design/8ZtMl1g5MSe9RuieHMsmpD/Mockups)

The files are not public, so opening them requires access permission from the maintainer.

The design system file owns reusable foundations, variables, components, variants, and visual states.
The mockup file applies those foundations to concrete IAM Atlas screens.

Figma Make may be used for interactive exploration.
Promote durable visual decisions back into the design system, mockups, or implementation source before treating them as
product guidance.

## Source Ownership

| Source                         | Owns                                                       |
|--------------------------------|------------------------------------------------------------|
| Figma design system            | Visual intent, component variants, semantic variables.     |
| Figma mockups                  | Screen composition and intended product workflows.         |
| [`index.css`](../../../../../frontend/src/index.css) | Implemented CSS variables, Tailwind mappings, base styles. |
| React components               | Interaction behavior, accessibility behavior, and state.   |
| Feature specs                  | Product requirements and user-visible behavior.            |

When sources diverge, decide whether the implementation is wrong, the design artifact is stale, or the product
requirement has changed.
Do not solve drift by documenting a third version of the same decision.

## Component Naming

Use semantic names that describe interface purpose.
Names such as `Action/Button`, `Taxonomy/Node`, `Sidebar/NodeDetails`, and
`color/action/primary/background/default` are more useful than names that describe only a color or shape.

React component names should preserve the same intent where practical.
Implementation structure may differ from Figma when accessibility, state management, composition, or responsiveness
requires it.

## Token Translation

Figma variables express design intent.
The React implementation translates that intent into CSS variables and Tailwind-compatible utilities in
[`index.css`](../../../../../frontend/src/index.css).

That translation is expected.
A Figma action color, for example, may become a CSS variable used by Tailwind utilities and shadcn-compatible component
styles.
Keep the semantic purpose traceable.

Avoid listing every color, radius, spacing, or typography value in documentation.
Raw values belong in Figma and CSS unless a value represents a documented product or accessibility decision.

## Color and Surface Use

Use semantic color roles for surfaces, text, borders, focus states, actions, and destructive actions.
Components should refer to purpose-oriented variables rather than hard-coded color values.

The IAM Atlas palette should stay restrained enough for research and maintenance work.
New color roles should be introduced only when they communicate a distinct product meaning or interaction state.

## Typography

IAM Atlas uses Inter for product typography.
Figma text styles define the intended hierarchy for display text, titles, body copy, labels, captions, form text, and
compact metadata.

Implementation may use responsive CSS for route-specific composition, especially on the Home route where viewport size
affects the first impression.
When responsive implementation behavior becomes product intent, reflect it in Figma notes or mockups.

## Iconography

Use Lucide React for navigation, search, taxonomy controls, source links, sidebar actions, and canvas tools.
Prefer an existing Lucide icon before introducing custom icon artwork.

Icon-only controls need accessible names in the React implementation.
Documentation should describe the policy, while source code owns the concrete labels and control behavior.

## User-Facing Copy

User-facing copy should be concise, specific, and action-oriented.
Labels, empty states, status messages, and error messages should help the user understand what happened and what to do
next.

Error messages should not blame the user.
They should identify the problem, preserve confidence that existing taxonomy work is safe when applicable, and provide
the shortest useful recovery path.

Avoid metaphorical or idiomatic copy in product text.
Literal wording is easier to translate, easier to test, and better for readers who scan quickly or use assistive
technology.

## Spacing, Radius, and Size

Use the design system spacing scale for layout rhythm.
Avoid arbitrary spacing values unless a local layout constraint requires them.

Use shared radius and size variables for buttons, form fields, floating controls, taxonomy nodes, icon buttons, sidebar
width, and canvas controls.
Stable dimensions matter most for graph and toolbar surfaces.
Hover states, labels, icons, and dynamic content should not shift layout unexpectedly.

## Updating UI Guidance

Update this document when the design system relationship changes, when a new class of UI pattern appears, or when Figma
and code need a new ownership rule.
Update feature specs instead when the change is about user-visible product behavior.
