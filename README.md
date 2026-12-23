# IAM Atlas

> [!NOTE]
> This landing page owns project orientation, quick-start entry points, and links into the documentation map.
> Keep detailed setup, feature, architecture, and workflow guidance in the documents it links to.

IAM Atlas is a research-oriented web application for managing and exploring a structured taxonomy of the Identity and
Access Management domain.
The application is local-first.
It stores taxonomy work in the browser and runs without a backend service, database server, Docker setup, or required
environment variables.

The repository is maintained as a long-lived research software artifact.
Documentation, tests, and implementation are kept close enough to evolve together, but each source has a clear purpose.

## Quick Start

The frontend owns the local runtime and package-manager requirements.
Use [frontend/package.json](frontend/package.json) and [frontend/.node-version](frontend/.node-version) as the exact
version sources of truth.

With the declared Node.js version active, install pnpm and start the app from the frontend workspace:

```sh
npm install --global pnpm
cd frontend
pnpm install
pnpm dev
```

pnpm switches to the version pinned in `frontend/package.json` by itself.

Vite prints the local app URL in the terminal.
Detailed setup, command usage, and browser-test installation are documented in
[Local Development](docs/process/local-development.md).

## Release Artifacts

IAM Atlas releases are published from SemVer tags on `main`.
Each release provides a GitHub Release and a private or inherited-visibility Docker image that serves the built static
frontend.

Docker is a release artifact convenience and is not required for local development.
Branching is documented in [Branching Model](docs/process/branching-model.md).
Release versioning, image tags, and release checks are documented in [Release Process](docs/process/release-process.md).

## Documentation

Start with the [documentation map](docs/README.md) when you need to find the right product, process, architecture, or
reference document.
The documentation map is the single reader-facing index for IAM Atlas.

Common entry points are:

- [Users and roles](docs/product/users.md) for who IAM Atlas serves.
- [Quality goals](docs/product/system/quality-goals.md) for architectural trade-offs.
- [Feature specifications](docs/product/system/features/README.md) for intended user-visible behavior.
- [Frontend architecture](docs/product/system/frontend/architecture/frontend-architecture.md) for state, persistence,
  rendering, and responsibility boundaries.
- [Contributor workflow](docs/process/contributor-workflow.md) for scoped repository changes.

## Repository Shape

The main working areas are:

- `docs/` for product, system, process, architecture, and design documentation.
- `frontend/` for the React frontend application.
- `.agents/` for repository-owned AI-agent skills and prompt templates.
- `.github/` and `.codex/` for repository-owned automation and Codex app environment metadata.

Use [Repository Structure](docs/process/repository-structure.md) before changing where files belong.

## Contributing

IAM Atlas does not accept external contributions unless the project owner grants explicit permission.
Internal maintainers and AI agents should follow the [Contributor Workflow](docs/process/contributor-workflow.md).

## License

IAM Atlas is maintained under a proprietary, all-rights-reserved model.
The source code is not licensed for public use, modification, redistribution, or commercial reuse unless the project
owner grants explicit permission.
Access to a running instance may be made available under separate usage terms.
