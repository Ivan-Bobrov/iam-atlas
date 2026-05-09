---
name: ai-supported-ddd
description: Use this skill when the user asks to implement, change, fix, refactor, or review IAM Atlas functionality in a way that may affect code, tests, documentation, architecture, data structures, interfaces, or development decisions. This includes feature work, bug fixes, behavior-changing refactors, test updates, documentation updates tied to implementation, and consistency checks across docs, tests, and code. Do not use the full workflow for purely local mechanical edits, formatting-only changes, typo fixes, or narrow cleanups unless they affect documented behavior or test expectations.
---

# AI-Supported Documentation-Driven Development

Use this workflow when a task changes or may change IAM Atlas behavior, structure, tests,
documentation, or implementation.

The default direction for behavior-changing work is:

```text
docs -> tests -> code
```

For small local changes, use only the necessary subset of the workflow.
A change is complete only when the relevant documentation, tests, and code remain aligned.

> [!IMPORTANT]
> This skill defines the overall change workflow.
> When a step matches a more specific repository skill, use that skill for the step while
> preserving this workflow’s order and consistency checks.
> For example, documentation, testing, implementation, UI, or research-grounding skills may
> provide more detailed guidance for individual parts of the change.

## 1. Identify the Change Scope

Determine what the task affects:

- user-visible behavior
- internal behavior
- architecture or component responsibilities
- data structures or interfaces
- tests
- documentation
- implementation only

Do not assume repository paths are stable.
Discover the current structure before relying on specific files.

## 2. Find the Relevant Project Knowledge

Locate and read the documentation that defines the affected behavior, structure, constraint,
or decision.

Also find the related tests and implementation files.

If no relevant documentation exists, decide whether the change is small enough to proceed
without adding it.
For behavior-changing work, create or update the relevant documentation before changing test
or code.

## 3. Update Documentation When Needed

Update documentation if the task changes or clarifies intended behavior, feature scope,
constraints, architecture, component responsibilities, data structures, interfaces,
quality-relevant behavior, or development decisions.

Keep documentation focused on intent, behavior, responsibilities, constraints, and decisions.

Do not duplicate code in prose.
Do not describe implementation line by line.

## 4. Update Tests When Needed

Find the tests that verify the affected behavior.

Update existing tests or add new tests when:

- documented behavior changes
- a bug fix needs regression coverage
- an important edge case is not covered
- existing tests no longer match the intended behavior

Tests should clearly express the documented behavior they verify.

If no test change is needed, verify that the existing tests are still appropriate for the
change.

## 5. Modify the Code

Find the smallest relevant implementation area.

Change only what is needed to satisfy the documented behavior and tests.

Prefer simple, readable, maintainable code over broad abstractions.

Do not introduce new libraries, frameworks, or architectural patterns unless the task
explicitly requires it or the decision has been discussed.

## 6. Validate the Change

Run the relevant repository checks, such as tests, type checks, linting, formatting, or
build commands.

Use project documentation, package scripts, or existing repository conventions to identify
the correct commands.

If a check cannot be run, state why and explain what was verified instead.

## 7. Review Consistency

Before finishing, verify that:

- documentation describes the intended behavior
- tests verify the documented behavior
- code implements the documented behavior
- architecture documentation is updated if structure changed
- no unrelated files were changed unnecessarily

If documentation, tests, and code disagree, resolve the inconsistency before treating the
task as complete.
