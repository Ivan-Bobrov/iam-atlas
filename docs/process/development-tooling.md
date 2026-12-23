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
| Package-manager installation | npm | Installs pnpm, which switches to the version pinned by the frontend package. |
| Package management | pnpm | Installs frontend dependencies and runs frontend scripts. |
| Code editor | Visual Studio Code | Supports source editing, code navigation, debugging, task running, and version control. |
| Inline AI assistance | GitHub Copilot | Supports short ideation and inline help. |
| Agentic AI assistance | Codex | Supports larger documentation and implementation tasks. |
| Design and prototyping | Figma | Stores design-system artifacts, screen mockups, and prototypes. |
| Version control | git | Tracks local history and scoped changes. |
| GitHub command-line interface | gh | Supports terminal and script access to GitHub pull requests, issues, repositories, and GitHub Actions workflows. |
| Repository hosting | GitHub | Hosts source control, pull-request review, and repository settings. |
| Continuous integration | GitHub Actions | Runs the tracked frontend CI workflow. |
| Continuous delivery | GitHub Actions | Publishes GitHub Releases and multi-platform GHCR images from SemVer tags. |
| Versioning | Semantic Versioning | Communicates release identity and compatibility expectations. |
| Container image build | Docker | Builds the static frontend release image without requiring Docker for local development. |
| Container registry | GitHub Container Registry | Stores the public IAM Atlas release images. |
| Dependency update support | GitHub Dependabot | Proposes reviewed updates for GitHub Actions and Docker base images. |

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
store path and any approved dependency build scripts.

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
The release workflow also validates SemVer release tags, checks for secrets, builds the multi-platform Linux Docker
release image, publishes it to GitHub Container Registry, and creates GitHub Releases.

Use [Branching Model](branching-model.md) for branch flow.
Use [Release Process](release-process.md) for release preconditions, image tags, and release checks.
Use [GitHub Repository Settings](github-repository-settings.md) for GitHub settings that cannot be fully represented by
tracked workflow files.

The tracked [.github/dependabot.yml](../../.github/dependabot.yml) file schedules weekly Dependabot version updates
against `dev`.
It covers GitHub Actions workflow actions and Docker base images.
Review Dependabot pull requests as release-chain maintenance and keep required CI checks in place before merging them.

## Dependency Build Scripts

pnpm runs dependency build scripts only when `allowBuilds` in
[frontend/pnpm-workspace.yaml](../../frontend/pnpm-workspace.yaml) approves them.
The setting is absent while no dependency needs a build script.
Treat every entry as a dependency-safety decision.

Add an entry only after reviewing why the dependency needs an install or build script and why that script is acceptable
for IAM Atlas development.
Do not add entries only to silence package-manager warnings.

## Dependency Licenses

Every production build writes the licenses of the bundled npm packages to `dist/third-party-licenses.txt`.
[frontend/third-party-licenses.ts](../../frontend/third-party-licenses.ts) collects them from the installed packages,
including packages that only provide styles or fonts.
The build fails when a package has no license text.
In that case, find the text in the source repository of the package before shipping the dependency.

[Third-Party Notices](../../THIRD_PARTY_NOTICES.md) covers files from other projects that are stored in this repository.
Update it when such files are added, replaced, or removed.
