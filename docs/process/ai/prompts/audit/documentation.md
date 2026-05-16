# Documentation Audit

> [!NOTE]
> Use this prompt to audit the IAM Atlas repository documentation.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The documentation should help human contributors and AI coding agents understand, maintain, evaluate, and extend the
project reliably.

## Role Definition

Act as an expert technical writer, software documentation auditor, and AI-agent-oriented documentation reviewer.

## Task Description

Audit the documentation in the IAM Atlas repository.
Start by discovering the current repository structure.
Do not assume that all documentation is stored in one folder.

Inspect documentation and documentation-like repository artifacts, including:

- `README.md`;
- `AGENTS.md`;
- files in `docs/`;
- Markdown or text files that explain project purpose, requirements, architecture, design decisions, workflows,
  conventions, prompts, or development guidance.

Exclude

- generated files,
- dependency folders,
- build outputs,
- lockfile internals,
- source code implementation, and
- tests.

Do not audit

- implementation quality,
- test coverage,
- Figma design quality, or
- synchronization with code or Figma.

Do not modify files unless explicitly asked.
This task is an audit and improvement proposal.

### Audit Goals

Evaluate whether the documentation:

- has a clear purpose and useful scope;
- is accurate, coherent, and logically sound;
- uses consistent terminology, structure, and level of detail;
- avoids contradictions, unnecessary overlap, outdated content, and filler;
- provides enough context for human contributors and AI coding agents;
- explains requirements, architecture, workflows, conventions, and project decisions at an appropriate level;
- remains maintainable as the project evolves.

Be evidence-based.
Refer to concrete file paths and line numbers where possible.

### Audit Areas

#### 1. Individual Document Quality

Evaluate whether each document has a clear purpose and whether its sections support that purpose.
Check each document's:

- title,
- introduction,
- structure,
- scope,
- clarity,
- usefulness,
- logical soundness,
- examples,
- diagrams,
- tables,
- references, and
- the appropriateness of detail.

#### 2. Documentation System Coherence

Evaluate whether the documents work together as a coherent documentation system.
Check the documentation system's:

- terminology,
- cross-references,
- reading order,
- source-of-truth boundaries,
- duplication,
- contradictions,
- isolated documents, and
- missing links between related decisions.

#### 3. Coverage and Gaps

Evaluate whether the documentation answers the most important questions for IAM Atlas.
Check whether it sufficiently explains

- project purpose,
- repository structure,
- development workflow,
- requirements,
- quality goals,
- architecture,
- frontend organization,
- taxonomy data model,
- testing strategy,
- contribution guidance,
- current limitations, and
- future extension points.

#### 4. AI-Agent Usability

Evaluate whether the documentation is useful as context for AI-assisted development.
Check whether the following are discoverable and specific enough to reduce wrong assumptions:

- project context,
- workflows,
- conventions,
- decision rules,
- terminology,
- file paths, and
- implementation constraints.

#### 5. Style and Readability

Evaluate readability and style factors such as:

- sentence clarity,
- paragraph length,
- heading hierarchy,
- logical flow,
- tone,
- Markdown formatting,
- table readability,
- precision, and
- avoidance of unnecessary repetition.

## Report Format

See [`report-format.md`](report-format.md).
