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

Codex performs this layer automatically after executing unit and integration tests.
Browser UI tests protect the user-facing experience, especially for layout-heavy changes, visual refinements, and
browser-dependent interactions.
