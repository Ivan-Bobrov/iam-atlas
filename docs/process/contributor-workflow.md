# Contributor Workflow

> [!NOTE]
> This guide owns the scoped-change workflow for internal maintainers and AI agents.
> Update it when repository change expectations, reporting expectations, or docs-first workflow rules change.

Scoped IAM Atlas changes start by identifying the owning documentation, affected source, and appropriate verification.
This workflow applies to documentation, tests, implementation, architecture, tooling, and repository structure.

## Start a Change

1. Check the current repository state with `git status --short`.
2. Use [Branching Model](branching-model.md) to choose the branch name and pull-request target.
3. Read the [documentation map](../README.md) and choose the document that owns the affected behavior or decision.
4. Read the source and tests for the affected area before editing.
5. Keep the change scoped to the smallest coherent set of documents, tests, and source files.

Documentation-only changes should stay documentation-only when they do not alter product behavior, tooling behavior, or
verification expectations.

## Use Docs-First Development

For behavior-changing work, use the order `docs -> tests -> code`.

Documentation states the intended behavior or decision.
Tests make the expectation executable when tests are relevant.
Code implements the documented and tested behavior.

For documentation rewrites, use the smallest useful subset of that workflow.
Update tests or implementation only when the documented behavior changes or when the existing executable sources no
longer match the intended documentation.

## Make the Change

1. Update the owning documentation when the change affects requirements, architecture, setup, verification, data shape,
   or workflow.
2. Update or add tests when behavior changes, a regression needs coverage, or documented quality scenarios need an
   executable check.
3. Update implementation after the intended behavior and verification path are clear.
4. Review the diff for unrelated edits, stale links, duplicated facts, and source-of-truth drift.

Use [Local Development](local-development.md) for setup, commands, and browser-test installation.
Use [Testing Strategy](testing-strategy.md) to choose the smallest test layer that gives confidence.

## Validate the Change

Choose checks by risk and scope.
For implementation or frontend tooling changes, run `pnpm check` from `frontend/`.
Run `pnpm test:browser` when browser rendering, layout, scrolling, route behavior, or real browser interaction is part
of the risk.

For Markdown-only changes, review links and repository Markdown formatting.
Run `git diff --check` to catch whitespace issues.

If a relevant check cannot be run, record what was skipped and why.

## Report Completed Work

When reporting a completed change, include:

- the changed files or changed documentation areas;
- the user request, audit finding, or maintainer need addressed;
- the checks run and their outcome;
- any relevant checks intentionally not run;
- remaining risk, if any.

Keep the report focused on changed behavior, changed documentation, and verification.
