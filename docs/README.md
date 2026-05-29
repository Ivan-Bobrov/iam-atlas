# IAM Atlas Documentation

> [!NOTE]
> This file helps maintainers and AI agents choose which documentation should guide a change.
> It is not a complete index of every Markdown file.

The documentation describes IAM Atlas as a product, system, frontend application, and development project.
Use it as the project knowledge base before changing behavior, architecture, tooling, tests, or documentation.

## Start With Intent

Start with the [project README](../README.md) for repository orientation, setup, commands, contribution limits, and
license information.
Then read the [repository structure](process/repository-structure.md) to learn where documentation, configuration, and
frontend source files belong.
For work by internal maintainers or AI agents, read the [contributor workflow](process/contributor-workflow.md) before
making repository changes.

Read [stakeholders](product/stakeholders.md) when a decision depends on who IAM Atlas serves.
Use [personas](product/personas/README.md) when a feature or design choice needs a concrete user context.
Use [quality goals](product/system/quality-goals.md) when choosing between implementation or design trade-offs.

## Change-Specific Guidance

[Feature specifications](product/system/features/README.md) define intended behavior, constraints, and quality
alignment.
Use [known limitations and extension points](product/system/features/limitations-and-extension-points.md) when a change
touches a documented product boundary or future capability area.

Read the frontend documentation before changing React implementation, UI composition, or design-system alignment.
Use [frontend architecture](product/system/frontend/architecture/frontend-architecture.md) for state, rendering,
persistence, graph layout, and workspace responsibility decisions.
Use [frontend tech stack](product/system/frontend/tech-stack.md) before changing frontend libraries or tooling choices.
Use [UI design foundations](product/system/frontend/ui-ux-design/ui-design-foundations.md) before changing visual
patterns, component composition, or design-token interpretation.

Read the process documentation before changing development workflow, tooling, verification, or AI-assisted work.
Use [development tooling](process/development-tooling.md) for runtime, package-management, and environment decisions.
Use [testing strategy](process/testing-strategy.md) before changing verification scope, test locations, or coverage
policy.

## AI Agent Context

AI coding agents should start with [AGENTS.md](../AGENTS.md), this guide, and the project README.
For implementation work, agents should then read the relevant feature specification, architecture document, and source
files before editing code.
Agents should follow the contributor workflow when a change affects documented behavior, tests, architecture, tooling,
or implementation.
