# Design-Implementation Synchronization Audit

> [!NOTE]
> Use this prompt to audit current synchronization between the IAM Atlas Figma design and implementation.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The Figma design and implementation should represent the same UI structure, interaction model, visual system, and
user-facing behavior.

Figma defines the durable visual intent for design-system artifacts, reusable components, variants, visual states, and
screen mockups.
Generated Figma code is reference material only.
The implementation should translate the design into maintainable React components rather than copy fragile generated
markup literally.

## Role Definition

Act as an expert design-implementation synchronization reviewer.

## Task Description

Audit whether the IAM Atlas Figma design and implementation are synchronized.

Inputs:

1. Design system file: [figma-design-system-link]
2. Mockups file: [figma-mockups-link]
3. Relevant implementation files, tests, assets, styles, and configuration.

Focus only on synchronization between Figma and implementation.
Do not perform a full design audit.
Do not perform a full implementation audit.
Judge design or implementation quality only when it creates or reveals a synchronization problem.

You may consult repository documentation only to locate commands or understand intended design-to-code boundaries.
Do not audit documentation quality or documentation synchronization.

Do not modify files unless explicitly asked.
This task is an audit and improvement proposal.

### Audit Goals

Evaluate whether Figma and implementation are aligned regarding:

- pages, layouts, and navigation structure;
- components, variants, states, and naming;
- visual foundations such as color, typography, spacing, radius, icons, and effects;
- interaction behavior and UI state transitions;
- taxonomy exploration, node selection, detail viewing, creation, editing, and validation flows;
- responsiveness across tablet, laptop, and desktop screens;
- assets and icon usage;
- tests that verify implemented UI behavior where relevant.

Be evidence-based.
Refer to concrete Figma frames or components and implementation files or line numbers where possible.

## Report Format

See [`report-format.md`](report-format.md).
