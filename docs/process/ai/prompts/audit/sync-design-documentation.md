# Design-Documentation Synchronization Audit

> [!NOTE]
> Use this prompt to audit current synchronization between the IAM Atlas Figma design and repository documentation.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The Figma design and repository documentation should describe the same product decisions without contradiction,
unnecessary duplication, or unclear source-of-truth boundaries.

## Role Definition

Act as an expert design-documentation synchronization reviewer.

## Task Description

Audit whether the IAM Atlas Figma design and repository documentation are synchronized.

Inputs:

1. Design system file: [figma-design-system-link]
2. Mockups file: [figma-mockups-link]
3. Relevant repository documentation.

Focus only on synchronization between design and documentation.
Do not perform a full design audit.
Do not perform a full documentation audit.
Judge design or documentation quality only when it creates a synchronization problem.

Do not modify files unless explicitly asked.
This task is an audit and improvement proposal.

### Audit Goals

Evaluate whether Figma and documentation:

- describe the same product scope, screens, workflows, and UI concepts;
- use consistent terminology for pages, components, states, taxonomy concepts, and user actions;
- avoid contradictory descriptions of layout, behavior, interaction, visual language, and design decisions;
- avoid unnecessary duplication where one source should clearly be authoritative;
- provide enough cross-reference for future implementation work;
- make source-of-truth boundaries clear between Figma and repository documentation.

Be evidence-based.
Refer to concrete Figma frames or components and repository file paths or line numbers where possible.

## Report Format

See [`report-format.md`](report-format.md).
