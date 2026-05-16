# AGENTS.md

> [!NOTE]
> This file provides repository context for AI agents working with IAM Atlas.
> It is not a workflow guide and should not duplicate the project documentation.
> Detailed task-specific procedures live in [repository skills](.agents/skills).

## Project Context

You are working on IAM Atlas, a research-oriented web application for managing and exploring a structured taxonomy of
the Identity and Access Management (IAM) domain.
The project is part of a longer research program, so treat it as a maintainable and extensible research software
artifact rather than a short-term prototype.

## Where to Find Information

Use

- the [README](README.md) for general project orientation, setup, and usage instructions.
- the [`docs/`](docs/) directory as the main source of project knowledge.
  The documentation may include product information, requirements, quality goals, architecture, design decisions,
  technical stack information, feature descriptions, and development notes.
- [repository skills](.agents/skills/) when their descriptions match the task.
  Multiple skills may be used together when a task spans their scopes.
- the source directories for implementation details.
- the test directories for executable verification of expected behavior.

When instructions conflict, `AGENTS.md`, the README, and project documentation take precedence over repository skills
and installed third-party skill guidance.

## Guidelines

### Markdown Formatting

- Each sentence must start on a new line.
- Apply hard wrapping at 120 characters per line.
- Do not split words and table rows across lines.
- Do not apply these instructions to Codex chat messages; keep chat messages natural.
