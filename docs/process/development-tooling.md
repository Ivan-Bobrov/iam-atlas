# Development Tooling

> [!NOTE]
> This reference owns repository-wide tooling decisions and responsibility boundaries.
> Keep setup commands in Local Development and exact versions or executable configuration in source files.

IAM Atlas keeps tooling decisions separate from command instructions.
Use [Local Development](local-development.md) for setup steps and commands.

## Tooling Decisions

| Category | Tool | Role |
|----------|------|------|
| Documentation format | GitHub Flavored Markdown | Stores product, system, and process documentation. |
| Runtime management | fnm | Manages the local Node.js version used by the frontend workspace. |
| Package-manager activation | Corepack | Uses the pnpm version pinned by the frontend package. |
| Package management | pnpm | Installs frontend dependencies and runs frontend scripts. |
| Code editor | Visual Studio Code | Supports source editing, code navigation, debugging, task running, and version control. |
| Inline AI assistance | GitHub Copilot | Supports short ideation and inline help. |
| Agentic AI assistance | Codex | Supports larger documentation and implementation tasks. |
| Design and prototyping | Figma | Stores design-system artifacts, screen mockups, and prototypes. |
| Version control | git | Tracks local history and scoped changes. |
| GitHub command-line interface | gh | Supports terminal and script access to GitHub pull requests, issues, repositories, and GitHub Actions workflows. |
| Repository hosting | GitHub | Hosts source control, pull-request review, and repository settings. |
| Continuous integration | GitHub Actions | Runs the tracked frontend CI workflow. |
| Dependency update support | GitHub Dependabot | Supports GitHub-managed dependency update review. |

The frontend technology stack is documented separately in
[Frontend Tech Stack](../product/system/frontend/tech-stack.md).

## Package and Runtime Ownership

The frontend owns package and runtime configuration.
There is no root-level package workspace in the current repository layout.

Use [frontend/package.json](../../frontend/package.json) for frontend scripts, dependencies, package-manager pinning,
and supported engine ranges.
Use [frontend/.node-version](../../frontend/.node-version) for the Node.js version used by local tools and GitHub
Actions.
Use [frontend/pnpm-workspace.yaml](../../frontend/pnpm-workspace.yaml) for pnpm workspace policy, including the local
store path and approved dependency build-script allowlist.

The README may summarize the current setup for quick orientation.
It should not copy full package metadata.

## Codex App Environment

The tracked [.codex/environments/environment.toml](../../.codex/environments/environment.toml) file supports the Codex
app run action for the local frontend development server.
It is environment metadata, not product runtime configuration.

If the Codex app regenerates the file, review the diff before committing it.
Do not treat it as the source for application behavior, package versions, or CI behavior.

## GitHub Automation

The tracked GitHub Actions workflow lives under `.github/workflows/`.
It verifies frontend formatting, linting, Vitest tests, production build, and Playwright browser UI tests.

GitHub repository settings manage Dependabot.
There is no tracked Dependabot configuration file.

## Dependency Build Scripts

The frontend workspace records approved dependency build scripts in
[frontend/pnpm-workspace.yaml](../../frontend/pnpm-workspace.yaml).
Treat this allowlist as a dependency-safety decision.

Add an entry only after reviewing why the dependency needs an install or build script and why that script is acceptable
for IAM Atlas development.
Do not add entries only to silence package-manager warnings.
