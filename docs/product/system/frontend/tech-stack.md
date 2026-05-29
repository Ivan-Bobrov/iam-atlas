# Frontend Tech Stack

> [!NOTE]
> This document defines the technology choices that belong to the IAM Atlas React frontend.

The frontend stack is intentionally small.
Frontend technologies should be added only when they clarify implementation, reduce meaningful risk, or improve the
developer experience enough to justify the additional dependency.

## Frontend Stack

| Category           | Choice          | Role in IAM Atlas                                         | Reference                          |
|--------------------|-----------------|-----------------------------------------------------------|------------------------------------|
| Runtime            | Node.js         | Runs frontend tooling and build commands.                 | [Node.js][node-js]                 |
| Package management | pnpm            | Installs and runs workspace dependencies.                 | [package.json][pnpm]               |
| Build tool         | Vite            | Provides the dev server and production build.             | [Vite][vite]                       |
| Static analysis    | ESLint          | Checks frontend source correctness.                       | [ESLint][eslint]                   |
| Formatting         | Prettier        | Formats source and orders Tailwind classes.               | [Prettier][prettier]               |
| Language           | TypeScript      | Types taxonomy data and frontend workflows.               | [TypeScript][typescript]           |
| UI library         | React           | Implements taxonomy views and workflows.                  | [React][react]                     |
| Client routing     | React Router    | Provides route matching and app-shell navigation.          | [React Router][react-router]       |
| Styling            | Tailwind CSS    | Implements layout and design tokens.                      | [Tailwind CSS][tailwind]           |
| UI composition     | shadcn/ui + CLI | Guides composition and adds local component source files. | [shadcn/ui][shadcn]                |
| Icons              | Lucide React    | Provides a consistent icon family.                        | [Lucide][lucide]                   |
| Graph UI           | React Flow      | Renders node-based taxonomy maps and relationship graphs. | [React Flow][react-flow]           |
| Graph layout       | D3 hierarchy    | Computes deterministic taxonomy tree positions.           | [D3 hierarchy][d3-hierarchy]       |
| Persistence        | IndexedDB       | Stores local-first taxonomy data.                         | [IndexedDB][indexeddb]             |
| Test runner        | Vitest          | Supports unit and integration testing.                    | [Vitest][vitest]                   |
| UI testing         | Testing Library | Verifies user-visible React behavior.                     | [Testing Library][testing-library] |
| Browser UI testing | Playwright      | Verifies rendered frontend flows in Chromium, Firefox, and WebKit. | [Playwright][playwright]           |

[node-js]: https://nodejs.org/en

[pnpm]: https://pnpm.io

[eslint]: https://eslint.org

[prettier]: https://prettier.io

[typescript]: https://www.typescriptlang.org

[react]: https://react.dev

[react-router]: https://reactrouter.com

[react-flow]: https://reactflow.dev

[d3-hierarchy]: https://d3js.org/d3-hierarchy

[vite]: https://vite.dev

[tailwind]: https://tailwindcss.com

[shadcn]: https://ui.shadcn.com

[lucide]: https://lucide.dev

[indexeddb]: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API

[vitest]: https://vitest.dev

[testing-library]: https://testing-library.com/docs/react-testing-library/intro/

[playwright]: https://playwright.dev
