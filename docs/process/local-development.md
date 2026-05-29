# Local Development

> [!NOTE]
> This guide owns local setup, frontend commands, and browser-test installation.
> Update it when setup steps, package scripts, or repeatable local verification commands change.

The frontend package owns the exact runtime and package-manager requirements.
Use [frontend/package.json](../../frontend/package.json) and [frontend/.node-version](../../frontend/.node-version) as
the source of truth for versions.

## Recommended macOS Setup

IAM Atlas uses the Node.js and pnpm versions declared by the frontend workspace.
The recommended local setup uses `fnm` for Node.js version management and Corepack for the project-pinned pnpm version.

Install and initialize `fnm`.

```sh
brew install fnm
echo 'eval "$(fnm env --use-on-cd)"' >> ~/.zshrc
exec zsh
```

Install and activate the frontend Node.js version.

```sh
cd frontend
fnm install
fnm use
node -v
```

Enable Corepack for the active Node.js installation, then install the pinned package manager.

```sh
npm install --global corepack@latest
corepack enable pnpm
corepack install
pnpm -v
```

Install frontend dependencies.

```sh
pnpm install
```

If `fnm` later switches to a different Node.js installation, Corepack may need to be enabled again for that
installation.

## Frontend Commands

Run these commands from `frontend/`.

| Command | Use when |
|---------|----------|
| `pnpm dev` | Start the Vite development server for local work. |
| `pnpm typecheck` | Run TypeScript validation without creating a production bundle. |
| `pnpm lint` | Run ESLint over the frontend workspace. |
| `pnpm test` | Run the Vitest unit and integration suite once. |
| `pnpm test:coverage` | Run the Vitest suite with production-source coverage reporting. |
| `pnpm test:browser:install` | Install Playwright-managed browsers for local browser UI verification. |
| `pnpm test:browser` | Run the Playwright browser UI suite in Chromium, Firefox, and WebKit. |
| `pnpm test:browser:report` | Open the latest Playwright HTML report after a browser UI run. |
| `pnpm build` | Run TypeScript build mode and create the production frontend bundle. |
| `pnpm preview` | Serve an existing production build from `frontend/dist/`. |
| `pnpm check` | Run the main frontend verification sequence. |
| `pnpm format` | Format frontend source and configuration files with Prettier. |
| `pnpm format:check` | Check frontend formatting without writing files. |

`pnpm check` runs formatting checks, linting, Vitest tests, and the production build.
It does not run Playwright browser UI tests.
Run `pnpm test:browser` separately when real browser confidence is needed.

Markdown files are intentionally outside the frontend Prettier command because repository Markdown follows the
formatting rules in [AGENTS.md](../../AGENTS.md) and the [Documentation Style Guide](documentation-style-guide.md).

## Browser UI Verification

Use Playwright browser UI tests for layout-heavy changes, route behavior, browser-dependent interactions, and rendered
flow regressions.

Install browser binaries when the local environment does not already have them.

```sh
pnpm test:browser:install
```

Run the automated browser UI suite.

```sh
pnpm test:browser
```

The suite starts the Vite development server through [playwright.config.ts](../../frontend/playwright.config.ts).
It verifies rendered flows separately from Vitest and jsdom.

The optional [frontend/.playwright/cli.config.json](../../frontend/.playwright/cli.config.json) file supports ad hoc
local inspection with `playwright-cli`.
It is not the repository's repeatable browser verification path.
