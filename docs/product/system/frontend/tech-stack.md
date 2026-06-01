# Frontend Tech Stack

> [!NOTE]
> This reference owns stable frontend technology choices and their sources of truth.
> Keep exact dependency versions in package and configuration files, not in prose.

The frontend stack is intentionally small.
Add technologies only when they clarify implementation, reduce meaningful risk, or improve maintainability enough to
justify another dependency.

## Stack Reference

| Category           | Choice          | Role in IAM Atlas                                                        | Source of truth                                      |
|--------------------|-----------------|-------------------------------------------------------------------------|------------------------------------------------------|
| Runtime            | Node.js         | Runs frontend tooling, development, tests, and builds.                  | [`.node-version`](../../../../frontend/.node-version) |
| Package manager    | pnpm            | Installs dependencies and runs frontend scripts.                        | [`package.json`](../../../../frontend/package.json)  |
| Build tool         | Vite            | Provides development server behavior and production builds.             | [`vite.config.ts`](../../../../frontend/vite.config.ts) |
| Static analysis    | ESLint          | Checks TypeScript and React source correctness.                         | [`eslint.config.js`](../../../../frontend/eslint.config.js) |
| Formatting         | Prettier        | Formats source and orders Tailwind classes.                             | [`package.json`](../../../../frontend/package.json)  |
| Language           | TypeScript      | Types taxonomy data, feature workflows, and components.                 | [`tsconfig.app.json`](../../../../frontend/tsconfig.app.json) |
| UI library         | React           | Implements route surfaces, components, and workspace state.             | [`src/`](../../../../frontend/src)                   |
| Routing            | React Router    | Provides route matching and shell navigation.                           | [`src/app/App.tsx`](../../../../frontend/src/app/App.tsx) |
| Styling            | Tailwind CSS    | Applies layout, utilities, and design-token mappings.                   | [`src/index.css`](../../../../frontend/src/index.css) |
| UI primitives      | shadcn/ui       | Provides local component patterns and CLI-added source files.           | [`components.json`](../../../../frontend/components.json) |
| Icons              | Lucide React    | Provides the icon family for navigation and controls.                   | [`package.json`](../../../../frontend/package.json)  |
| Graph rendering    | React Flow      | Renders taxonomy graph nodes, custom edges, pan, zoom, and fit view.    | [`package.json`](../../../../frontend/package.json)  |
| Graph layout       | Local TypeScript | Computes mirrored outline positions over D3 hierarchy traversal.       | [Layout decision](architecture/layout-algorithm-decision.md) |
| Persistence        | IndexedDB       | Stores the local active taxonomy snapshot.                              | [Frontend architecture](architecture/frontend-architecture.md) |
| Unit tests         | Vitest          | Runs fast TypeScript and React tests.                                   | [`vite.config.ts`](../../../../frontend/vite.config.ts) |
| Component tests    | Testing Library | Verifies user-visible React behavior.                                   | [`package.json`](../../../../frontend/package.json)  |
| Browser tests      | Playwright      | Verifies rendered flows across supported browser projects.              | [`playwright.config.ts`](../../../../frontend/playwright.config.ts) |

## Version Ownership

Do not copy dependency versions into documentation.
The Node.js version belongs to [`frontend/.node-version`](../../../../frontend/.node-version).
Dependency and script declarations belong to [`frontend/package.json`](../../../../frontend/package.json).

Documentation may summarize version-sensitive expectations, such as using the pinned Node runtime through `fnm`, but it
should link to source files when exact values matter.

## Adding or Removing Tools

Tooling changes should be justified by a repository need.
Before adding a dependency, check whether the current stack already solves the problem through React, TypeScript, Vite,
Vitest, Playwright, Tailwind CSS, shadcn/ui, React Flow, D3, or browser APIs.

When a tool changes, update the source configuration first.
Then update this reference, [Local Development](../../../process/local-development.md), and any affected workflow or
testing documentation.
