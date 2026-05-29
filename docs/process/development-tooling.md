# Development Tooling

> [!NOTE]
> This document describes repository-wide development tools used while working on IAM Atlas.

IAM Atlas uses a small set of development tools to keep local work reliable, traceable, and easy to continue across
development sessions.
These tools support implementation, documentation, design refinement, version control, and AI-assisted work.

## Tooling

| Category                | Tool                     | Role in IAM Atlas                                         | Reference                        |
|-------------------------|--------------------------|-----------------------------------------------------------|----------------------------------|
| Documentation format    | GitHub Flavored Markdown | Stores product, system, and process docs.                 | [GFM][gfm]                       |
| Development environment | IntelliJ IDEA            | Supports coding, navigation, and refactoring.             | [IntelliJ IDEA][intellij]        |
| Runtime environment     | fnm                      | Manages Node.js versions across development environments. | [fnm][fnm]                       |
| Package manager         | corepack                 | Installs and manages the project's pinned pnpm version.   | [corepack][corepack]             |
| Inline AI assistance    | GitHub Copilot           | Supports short ideation and inline help.                  | [Copilot][copilot]               |
| Agentic AI assistance   | Codex                    | Supports larger docs and implementation tasks.            | [Codex][codex]                   |
| Design and prototyping  | Figma                    | Stores design artifacts and interactive prototypes.       | [Figma][figma]                   |
| Browser UI verification | Playwright               | Runs cross-browser checks for rendered frontend flows.     | [Playwright][playwright]         |
| Version control         | git                      | Tracks local history and scoped changes.                  | [git][git]                       |
| Repository hosting      | GitHub                   | Hosts the repository and pull-request review.             | [GitHub][github]                 |
| Continuous integration  | GitHub Actions           | Runs the tracked frontend CI workflow.                    | [GitHub Actions][github-actions] |
| Dependency management   | GitHub Dependabot        | Supports GitHub-managed updates.                          | [Dependabot][dependabot]         |

GitHub Dependabot is currently managed through GitHub repository settings rather than a tracked
`.github/dependabot.yml` file.
There is intentionally no local Dependabot configuration file at this stage.

The optional [frontend/.playwright/cli.config.json](../../frontend/.playwright/cli.config.json) file supports
ad hoc browser inspection with `playwright-cli`.
It is not part of the automated verification path.
Repository scripts and CI use the frontend workspace Playwright dependency through `pnpm test:browser`.

## Frontend Package And Runtime

IAM Atlas currently uses a frontend-owned package setup.
Package files live under [frontend/](../../frontend/).
There is no root-level `package.json` or root-level `pnpm-workspace.yaml` in the current repository layout.

Run package-manager commands from `frontend/`.
The frontend package declares the exact package-manager expectation through `packageManager` in
[frontend/package.json](../../frontend/package.json).
It declares supported runtime ranges through `engines`.
The Node.js version used by local tools and CI is declared in
[frontend/.node-version](../../frontend/.node-version).
Frontend workspace package-manager policy lives in [frontend/pnpm-workspace.yaml](../../frontend/pnpm-workspace.yaml).
It keeps pnpm's local content-addressable store under `frontend/.pnpm-store/` so package-manager cache files stay within
the frontend-owned workspace area.

The [README](../../README.md) repeats the main Node.js and pnpm requirements for quick setup.
The frontend package remains the source of truth for package-manager and engine requirements.

## Codex App Environment

The tracked [.codex/environments/environment.toml](../../.codex/environments/environment.toml) file supports the Codex
app environment.
It defines a repository-local run action that starts the Vite development server from `frontend/`.

The file is environment metadata, not product configuration.
Maintainers should not treat it as the source of runtime requirements, application behavior, package-manager versions,
or CI behavior.
If the Codex app regenerates the file, review the diff for repository relevance before committing it.

## Approved Dependency Build Scripts

The frontend workspace records the approved dependency build-script allowlist in
[frontend/pnpm-workspace.yaml](../../frontend/pnpm-workspace.yaml).
The current allowlist permits install or build scripts for `esbuild` and `msw`.

Treat this allowlist as a dependency-safety decision.
Add an allowlist entry only after reviewing why the dependency needs an install or build script and why that script is
acceptable for IAM Atlas development.
Do not add entries only to silence package-manager warnings.

[gfm]: https://github.github.com/gfm/

[intellij]: https://www.jetbrains.com/idea/

[fnm]: https://github.com/Schniz/fnm

[corepack]: https://nodejs.org/api/corepack.html

[copilot]: https://github.com/features/copilot

[codex]: https://openai.com/codex/

[figma]: https://www.figma.com

[playwright]: https://playwright.dev

[git]: https://git-scm.com

[github]: https://github.com

[github-actions]: https://github.com/features/actions

[dependabot]: https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/dependabot-quickstart-guide
