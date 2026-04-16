# Tech Stack

> [!NOTE]
> This document defines the chosen technology stack for IAM Atlas.
> The stack is intentionally minimal and optimized for maintainability, reliability, and local-first development.

## Selection Principles

IAM Atlas uses as few tools and libraries as possible while preserving high development quality.
A technology is included only if it clearly improves one of the prioritized quality goals described in
[`quality-goals.md`](quality-goals.md).

## Chosen Stack

| Category                       | Choice                            | Brief Description and Reason                                                                                              | Official Documentation                                                                                        |
|--------------------------------|-----------------------------------|---------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------|
| Language                       | **TypeScript**                    | Main implementation language for the frontend. Strong typing improves maintainability and reduces taxonomy-logic defects. | [TypeScript Docs](https://www.typescriptlang.org/docs/)                                                       |
| UI Framework                   | **React**                         | Component-based UI architecture for taxonomy visualization, node details, and CRUD workflows.                             | [React Docs](https://react.dev/)                                                                              |
| Build Tool / Dev Server        | **Vite**                          | Fast local development, lightweight configuration, and efficient production builds for React + TypeScript.                | [Vite Guide](https://vite.dev/guide/)                                                                         |
| Styling                        | **Tailwind CSS**                  | Utility-first styling with low friction for building clear, consistent UI quickly.                                        | [Tailwind CSS Docs](https://tailwindcss.com/docs)                                                             |
| Persistence                    | **IndexedDB (browser API)**       | Local-first persistent storage for taxonomy data without backend dependency.                                              | [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)                           |
| Testing (unit + integration)   | **Vitest**                        | Fast test runner aligned with Vite; used for taxonomy domain logic and UI interaction tests.                              | [Vitest Guide](https://vitest.dev/guide/)                                                                     |
| UI Testing Library             | **Testing Library (React)**       | Tests user-visible behavior instead of implementation details, improving confidence in interaction workflows.             | [React Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)                   |
| Documentation Format           | **Markdown**                      | Source format for feature, architecture, and system documentation.                                                        | [CommonMark Spec](https://spec.commonmark.org/)                                                               |
| IDE                            | **IntelliJ IDEA**                 | Primary development environment for coding, refactoring, and navigation.                                                  | [IntelliJ IDEA Documentation](https://www.jetbrains.com/help/idea/getting-started.html)                       |
| AI Pairing in IDE              | **GitHub Copilot / AI Assistant** | Inline assistance and quick ideation during development.                                                                  | [GitHub Copilot Docs](https://docs.github.com/en/copilot)                                                     |
| Agentic Implementation Support | **Codex**                         | Used for larger implementation, refactoring, documentation, and repetitive tasks.                                         | [OpenAI Codex Docs](https://platform.openai.com/docs/codex/overview)                                          |
| UI/UX Ideation + Design        | **Google Stitch + Figma**         | Google Stitch for AI-generated UI starting points; Figma for refinement and handoff-quality mockups.                      | [Stitch (Google Labs)](https://stitch.withgoogle.com/) / [Figma Help Center](https://help.figma.com/hc/en-us) |
| Version Control                | **git**                           | Distributed version control for local history, branching, and merge workflows.                                            | [git Documentation](https://git-scm.com/docs/git)                                                             |
| Repository Hosting             | **GitHub**                        | Primary remote hosting for the IAM Atlas repository and pull-request-based change integration.                            | [GitHub Docs](https://docs.github.com/)                                                                       |
