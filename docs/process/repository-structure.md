# Repository Structure

> [!NOTE]
> This document explains where repository artifacts belong and why.
> It focuses on directories and only names entrypoint files where useful.

IAM Atlas is maintained as a research-oriented software artifact rather than a short-term prototype.
The repository structure separates documentation, configuration, and implementation so product knowledge and source code
can evolve without crowding each other.

```text
iam-atlas/
├── .agents/
├── .codex/
├── .github/
├── docs/
├── frontend/
├── .gitignore
├── AGENTS.md
├── README.md
└── skills-lock.json
```

- `.agents/`
    - Contains repository-owned AI-agent skills and supporting instructions.
- `.codex/`
    - Contains tracked Codex app environment metadata.
- `.github/`
    - Contains repository-owned GitHub automation.
    - Currently contains workflow configuration for repository checks.
- `docs/`
    - Contains product, system, process, architecture, feature, and design documentation.
- `frontend/`
    - Contains the React frontend application.
- [AGENTS.md](../../AGENTS.md)
    - Provides repository context and formatting rules for AI agents.
- [README.md](../../README.md)
    - Serves as the project entry point for humans and agents.
- [skills-lock.json](../../skills-lock.json)
    - Records externally installed AI-agent skills used by the repository.

Ignored local files, dependency directories, and build outputs are intentionally omitted from this overview.

## Codex Environment Layout

The Codex environment tree contains metadata for the Codex app environment.

```text
.codex/
└── environments/
```

- `.codex/environments/`
    - Contains tracked Codex app environment files.
    - Currently contains [environment.toml](../../.codex/environments/environment.toml), which defines a run action for
      the frontend dev server.

Codex environment files are not product runtime configuration.
Treat product runtime requirements as coming from the frontend package and project documentation.

## GitHub Automation Layout

The GitHub automation tree contains repository-owned configuration for GitHub-hosted automation.

```text
.github/
└── workflows/
```

- `.github/workflows/`
    - Contains GitHub Actions workflow files.
    - Currently contains the frontend CI workflow that verifies frontend formatting, linting, Vitest tests, production
      builds, and Playwright browser UI tests across Chromium, Firefox, and WebKit.

## Documentation Layout

The documentation tree is organized by reader question.
It does not mirror every implementation folder.
This keeps documentation stable when the system grows beyond the current frontend-only application.
Folder-level `README.md` files are optional guidance documents.
Add or keep one only when it provides local conventions, conceptual framing, non-obvious reading order, traceability
rules, or authoring guidance.
Do not create a folder README only to list files that are already discoverable from the project tree.
Use links when they identify a source of truth, dependency, ownership boundary, or required reading order.
Use code-formatted paths when a path reference only helps readers locate a file or folder.
Avoid broad related-document link lists that make maintenance harder without clarifying the current document.

```text
docs/
├── README.md
├── process/
│   └── ai/
│       └── prompts/
└── product/
    ├── personas/
    └── system/
        ├── features/
        │   ├── home/
        │   └── taxonomy/
        └── frontend/
            ├── architecture/
            └── ui-ux-design/
```

- [docs/README.md](../README.md)
    - Provides a reading path through the documentation.
    - Helps humans and AI agents identify which documents to read before changing the system.
- `docs/process/`
    - Explains how developers and AI agents should work in the repository.
    - Covers repository structure, development tooling, and other process-oriented guidance.
- `docs/process/ai/`
    - Contains AI-assistance material that is useful across documentation, design, and implementation work.
- `docs/process/ai/prompts/`
    - Contains reusable prompts that are not packaged as repository-owned skills.
- `docs/product/`
    - Contains knowledge about IAM Atlas as a product and research artifact.
    - Stays broad because system behavior and user goals both serve the product and research purpose.
- `docs/product/personas/`
    - Contains user and stakeholder archetypes.
    - Describes who IAM Atlas is for and what different users need from the system.
- `docs/product/system/`
    - Contains technical system-level behavior, constraints, quality goals, architecture, and technology decisions.
