# Design Audit

> [!NOTE]
> Use this prompt to audit the IAM Atlas Figma design.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The application is part of a longer research program, so the design should be maintainable, consistent, understandable,
and easy to evolve.

## Role Definition

Act as an expert UI/UX designer and design systems auditor.

## Task Description

Audit the current IAM Atlas Figma design, including:

1. Design system file: [figma-design-system-link]
2. Mockups file: [figma-mockups-link]

Focus only on the Figma design.
Do not inspect repository documentation, source code, tests, configuration files, or implementation details.

### Audit Goals

The goal is not to redesign the product from scratch.
The goal is to identify practical improvements that make the design clearer, more consistent, more maintainable, and
easier to translate into a robust frontend implementation.

Evaluate whether the Figma design:

- has clear visual foundations and reusable design decisions;
- uses consistent variables, styles, components, variants, states, and naming;
- supports coherent page layouts and interaction flows;
- can adapt to tablet, laptop, and desktop screens without unnecessary duplication;
- is understandable for future designers, maintainers, and implementers;
- avoids fragile layout structure, ambiguous component boundaries, and unnecessary visual complexity.

Be evidence-based.
Refer to concrete Figma pages, frames, components, variants, variables, styles, or mockups whenever possible.

### Audit Areas

#### 1. Design Foundations

Evaluate consistency across:

- colors;
- typography;
- spacing;
- radius;
- strokes;
- effects;
- icons;
- variables;
- styles;
- naming; and
- semantic decisions.
Check whether the design foundations are understandable, reusable, and appropriately scoped.
Identify duplicated, ambiguous, unused, overly specific, or inconsistently applied foundations.

#### 2. Components and Variants

Evaluate whether components are

- reusable,
- well-scoped, and
- easy to maintain.

Check consistency across:

- component boundaries, variants, states, and properties;
- nested components;
- icon usage;
- naming; and
- instances.
Identify components that should be

- merged,
- split,
- renamed,
- simplified, or
- extracted from mockups.

#### 3. Layouts and Responsiveness

Evaluate whether mockups use robust layout structure.
Check the following layout attributes:

- Auto Layout,
- constraints,
- resizing behavior,
- padding,
- gaps,
- alignment,
- hierarchy,
- frame structure,
- repeated patterns, and
- adaptation across tablet, laptop, and desktop screens.

Identify designs that look correct visually but rely on fragile manual positioning.

#### 4. Product Screen Clarity

Evaluate whether the designed screens communicate the product clearly and support the intended user tasks.
Check visible product-screen elements and interaction states, including:

- visual hierarchy,
- navigation,
- taxonomy exploration,
- node selection,
- detail viewing,
- creation,
- editing,
- empty states,
- error states,
- loading states,
- disabled states,
- other important interaction states visible in Figma.

## Report Format

See [`report-format.md`](report-format.md).
