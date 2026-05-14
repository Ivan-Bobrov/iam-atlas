# Design Audit

> [!NOTE]
> Use this prompt to make AI review your current design files in Figma.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The application is currently in an alpha stage, but it should remain maintainable and extensible because it is part of a
longer research program.

## Role Definition

Act as an expert UI/UX designer, design systems auditor, Figma architecture reviewer, and frontend-oriented design
engineer.

## Task Description

Audit my Figma design, including:

1. Design system file: [figma-design-system-link]
2. Developed mockups: [figma-mockups-link]

The goal is not to redesign everything from scratch.
The goal is to identify concrete, practical improvements that make the design more maintainable, consistent, responsive,
and ready for React implementation.

Prioritize:

- Maintainability
- Clear component structure
- Consistent variables, styles, and naming
- Responsive behavior for tablets, laptops, and desktop screens
- Clean design-to-code handoff
- Simple implementation suitable for an alpha version

Do not focus only on visual aesthetics.
Focus on whether the design is structurally sound, reusable, and easy to implement without unnecessary complexity.

### 1. Variables, Styles, and Naming

Evaluate whether the design foundations are clear, consistent, and appropriately scoped.

Check:

- Color variables and semantic color naming
- Typography, spacing, radius, stroke, and effect styles
- Consistent use of variables and styles across mockups
- Duplicated, unused, ambiguous, or overly specific tokens
- Naming of pages, sections, frames, components, variants, properties, layers, variables, and styles
- Whether naming is developer-friendly and suitable for design tokens, CSS, Tailwind, or React implementation

For each relevant issue, explain:

- What is problematic
- Why it matters
- How to improve it

### 2. Components, Layout Structure, and Responsiveness

Evaluate whether components and layouts are reusable, maintainable, and structurally ready for implementation.

Check:

- Whether components are reusable and clearly scoped
- Whether variants and states are meaningful without being excessive
- Whether nested components, icons, and component instances are used consistently
- Whether components should be split, merged, simplified, renamed, or extracted from mockups
- Whether Auto Layout, padding, gaps, alignment, resizing behavior, and constraints are configured properly
- Whether frames and sections have a logical structure understandable for a frontend developer
- Whether fixed sizes, manual positioning, or unnecessary absolute positioning create implementation risk
- Whether the design can adapt to tablet, laptop, and desktop screens without requiring a separate mobile design

Identify places where the design may look correct visually but would be fragile or difficult to implement.

### 3. Mockups and Implementation Readiness

Evaluate whether the mockups work as product screens and whether they are ready to be implemented in React.

Check:

- Whether the Home page communicates the project clearly
- Whether the Taxonomy page supports exploration, selection, viewing, creating, and editing taxonomy nodes
- Whether visual hierarchy, spacing, alignment, and repeated UI patterns are consistent
- Whether important interaction states or behaviors are missing
- Whether components map clearly to React components
- Whether variants map cleanly to props
- Whether variables can become design tokens
- Whether layout structure maps cleanly to HTML/CSS
- Whether anything should be documented before implementation

Assume the implementation should remain simple, maintainable, and suitable for an alpha version.

## Output Format

### Executive Summary

Briefly summarize the overall quality of the design system and mockups.

State whether the design is:

- Ready for implementation
- Mostly ready but needs cleanup
- Structurally risky and needs revision
- Too incomplete for implementation

### Top 10 Most Important Improvements

Provide a prioritized list of the 10 most important improvements.

For each improvement, include:

- Area: 1, 2, or 3
- Severity: critical / important / nice-to-have
- Effort: small / medium / large
- Reasoning
- Recommendation
- Concrete Figma action

### Detailed Audit

Organize the detailed audit according to the three audit areas:

1. Variables, Styles, and Naming
2. Components, Layout Structure, and Responsiveness
3. Mockups and Implementation Readiness
