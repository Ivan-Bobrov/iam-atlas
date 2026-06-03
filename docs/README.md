# IAM Atlas Documentation

> [!NOTE]
> This map owns reader navigation across IAM Atlas documentation.
> Update it when a document becomes a primary entry point or a documented reader task changes.

Choose documents by the job you need to do:

| Reader task | Diataxis type | Start here | When to use it |
|-------------|---------------|------------|-------------|
| Understand the product | Explanation | [Users](product/users.md) | A decision depends on who IAM Atlas serves. |
| Understand quality trade-offs | Explanation | [Quality Goals](product/system/quality-goals.md) | A change affects maintainability, reliability, interaction, performance, or flexibility. |
| Change user-visible behavior | Reference | [Feature Specifications](product/system/features/README.md) | A change affects taxonomy, Home, import, export, or workflow behavior. |
| Understand data shape | Reference | [Taxonomy Node Schema](product/system/features/taxonomy/taxonomy-node-schema.md) | A change depends on node fields, hierarchy validity, or JSON exchange. |
| Change frontend structure | Explanation | [Frontend Architecture](product/system/frontend/architecture/frontend-architecture.md) | A change affects React state, persistence, graph rendering, or derived view models. |
| Change visual design | Reference | [UI Design Foundations](product/system/frontend/ui-ux-design/ui-design-foundations.md) | A change affects Figma alignment, tokens, typography, iconography, or component naming. |
| Change technology choices | Reference | [Frontend Tech Stack](product/system/frontend/tech-stack.md) | A change adds, removes, or reinterprets frontend tools or libraries. |
| Set up or run locally | How-to and reference | [Local Development](process/local-development.md) | You need setup steps, commands, or browser-test installation. |
| Change the repository | How-to | [Contributor Workflow](process/contributor-workflow.md) | You are making a scoped documentation, test, code, tooling, or architecture change. |
| Choose a branch or PR target | Reference | [Branching Model](process/branching-model.md) | You need branch roles, branch naming, or protection guidance. |
| Configure GitHub settings | Reference | [GitHub Repository Settings](process/github-repository-settings.md) | You need default-branch, ruleset, Actions, GHCR, or repository security guidance. |
| Prepare or publish a release | How-to and reference | [Release Process](process/release-process.md) | You need SemVer, Docker image, or release guidance. |
| Place files correctly | Reference | [Repository Structure](process/repository-structure.md) | You need to decide where repository artifacts belong. |
| Choose verification scope | Explanation and reference | [Testing Strategy](process/testing-strategy.md) | You need to decide which test layer or check is appropriate. |
| Write or revise docs | Reference | [Documentation Style Guide](process/documentation-style-guide.md) | You need authoring rules, source ownership, or feature-spec format. |

Documentation should describe intent, requirements, responsibilities, decisions, and workflows.
Implementation files and tests remain the executable source for exact runtime behavior.
When docs and code disagree, update the owning source and then align the dependent source.
