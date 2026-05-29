# IAM Atlas

*IAM Atlas* is a research-oriented web application for managing and exploring a structured taxonomy of the Identity and
Access Management (IAM) domain.
It supports taxonomy nodes, metadata, and hierarchy visualization.

The project is currently a local-first frontend application.
Its documentation and implementation are kept separate so product knowledge, architecture decisions, and source code can
evolve without crowding the project entry point.

## Project Structure

The repository has a small top-level structure:

```text
iam-atlas/
├── .agents/
├── .github/
├── docs/
├── frontend/
├── .gitignore
├── AGENTS.md
├── README.md
└── skills-lock.json
```

- `.agents/` contains repository-owned AI-agent skills and supporting instructions for assisted development.
- `.github/` contains repository-owned GitHub automation, currently including workflow configuration.
- `docs/` contains product, system, feature, frontend, process, design, and AI-assistance documentation.
- `frontend/` contains the React application, including its package configuration, source code, styling, and build
  setup.
- `.gitignore` excludes generated files, dependency directories, local IDE files, and other non-source artifacts.
- `AGENTS.md` provides repository context for AI agents working on IAM Atlas.
- `README.md` is the project entry point.
- `skills-lock.json` records externally installed AI-agent skills used by the repository.

> [!TIP]
> For a documentation reading path, see [`docs/README.md`](docs/README.md).
> For more details about the repository layout and frontend architecture, see
> [`repository-structure.md`](docs/process/repository-structure.md) and
> [`frontend-architecture.md`](docs/product/system/frontend/architecture/frontend-architecture.md).

## Requirements

IAM Atlas currently runs without Docker, a backend service, a database server, or environment variables.
To work with the app locally, you need:

- [Node.js](https://nodejs.org/) version `24.x`
- [pnpm](https://pnpm.io/) version `11.x`

The exact runtime requirements and package manager expectation are also declared in
[frontend/package.json](frontend/package.json):

```json
{
  "packageManager": "pnpm@11.1.2",
  "engines": {
    "node": ">=24 <25",
    "pnpm": ">=11 <12"
  }
}
```

> [!TIP]
> For frontend technology choices, see [`tech-stack.md`](docs/product/system/frontend/tech-stack.md).
> For repository-wide tooling, see [`development-tooling.md`](docs/process/development-tooling.md).

## Setup

### Recommended Local Tool Setup

IAM Atlas expects Node.js `24.x` and pnpm `11.x`.
The recommended local setup uses [`fnm`](https://www.fnmnode.com/) for Node.js version management and Corepack for
the project-pinned pnpm version.

On macOS with Homebrew, install and initialize `fnm`:

```sh
brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
exec zsh
```

Then install and activate the Node.js version declared by the frontend:

```sh
cd frontend
fnm install
fnm use

node -v
```

Enable Corepack and install the pnpm version declared in `frontend/package.json`:

```sh
npm install --global corepack@latest
corepack enable pnpm
corepack install

pnpm -v
```

After this initial setup, `fnm` automatically switches to the configured Node.js version when entering the frontend
directory.
Corepack uses the pnpm version declared in `frontend/package.json`.

> [!WARNING]
> The global Corepack installation belongs to the currently active Node.js installation managed by `fnm`.
> If another Node.js version is installed and used later, Corepack may need to be enabled again for that Node.js
> installation.

### Install Dependencies

Install the frontend dependencies from the frontend workspace:

```sh
cd frontend
pnpm install
```

## Frontend Commands

> [!NOTE]
> Run all commands in this section from the `frontend/` directory.

### Development Server

```sh
pnpm dev
```

Starts the Vite development server, serves the React app locally, and reloads the browser when source files change.
Vite prints the local app URL in the terminal.
Stop the server with `Ctrl+C`.

### Type Check

```sh
pnpm typecheck
```

Runs the TypeScript compiler in build mode.
This verifies TypeScript types without creating a production frontend bundle.

### Lint

```sh
pnpm lint
```

Runs ESLint over the frontend project.
This checks the source code for configured style, correctness, and React-related issues.

### Test

```sh
pnpm test
```

Runs the Vitest suite once.
The suite uses Testing Library for React behavior tests and jsdom for browser-like DOM APIs.

```sh
pnpm test:coverage
```

Runs the same Vitest suite with coverage reporting for frontend source files.
Coverage intentionally excludes test files, test setup code, the React entry point, and generated shadcn/ui component
source.

### Browser UI Tests

```sh
pnpm test:browser:install
```

Installs the Playwright-managed WebKit browser binary required for local browser UI verification.
Repository scripts use the frontend workspace Playwright dependency for reproducible verification.
A globally installed Playwright CLI can still be used for ad hoc local inspection.

```sh
pnpm test:browser
```

Runs the Playwright browser UI suite from `frontend/tests/browser-ui/`.
The suite starts the Vite development server on `127.0.0.1:4173` and verifies core IAM Atlas flows in WebKit.

```sh
pnpm test:browser:report
```

Opens the last Playwright HTML report when a local browser UI run produced one.

### Build

```sh
pnpm build
```

Runs the TypeScript build first, then creates the production frontend with Vite.
The generated files are written to `frontend/dist/`.

### Production Preview

```sh
pnpm preview
```

Serves the production build from `frontend/dist/`.
Create a production build before using the preview if `frontend/dist/` does not exist yet.
Stop the preview server with `Ctrl+C`.

### Full Check

```sh
pnpm check
```

Runs the main verification sequence for the frontend: formatting, linting, tests, and production build.
TypeScript validation is part of the production build because `pnpm build` runs the TypeScript build before Vite.

### Format

```sh
pnpm format
```

Formats frontend source and configuration files with Prettier.
This command writes formatting changes to matching files.
Markdown files are intentionally excluded because repository Markdown follows its own line-wrapping rules.

```sh
pnpm format:check
```

Checks whether the same frontend files are already formatted.
This command is used by `pnpm check` and does not write changes.

## Contributing

For now, IAM Atlas does not support external contributions unless explicit permission is granted by the project owner.

## License

For now, IAM Atlas is maintained under a proprietary, all-rights-reserved model.

The source code is currently not licensed for public use, modification, redistribution, or commercial reuse unless
explicit permission is granted by the project owner.
Access to a running instance of IAM Atlas may be made available under separate usage terms.
