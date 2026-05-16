# Development Tooling

> [!NOTE]
> This document describes repository-wide development tools used while working on IAM Atlas.

IAM Atlas uses a small set of development tools to keep local work reliable, traceable, and easy to continue across
development sessions.
These tools support implementation, documentation, design refinement, version control, and AI-assisted work.

## Tooling

| Category                | Tool                     | Role in IAM Atlas                                               | Reference                        |
|-------------------------|--------------------------|-----------------------------------------------------------------|----------------------------------|
| Documentation format    | GitHub Flavored Markdown | Stores product, system, and process docs.                       | [GFM][gfm]                       |
| Development environment | IntelliJ IDEA            | Supports coding, navigation, and refactoring.                   | [IntelliJ IDEA][intellij]        |
| Runtime environment     | fnm                      | Manages Node.js versions across development environments.       | [fnm][fnm]                       |
| Package manager         | corepack                 | Installs and manages the project's pinned pnpm version.         | [corepack][corepack]             |
| Inline AI assistance    | GitHub Copilot           | Supports short ideation and inline help.                        | [Copilot][copilot]               |
| Agentic AI assistance   | Codex                    | Supports larger docs and implementation tasks.                  | [Codex][codex]                   |
| Design and prototyping  | Figma                    | Stores design artifacts and interactive prototypes.             | [Figma][figma]                   |
| Version control         | git                      | Tracks local history and scoped changes.                        | [git][git]                       |
| Repository hosting      | GitHub                   | Hosts the repository and pull-request review.                   | [GitHub][github]                 |
| Continuous integration  | GitHub Actions           | Verifies frontend formatting, linting, tests, and builds.       | [GitHub Actions][github-actions] |
| Dependency management   | GitHub Dependabot        | Automates dependency updates and security vulnerability alerts. | [Dependabot][dependabot]         |

[gfm]: https://github.github.com/gfm/

[intellij]: https://www.jetbrains.com/idea/

[fnm]: https://github.com/Schniz/fnm

[corepack]: https://nodejs.org/api/corepack.html

[copilot]: https://github.com/features/copilot

[codex]: https://openai.com/codex/

[figma]: https://www.figma.com

[git]: https://git-scm.com

[github]: https://github.com

[github-actions]: https://github.com/features/actions

[dependabot]: https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/dependabot-quickstart-guide
