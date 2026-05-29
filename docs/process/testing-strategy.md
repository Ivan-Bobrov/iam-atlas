# Testing Strategy

> [!NOTE]
> This document describes how IAM Atlas changes are verified through layered testing.

IAM Atlas employs three complementary test layers, each building on the previous:

1. **Unit tests** verify isolated logic (helpers, hooks, state calculations) without rendering.
2. **Integration tests** confirm that individual rules still produce coherent feature behavior through React component
   interactions.
3. **Browser UI tests** validate the rendered interface in a real browser context.

Choose the smallest set of checks that gives confidence in the behavior, composition, and UI affected by your change.
Not every change requires all three layers.

## Test Locations and Naming

Frontend unit and integration tests live under `frontend/src/` next to the source files they verify.
Shared Vitest setup, DOM shims, mocks, query helpers, and assertion helpers live under
`frontend/test-support/vitest/`.
Feature-owned fixtures, builders, and test-only assertions live under the owning feature's `test-support/` directory.
Browser UI tests live under `frontend/tests/browser-ui/` because they exercise the running application rather than a
source-local module.

Use `*.test.ts` for tests of TypeScript logic that do not render React components.
Use `*.test.tsx` for tests that render React components or hooks through React and Testing Library.
Use `*.spec.ts` for Playwright browser UI tests.

Name each test file after the source module, component, hook, or behavior it verifies.
For example, a component test should use a name such as `HomePage.test.tsx`, while a pure behavior test should use a
name such as `homeMotionPreferences.test.ts`.

Tests import shared Vitest support through the `@test/` alias.
Production source must not import shared or feature-local test-support modules.

## Coverage Policy

Frontend coverage is configured in [frontend/vite.config.ts](../../frontend/vite.config.ts).
Coverage reports include production TypeScript and TSX source under `frontend/src/`.

The coverage report intentionally excludes:

- test files matching `src/**/*.test.{ts,tsx}`;
- shared test setup and helpers under `test-support/**`;
- feature-owned fixture and scenario support under `src/**/test-support/**`;
- the React entry point at [src/main.tsx](../../frontend/src/main.tsx);
- generated shadcn/ui component source under `src/components/ui/**`.

Test-support fixtures and helpers support verification, but they do not represent production behavior.
Excluding them keeps coverage focused on application logic, component behavior, and feature implementation.

## Unit Tests

Unit tests verify isolated logic with minimal scope.
They protect local correctness by keeping behavioral rules explicit and making regressions easy to trace.

## Integration Tests

Integration tests verify how application pieces interact through React, Vitest, Testing Library, and jsdom.
They confirm user-visible outcomes, component composition, and cross-unit interactions.

Integration tests protect feature-level behavior.

## Browser UI Tests

Browser UI tests verify the application in a real browser, catching visual layout, responsiveness, scrolling,
interaction states, and rendering issues that jsdom cannot represent.

IAM Atlas uses Playwright with Chromium, Firefox, and WebKit as automated browser UI verification targets.
Run this layer from the frontend workspace with `pnpm test:browser`.
Install the required browser binaries with `pnpm test:browser:install` when a local environment does not already have
them.
Repository scripts are the repeatable verification path used by IAM Atlas and CI.
A globally installed Playwright CLI is acceptable for ad hoc local inspection, but it is not required by the repository.

Browser UI tests are a process-level verification layer that can be automated in CI and repeated locally by humans and
AI agents.
Use this layer when a change needs real browser confidence.
Browser UI tests protect the user-facing experience, especially for layout-heavy changes, visual refinements, and
browser-dependent interactions.

Manual rendered checks are still useful for exploratory review, screenshots, and debugging, but they should not replace
the Playwright flow when a regression-prone browser interaction can be automated.
When Codex agents need a quick local visual check, they should use the built-in Codex Browser tool when it is available.
That check is inspection support, not the repository's repeatable browser verification layer.

## Quality Scenario Mapping

Feature quality scenarios define the behavior, environment, system response, and response measure that tests should make
observable.
They do not require a one-to-one test file for every scenario.

Map each scenario to the smallest test layer that can verify the relevant risk.
Reliability scenarios usually map to unit or integration tests for domain rules, state transitions,
persistence behavior, and failure handling.
Interaction scenarios usually map to integration tests when jsdom can represent the behavior, and to browser UI tests
when layout, scrolling, focus behavior, responsiveness, or real browser rendering is part of the risk.
Performance scenarios should guide targeted checks for the operation described by the scenario rather than broad timing
assertions across unrelated behavior.
