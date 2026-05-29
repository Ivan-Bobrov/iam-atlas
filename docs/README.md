# IAM Atlas Documentation

> [!NOTE]
> This file provides a reading path through the IAM Atlas documentation.
> It is an orientation layer, not a replacement for the individual documents.

The documentation describes the intended product, system behavior, architecture, design direction, and development
process for IAM Atlas.
Use it as the project knowledge base before changing implementation code.

## Recommended Reading Path

Start with the [project README](../README.md) for repository orientation, setup, commands, contribution limits, and
license information.
Then read the [repository structure](process/repository-structure.md) to understand where documentation, configuration,
and frontend source files belong.
For work by internal maintainers or AI agents, read the [contributor workflow](process/contributor-workflow.md) before
making repository changes.

Read the [stakeholders](product/stakeholders.md) and [personas](product/personas/) to understand who IAM Atlas is for.
Then read the [quality goals](product/system/quality-goals.md) to understand the main architectural priorities.

Read the feature specifications when working on user-visible behavior.
The current feature areas are:

- [Home](product/system/features/home/)
- [Taxonomy](product/system/features/taxonomy/)

Read the frontend documentation when working on React implementation, UI composition, or design-system alignment.
The main frontend documents are:

- [Frontend Architecture](product/system/frontend/architecture/frontend-architecture.md)
- [Frontend Tech Stack](product/system/frontend/tech-stack.md)
- [UI Design Foundations](product/system/frontend/ui-ux-design/ui-design-foundations.md)

Read the process documentation when working on development workflow, tooling, verification, or AI-assisted work.
The main process documents are:

- [Contributor Workflow](process/contributor-workflow.md)
- [Repository Structure](process/repository-structure.md)
- [Development Tooling](process/development-tooling.md)
- [Testing Strategy](process/testing-strategy.md)

## AI Agent Context

AI coding agents should start with [AGENTS.md](../AGENTS.md), this documentation index, and the project README.
For implementation tasks, agents should then read the relevant feature specification, architecture document, and source
files before changing code.
For the AI-supported development workflow, agents should also use the
[contributor workflow](process/contributor-workflow.md).
