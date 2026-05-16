# Documentation-Implementation Synchronization Audit

> [!NOTE]
> Use this prompt to audit current synchronization between the IAM Atlas repository documentation and implementation.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The repository documentation and implementation should describe and realize the same project structure, behavior,
commands, constraints, and quality expectations.

## Role Definition

Act as an expert documentation-implementation synchronization reviewer.

## Task Description

Audit whether the IAM Atlas documentation and implementation are synchronized.
Start by discovering the repository structure.
Inspect relevant

- documentation,
- source files,
- tests,
- configuration files,
- package scripts,
- fixtures,
- assets, and
- supporting utilities.

Focus only on synchronization between documentation and implementation.
Do not perform a full documentation quality audit.
Do not perform a full implementation quality audit.
Judge documentation or code quality only when it creates or reveals a synchronization problem.

Do not modify files unless explicitly asked.
This task is an audit and improvement proposal.

### Audit Goals

Evaluate whether documentation and implementation are aligned regarding:

- repository structure and file locations;
- project setup and development commands;
- technology stack and dependency assumptions;
- architecture and module boundaries;
- requirements, workflows, and user-visible behavior;
- taxonomy data model, domain rules, and persistence behavior;
- testing strategy and actual test coverage focus;
- configuration, quality checks, and development conventions;
- known limitations and future extension points.

Be evidence-based.
Refer to concrete documentation files, source files, tests, configuration files, and line numbers where possible.

## Report Format

See [`report-format.md`](report-format.md).