- `docs/product/system/features/`
    - Contains observable system behavior and feature requirements.
    - Belongs under `system` because feature documents are more concrete than general product vision.
- `docs/product/system/features/home/`
    - Contains Home route feature specifications.
- `docs/product/system/features/taxonomy/`
    - Contains taxonomy feature specifications and the taxonomy node schema.
- `docs/product/system/frontend/`
    - Contains React-specific architecture, technology, and UI/UX design documentation.
    - Explains how the frontend implements shared system behavior.
- `docs/product/system/frontend/architecture/`
    - Contains frontend architecture documentation.
- `docs/product/system/frontend/ui-ux-design/`
    - Contains frontend UI/UX design foundations.

## Frontend Layout

The frontend uses a feature-oriented source layout.
This keeps React implementation boundaries aligned with system behavior without forcing the documentation tree to mirror
every source-code folder.

```text
frontend/
├── .node-version
├── .playwright/
├── public/
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── src/
│   ├── app/
│   ├── assets/
│   ├── components/
│   │   └── ui/
│   ├── features/
│   ├── lib/
│   ├── index.css
│   └── main.tsx
├── tests/
│   └── browser-ui/
├── playwright.config.ts
└── index.html
```

- [frontend/package.json](../../frontend/package.json)
    - Declares frontend scripts, dependencies, pinned pnpm version, and supported Node.js and pnpm ranges.
- [frontend/.node-version](../../frontend/.node-version)
    - Declares the Node.js major version used by local tooling and GitHub Actions.
- `frontend/.playwright/`
    - Contains local Playwright CLI configuration for ad hoc browser inspection.
    - Does not configure automated browser UI tests.
- [frontend/pnpm-lock.yaml](../../frontend/pnpm-lock.yaml)
    - Locks frontend dependency resolution.
- [frontend/pnpm-workspace.yaml](../../frontend/pnpm-workspace.yaml)
    - Records frontend workspace package-manager policy, including the approved dependency build-script allowlist.
    - Records the local pnpm store path.
- [frontend/index.html](../../frontend/index.html)
    - Contains the Vite HTML entry point.
    - Mounts the React application through [frontend/src/main.tsx](../../frontend/src/main.tsx).
- `frontend/public/`
    - Contains static frontend assets that should be served as-is by Vite.
    - Excludes assets that must be imported, transformed, or bundled through source code.
- `frontend/src/`
    - Contains the React application source code.
- `frontend/src/app/`
    - Contains application-level composition.
    - Owns the root application component, routes, providers, and app-wide layout decisions.
    - Coordinates feature modules without owning feature-specific business logic.
- `frontend/src/assets/`
    - Contains source-managed frontend assets that are imported by React or CSS code.
- `frontend/src/components/`
    - Contains shared React components that are not owned by a single feature module.
    - Acts as the parent area for reusable component categories.
    - May later contain composed application-level components outside `ui/`.
- `frontend/src/components/ui/`
    - Contains low-level reusable UI primitives and design-system components.
- `frontend/src/features/`
    - Contains frontend implementation for system features.
    - Groups code by user-visible capability rather than by technical file type.
    - May contain feature-owned `test-support/` directories for fixtures, builders, and test-only assertions.
- `frontend/src/lib/`
    - Contains small technical helpers.
    - Stays generic and free from feature-specific behavior.
- [frontend/src/index.css](../../frontend/src/index.css)
    - Contains global frontend styles and Tailwind CSS setup.
- [frontend/src/main.tsx](../../frontend/src/main.tsx)
    - Contains the React application entry point.
- `frontend/test-support/vitest/`
    - Contains shared Vitest setup, DOM shims, mocks, query helpers, and assertion helpers.
    - Stays outside `frontend/src/` because it is reusable test infrastructure, not production application source.
- `frontend/tests/browser-ui/`
    - Contains Playwright browser UI tests that run against the Vite-served frontend.
    - These tests verify real rendered flows separately from Vitest and jsdom.
- `frontend/playwright.config.ts`
    - Configures the Chromium, Firefox, and WebKit browser UI verification layer.
    - Configures the Vite development server used by automated Playwright tests.
