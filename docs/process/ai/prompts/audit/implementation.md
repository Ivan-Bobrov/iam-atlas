# Implementation Audit

> [!NOTE]
> Use this prompt to make Codex audit the current implementation of IAM Atlas.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The application is part of a longer research program, so the codebase should be treated as a maintainable research
software artifact rather than a disposable prototype.

The implementation should be understandable, testable, reliable, and easy to evolve.
Prefer simple, incremental improvements over unnecessary architectural complexity.

## Role Definition

Act as an expert software architect, senior frontend engineer, TypeScript reviewer, React reviewer, test engineer, and
software quality auditor.

## Task Description

Audit the current codebase of IAM Atlas.

Start by discovering the repository structure.
Do not assume paths are stable.
Inspect relevant source files, tests, configuration files, package scripts, fixtures, assets, and supporting utilities
before drawing conclusions.

Focus especially on the implementation inside `frontend/`.

You may consult documentation only to understand the intended technology stack, architectural constraints, and
development commands.
Do not perform a documentation synchronization audit.
Mention documentation only when it directly affects the code, structure, or architecture assessment.

Exclude generated files, dependency folders, build outputs, lockfile internals, and irrelevant third-party files.

- Do not rewrite the application during the audit.
- Do not introduce new technologies unless they are already part of the project stack or clearly justified as optional
  future suggestions.
- Prefer simple, incremental improvements.
- Be specific and evidence-based.
- If evidence is insufficient, say so explicitly instead of guessing.

This task is an audit and improvement proposal, not an implementation task.

### Audit Goals

Evaluate whether the codebase:

- Has a coherent project structure and architectural direction
- Is clean, readable, maintainable, and understandable
- Uses TypeScript, React, and project tooling appropriately
- Separates responsibilities without unnecessary abstraction
- Handles state, data flow, rendering, and user interaction predictably
- Protects taxonomy data integrity and avoids invalid application states
- Has meaningful automated tests for important behavior
- Can be safely extended by future human maintainers and AI coding agents

Keep the final report practical.
Prefer concrete, file-specific findings over generic advice.

### Audit Areas

#### 1. Repository Structure and Architectural Fit

Evaluate whether the frontend structure supports maintainable development.

Check whether

- folders,
- files,
- imports,
- feature boundaries,
- shared utilities,
- UI components,
- hooks, and
- domain logic are

organized clearly.
Identify unclear ownership, fragile dependencies, misplaced code, excessive fragmentation, over-flat structure, or
architectural decisions hidden in scattered conventions.

#### 2. Code Quality

Evaluate whether the implementation is robust, idiomatic, and easy to maintain.

Check

- TypeScript safety,
- naming,
- component and function size,
- control flow,
- duplication,
- dead code,
- error handling,
- abstraction quality,
- formatting consistency, and
- readability.

For React code, check

- component responsibilities,
- props design,
- state ownership,
- derived state,
- hook usage,
- event handling,
- accessibility basics,
- UI states, and
- whether UI logic remains predictable and testable.

Pay special attention to code that handles

- taxonomy nodes,
- hierarchy relationships,
- persistence,
- layout,
- selection,
- editing, and
- validation.

#### 3. Taxonomy Data Integrity and Domain Logic

Evaluate whether the implementation protects the IAM taxonomy as a structured research artifact.

Check whether

- taxonomy data types are clear,
- parent-child relationships remain valid,
- domain rules are testable,
- persistence restores a coherent tree, and
- user actions cannot create broken hierarchies, orphaned nodes, duplicated IDs, stale selection, lost data, or
  inconsistent metadata.

#### 4. Test Quality and Coverage

Evaluate whether the tests provide meaningful regression confidence.

Check whether tests cover

- important domain logic,
- taxonomy integrity,
- layout behavior,
- UI states, and
- user interactions.

Assess whether tests are

- readable,
- deterministic,
- isolated,
- realistic, and
- focused on behavior rather than implementation details.

Do not judge test quality only by coverage percentage.
Explain which important risks are covered and which remain untested.

#### 5. Build, Tooling, and Configuration Quality

Evaluate whether the project tooling supports reliable development.

Check

- package scripts,
- TypeScript configuration,
- linting,
- formatting,
- test setup,
- build setup,
- path aliases,
- dependency choices, and
- configuration maintainability.

Report tooling issues that could cause fragile builds, weak type safety, unreliable tests, or unnecessary maintenance
cost.

#### 6. Maintainability for AI-Assisted Development

Evaluate whether the codebase can be safely modified by AI coding agents.

Check whether

- context is discoverable from structure, naming, tests, and configuration;
- whether conventions are explicit or consistently inferable; and
- whether unclear boundaries or hidden assumptions could cause wrong implementation choices in future Codex tasks.

### Required Verification Steps

Before writing the final report, run the available project checks if the repository supports them.

Use package scripts and project setup to determine the correct commands.
Run only appropriate checks.
If dependencies are already installed, avoid unnecessary reinstalling.

If a command fails, report the relevant output summary and explain whether it appears to indicate a real issue, missing
setup, or environment limitation.
Do not hide failing checks.

## Output Format

### Executive Summary

Briefly summarize the overall implementation quality.

State whether the codebase is:

- Ready to extend
- Mostly solid but needs cleanup
- Functionally usable but structurally risky
- Too incomplete or unstable for reliable extension

Mention the main reason for the assessment.

### Check Results

Report which checks were run and their outcome.

| Check     | Command     | Result                                    | Notes             |
|-----------|-------------|-------------------------------------------|-------------------|
| Lint      | `[command]` | passed / failed / not available / not run | Short explanation |
| Typecheck | `[command]` | passed / failed / not available / not run | Short explanation |
| Tests     | `[command]` | passed / failed / not available / not run | Short explanation |
| Build     | `[command]` | passed / failed / not available / not run | Short explanation |

### Top 10 Most Important Improvements

Provide a prioritized list of the most important improvements.

For each improvement, include:

- Area: 1, 2, 3, 4, 5, or 6
- Severity: critical / important / nice-to-have
- Effort: small / medium / large
- Affected file(s)
- Reasoning
- Recommendation
- Suggested test update, if relevant

### Detailed Audit

Organize findings according to the audit areas:

1. Repository Structure and Architectural Fit
2. Code Quality
3. Taxonomy Data Integrity and Domain Logic
4. Test Quality and Coverage
5. Build, Tooling, and Configuration Quality
6. Maintainability for AI-Assisted Development

For each finding, include:

- Finding
- Evidence
- Impact
- Recommendation
- Estimated effort

### Architecture and Structure Assessment

Summarize the current frontend architecture:

- Main folders and responsibilities
- Main dependency directions
- Strong structural decisions
- Structural risks
- Suggested target structure, if improvement is needed

Do not propose a large redesign unless the current structure clearly creates maintainability or reliability risk.

### Test Coverage Assessment

Summarize:

- Strong existing test areas
- Weak or missing test areas
- Highest-priority tests to add next
- Tests that should be refactored or simplified

### Suggested Next Steps

Provide a practical, ordered plan for improving the codebase.

Prioritize maintainability, reliability, testability, and architectural clarity before visual polish or optional
optimization.
