# IAM Atlas Documentation

> [!NOTE]
> This file provides a reading path through the IAM Atlas documentation.
> It is an orientation layer, not a replacement for the individual documents.

The documentation describes IAM Atlas as a product, system, frontend application, and development project.
Use it as the project knowledge base before changing code or interpreting feature requirements.

## Recommended Reading Path

Start with the [project README](../README.md) for repository orientation, setup, commands, contribution limits, and
license information.
Then read the [repository structure](process/repository-structure.md) to learn where documentation, configuration, and
frontend source files belong.
For work by internal maintainers or AI agents, read the [contributor workflow](process/contributor-workflow.md) before
making repository changes.

Read the [stakeholders](product/stakeholders.md) and [personas](product/personas/) to understand who IAM Atlas is for.
Use the [product documentation index](product/) for the local product reading path.
Use the [system documentation index](product/system/) and [quality goals](product/system/quality-goals.md) to
understand system behavior and architectural priorities.

Read the feature specifications before changing user-visible behavior.
The main entry points are:

- [Feature Specifications](product/system/features/)
- [Home Overview](product/system/features/home/home-feat-01-present-iam-atlas-overview.md)
- [Taxonomy Features](product/system/features/taxonomy/)
- [Known Limitations And Extension Points](product/system/features/limitations-and-extension-points.md)

Read the frontend documentation before changing React implementation, UI composition, or design-system alignment.
The main frontend documents are:

- [Frontend Architecture](product/system/frontend/architecture/frontend-architecture.md)
- [Frontend Tech Stack](product/system/frontend/tech-stack.md)
- [UI Design Foundations](product/system/frontend/ui-ux-design/ui-design-foundations.md)

Read the process documentation before changing development workflow, tooling, verification, or AI-assisted work.
The main process documents are:

- [Contributor Workflow](process/contributor-workflow.md)
- [Repository Structure](process/repository-structure.md)
- [Development Tooling](process/development-tooling.md)
- [Testing Strategy](process/testing-strategy.md)

## AI Agent Context

AI coding agents should start with [AGENTS.md](../AGENTS.md), this documentation index, and the project README.
For implementation work, agents should then read the relevant feature specification, architecture document, and source
files before editing code.
For the AI-supported development workflow, agents should also use the
[contributor workflow](process/contributor-workflow.md).
