# Contributor Workflow

> [!NOTE]
> This document is an internal workflow guide for IAM Atlas maintainers.
> It does not open IAM Atlas to external contributions.

IAM Atlas uses AI-supported Documentation-Driven Development to keep project knowledge, tests, and implementation in
sync.
Most development work should be carried out by AI agents that apply suitable repository skills, prompts, and project
documentation for the task.
Humans should define the intent, review the generated changes, and request corrections when needed.
Small manual fixes are acceptable when they are low-risk and do not need a larger workflow.

## Start Each Change

Begin with [README.md](../../README.md), [docs/README.md](../README.md), and [AGENTS.md](../../AGENTS.md).
Then read the process, product, feature, architecture, source, and test files for the affected area.

Identify the kind of work before changing files:

- Keep documentation-only changes documentation-only when they do not alter product behavior, tooling behavior, or
  verification expectations.
- Use AI-supported Documentation-Driven Development for behavior-changing implementation work.
- Make test changes verify documented behavior or explicit tooling expectations.
- Keep refactors behavior-preserving and aligned with existing tests and documentation.
- Explain tooling changes in process documentation when they affect setup, commands,
  verification, or generated artifacts.

## AI-Supported Documentation-Driven Development

Use the order `docs -> tests -> code` for behavior-changing work.
Documentation states the intended behavior or decision.
Tests make the expectation executable where tests are relevant.
Code implements the documented and tested behavior.

AI agents must select suitable skills and prompts from the current repository context.
This document intentionally does not maintain a fixed skill list because available skills can change.
Humans should review the result rather than manually duplicating the agent workflow.

## Change Workflow

1. Confirm the current repository state with `git status --short`.
2. Read the relevant documentation before changing behavior, tests, architecture, or tooling.
3. Ask an AI agent to make the scoped change with suitable skills, prompts, and project context.
4. Review the generated diff for correctness, readability, unrelated edits, and stale documentation.
5. Run the relevant verification checks, or explain why a check was not run.
6. Request corrections from the agent until documentation, tests, and implementation agree.

Run `pnpm check` from `frontend/` when implementation or frontend tooling changes need the main frontend verification
sequence.
Use narrower checks when the change is small and the affected risk is clear.

For Markdown-only changes, review links and repository Markdown formatting.
Run `git diff --check` to catch whitespace issues.

## Reporting Completed Work

When reporting a completed change, include:

- every changed file;
- the audit finding, task, or maintainer need each changed area addresses;
- the checks run and their outcome;
- any relevant checks intentionally not run.

Keep the report focused on changed behavior, changed documentation, and remaining risk.
