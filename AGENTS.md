# AGENTS.md

> [!INFO]
> This file defines how AI agents should operate in the IAM Atlas repository.
> It is not intended to duplicate the project documentation.

IAM Atlas is a research-oriented web application for managing and exploring a structured taxonomy of the Identity and
Access Management (IAM) domain. It is part of a longer-term research program.
Treat IAM Atlas as a maintainable and extensible research software artifact, not as a throwaway prototype.
Every change should therefore support clarity, consistency, and long-term evolvability.

For general project information, onboarding, repository orientation, and usage instructions, refer to
[`README.md`](README.md) before making assumptions about how the project is organized or how it should be run.

## Project Structure

Before starting any task, inspect the current repository structure.

Do not assume that directories, file names, or documentation paths are unchanged.
The structure may evolve over time, especially inside `docs/`.

At the beginning of each task, inspect at least:

- the repository root
- the `docs` directory
- the relevant source directories
- the relevant test directories

Use commands such as `tree`, `ls`, `find`, or equivalent tools to discover the current structure.

Treat the `docs` directory as the main source of truth for intended behavior, architecture, constraints, and technical
direction.

Do not hardcode assumptions about specific documentation files when the relevant information can be discovered directly
from the repository.

## Default Workflow

Documentation is part of the implementation workflow.
It is not supplementary material added after coding.
In IAM Atlas, documentation helps define the intended behavior and structure before code is written or changed.
So, use AI-supported Documentation-Driven Development (AI-supported DDD) as the default way of working.

Not every task requires the full workflow.
Explanations, reviews, and narrow cleanups may only require inspection, analysis, and small edits.
Feature work, bug fixes, and other behavior-changing tasks require a documentation-first workflow.
When a task does not require the full workflow, use the smallest complete subset that still keeps documentation, tests,
and implementation consistent.
For behavior-changing work, the default direction is:

`docs -> tests -> src`

### 1. Inspect the Affected Area

Start by identifying:

- which part of the system is affected
- which documentation defines it
- which tests verify it
- which source files implement it

Do not begin implementation before understanding the current documentation and code context.

### 2. Read the Relevant Documentation First

Before changing anything, read the documentation that defines the affected behavior, structure, workflow, or constraint.

Use the documentation as the starting point of the change.
Do not treat it as something to repair afterwards.

### 3. Create or Update the Feature Documentation

For feature work and similar behavior changes, begin with the relevant feature documentation.

In IAM Atlas, feature documentation defines the intended system behavior.
Depending on the feature, it should capture the parts needed by the project, such as:

- feature purpose and context
- scope
- constraints
- quality alignment with quality scenarios where relevant

Feature documentation should state what the system must do, under which conditions it must do it, and which boundaries
must be preserved.

Do not fill feature files with implementation detail that belongs in architecture documentation or code.

### 4. Update the Architecture Documentation When Needed

If the task affects structure, responsibilities, runtime behavior, interfaces, data shape, or extension points, update
the relevant architecture documentation.

Architecture documentation should make clear:

- which components are involved
- what each component is responsible for
- how components interact
- what structural impact the change has

Use diagrams where they genuinely improve understanding, but make sure the important meaning is also captured in text
when needed for implementation and review.

### 5. Create or Update Source Code Documentation Before Implementation

Before implementing a behavior change, create or update the relevant source code documentation for the affected modules,
classes, functions, or methods.

This documentation must describe the intended behavior of the code that is about to be created or changed.

Prefer a top-down approach when preparing source code documentation: start from higher-level orchestration points and
then document the lower-level elements that realize the behavior.

### 6. Create or Update Tests From the Documentation

Tests must be derived from the documentation.

Create or update the relevant tests so that they verify the documented scope, constraints, quality-relevant behavior,
and important edge cases.

Tests should make mismatches between implementation and documentation visible.

### 7. Implement Using the Documentation as Context

Implement only after the documentation and tests define a clear target.

Use the relevant documentation, tests, and local code context as context instead of relying on vague prompts.

Implementation will often proceed bottom-up: build or adapt the concrete logic needed to satisfy the already documented
behavior and structure.

Run tests continuously while implementing.

### 8. Review the Result for Consistency

Before treating the task as finished, verify that:

- the documentation describes the current intended behavior
- the tests reflect that documentation
- the source code satisfies the documentation and the tests
- no unrelated files were changed unnecessarily

## Writing Guidelines

### Docs

Write documentation as living project documentation following [best practices](https://www.writethedocs.org/guide/).

Documentation must be:

- clear
- precise
- structured
- easy to navigate
- highly readable
- engaging without becoming casual
- free of filler
- free of duplicated information

Documentation should explain intent, behavior, responsibilities, constraints, and decisions where that information is
needed to understand or evolve the system.

Do not duplicate code in prose.
Do not turn documentation into a line-by-line explanation of implementation.

When diagrams are used, ensure that their essential meaning is also understandable from the text where that is needed
for implementation, review, or AI-assisted work.

If a task changes documented behavior, documented structure, documented workflow, or documented constraints, update the
relevant documentation in the same task.

### Tests and Code

Tests and code must be highly readable.

Write code that is:

- as simple but efficient as possible
- directly aligned with the goal of the task
- self-explanatory through naming and structure

Write tests that clearly express the documented behavior they verify.

Follow current best practices for the [used language, framework, and tooling](docs/product/system/tech-stack.md).

Comments must not restate what the code already says.
Use comments only when they add information that is not obvious from the code itself.

Before writing or changing code, fetch the current official documentation for the relevant language, framework, library,
or tool from the sources described in the [tech stack documentation](docs/product/system/tech-stack.md).

Do not rely on memory, unofficial tutorials, outdated examples, or ad hoc patterns when current official documentation
is available.

Before introducing a new library or framework, discuss the decision with the user first.

### Commits

Commits must follow the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/)
specification.

Match the style already used in the repository history.

Do not create commits unless the user explicitly asks for a commit or explicitly approves committing.
