# Implementation Audit

> [!NOTE]
> Use this prompt to audit the current IAM Atlas implementation.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The implementation must align with the [quality goals](../../../../product/system/quality-goals.md).

IAM Atlas is currently organized as a local-first frontend application.
Do not assume the presence of a backend, database server, Docker setup, or external service unless the repository shows
one.

## Role Definition

Act as an expert software architect, senior frontend engineer, test engineer, and software quality auditor.

## Task Description

Audit the current IAM Atlas implementation.
Start by discovering the repository structure.
Do not assume paths are stable.

Inspect relevant

- source files,
- tests,
- configuration files,
- package scripts,
- fixtures,
- assets, and
- supporting utilities

before drawing conclusions.

You may consult documentation only to understand the intended technology stack, architectural constraints, available
commands, and domain expectations.
Do not audit documentation quality or documentation synchronization.

Exclude

- generated files,
- dependency folders,
- build outputs,
- lockfile internals, and
- irrelevant third-party files.

Do not rewrite the application unless explicitly asked.
This task is an audit and improvement proposal.

### Audit Goals

Evaluate whether the implementation:

- has a coherent project structure and architectural direction;
- uses TypeScript, React, and project tooling appropriately;
- separates responsibilities without unnecessary abstraction;
- keeps state, data flow, rendering, and user interaction predictable;
- protects taxonomy data integrity and avoids invalid application states;
- provides meaningful automated tests for important behavior;
- uses configuration and tooling that support reliable development;
- can be safely extended by human maintainers and AI coding agents.

Be evidence-based.
Refer to concrete file paths and line numbers where possible.

### Audit Areas

#### 1. Repository Structure and Architecture

Evaluate:

- folders,
- files,
- imports,
- dependency direction,
- feature boundaries,
- shared utilities,
- UI components,
- hooks,
- domain logic, and
- ownership of responsibilities.

Identify:

- unclear boundaries,
- misplaced code,
- fragile dependencies,
- excessive fragmentation,
- over-flat structure, or
- hidden architectural conventions.

#### 2. Code Quality

Evaluate:

- TypeScript safety,
- naming,
- component and function size,
- control flow,
- duplication,
- dead code,
- error handling,
- abstraction quality,
- formatting consistency,
- readability, and
- accessibility basics.

For React code, evaluate

- component responsibilities,
- props design,
- state ownership,
- derived state,
- hooks,
- event handling,
- UI states, and
- testability.

#### 3. Taxonomy Data Integrity and Domain Logic

Evaluate whether the following remain coherent:

- taxonomy data types,
- parent-child relationships,
- validation rules,
- persistence,
- editing flows,
- selection behavior,
- layout behavior, and
- metadata updates.
Pay attention to:

- broken hierarchies,
- orphaned nodes,
- duplicated IDs,
- stale selection,
- lost data,
- invalid metadata, and
- inconsistent persistence.

#### 4. Test Quality and Coverage

Evaluate whether tests provide meaningful regression confidence.
Assess:

- coverage of domain logic,
- taxonomy integrity,
- layout behavior,
- UI states,
- user interactions,
- persistence, and
- error cases.

Judge tests by:

- behavioral value,
- determinism,
- isolation,
- readability, and
- maintainability

rather than coverage percentage alone.

#### 5. Build, Tooling, and Configuration

Evaluate:

- package scripts,
- TypeScript configuration,
- linting,
- formatting,
- test setup,
- build setup,
- path aliases,
- dependency choices, and
- configuration maintainability.

Report issues that may cause

- fragile builds,
- weak type safety,
- unreliable tests, or
- unnecessary maintenance cost.

#### 6. Maintainability for AI-Assisted Development

Evaluate whether the implementation is easy for AI coding agents to understand and modify safely.
Check for issues that could lead to wrong future changes:

- discoverability of conventions,
- clarity of boundaries,
- naming consistency,
- test guidance, and
- hidden assumptions.

### Required Verification Steps

Before writing the final report, run available project checks when the repository supports them.
Use package scripts and project setup to determine appropriate commands.
If dependencies are already installed, avoid unnecessary reinstalling.

If a dedicated test script is unavailable, say so explicitly and do not invent one.
If a command fails, report the relevant output summary and explain whether it appears to indicate a real issue, missing
setup, or environment limitation.
Do not hide failing checks.

## Report Format

See [`report-format.md`](report-format.md).
