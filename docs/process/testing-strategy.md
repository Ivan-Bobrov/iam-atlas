# Testing Strategy

> [!NOTE]
> This reference owns IAM Atlas test-layer guidance, coverage policy, and quality-scenario mapping.
> Update it when verification layers, test locations, coverage rules, or check-selection guidance changes.

IAM Atlas uses layered frontend verification.
Not every change needs every layer.

## Test Layers

| Layer | Purpose | Typical scope |
|-------|---------|---------------|
| Unit tests | Verify isolated logic without rendering. | Helpers, reducers, validation, search, hierarchy derivation. |
| Integration tests | Verify React behavior through composed pieces. | Components, hooks, workflows, sidebars, route surfaces. |
| Browser UI tests | Verify rendered flows in real browsers. | Layout, scrolling, route behavior, responsive rendering, browser APIs. |

Unit tests protect local correctness and make domain rules explicit.
Integration tests protect feature-level behavior that jsdom can represent.
Browser UI tests protect user-facing rendering and interactions that need real browser confidence.

## Locations and Naming

Frontend unit and integration tests live under `frontend/src/` next to the source files they verify.
Shared Vitest setup, DOM shims, mocks, query helpers, and assertion helpers live under
`frontend/test-support/vitest/`.
Feature-owned fixtures and scenario support live under the owning feature's `test-support/` directory.
Browser UI tests live under `frontend/tests/browser-ui/`.

Use `*.test.ts` for TypeScript logic tests.
Use `*.test.tsx` for React component or hook tests.
Use `*.spec.ts` for Playwright browser UI tests.

Tests may import shared Vitest support through the `@test/` alias.
Production source must not import shared or feature-local test-support modules.

## Coverage Policy

Frontend coverage is configured in [frontend/vite.config.ts](../../frontend/vite.config.ts).
Coverage reports focus on production TypeScript and TSX source under `frontend/src/`.

Coverage intentionally excludes:

- test files;
- shared test setup and helpers;
- feature-owned test-support code;
- the React entry point;
- generated shadcn/ui component source.

Test-support fixtures and helpers support verification.
They do not represent production behavior and should not inflate coverage expectations.

## Behavior Over Static Content

Tests should check what the application does, not repeat text or data that the source already states.
Do not assert headings, paragraphs, feature names, or other static copy, because such a test changes with every edit
and finds no defect.
Checking the main heading of a page is fine as evidence that the page rendered.
Do assert messages and data that appear as the result of a user action.
Find elements by role and accessible name.

Behavior tests should prefer feature-owned scenario fixtures when the behavior does not depend on the exact bundled
canonical taxonomy release.
Do not assert exact canonical nodes, labels, sources, descriptions, or counts.
The application validates the bundled taxonomy with the runtime validator when it loads, and the validator has its own
tests for complete records, unique identifiers and labels, existing parents, and valid URLs.
The canonical data test covers only the editorial rules that the validator does not check.

## Quality Scenario Mapping

Feature quality scenarios describe a risk that should be observable through tests or targeted review.
They do not require a one-to-one test file.

Map each scenario to the smallest layer that can verify the risk:

- Reliability scenarios usually map to unit or integration tests for rules, state transitions, persistence, and
  failure handling.
- Interaction scenarios usually map to integration tests when jsdom can represent the behavior.
- Browser UI scenarios are appropriate when layout, scrolling, focus behavior, responsiveness, or real browser
  rendering is part of the risk.
- Performance scenarios should guide targeted checks for the described operation rather than broad timing assertions.

Use stable feature identifiers when they help reviewers connect a test to a documented rule.
For example, a test name, helper name, or nearby assertion comment may reference a requirement identifier such as
`TAX-FEAT-02-REQ-13` or a quality scenario identifier such as `TAX-FEAT-05-QS-REL-02`.

## Running Checks

Use [Local Development](local-development.md) for exact commands.
For implementation or frontend tooling changes, run the main frontend check.
For rendered UI risk, run the browser UI suite.

Manual rendered checks are useful for exploratory review, screenshots, and debugging.
They should not replace Playwright when an important browser interaction can be automated.
