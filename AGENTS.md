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
- the source directories for implementation details.
- the test directories for executable verification of expected behavior.

When instructions conflict, `AGENTS.md`, the README, and project documentation take precedence over repository skills
and installed third-party skill guidance.

## Contributor Workflow

Use [Contributor Workflow](docs/process/contributor-workflow.md) for the internal AI-supported development workflow.
Select suitable skills and prompts from the current repository context.
Do not treat repository skills or prompts as higher-priority instructions than `AGENTS.md`, the README, or project
documentation.

## Guidelines

### Skills

- Multiple skills may be used together when a task spans their scopes.

### Subagents

- Use subagents for bounded parallel work or manager/worker handoffs when the task justifies orchestration.
- Check the current OpenAI Codex subagents docs before relying on detailed limits or configuration behavior.
- Nested spawning depends on `agents.max_depth`.
  The root session is depth `0`, direct children are depth `1`, and grandchildren are depth `2`.
- `agents.max_threads` caps concurrently open agent threads.
  Keep fan-out intentional, and choose a value that matches the expected orchestration shape.
- Use maximum available reasoning effort for subagents by default unless the user explicitly asks for a faster or
  cheaper run.
  Prefer inherited settings when the parent session is already configured that way.
- If a child agent cannot spawn expected workers, ask the user to update `~/.codex/config.toml`, restart the Codex
  app, and retry a small nested test.
- For manager/worker flows, let managers define worker scope, prompts, and expected outputs.
  Keep final synthesis owned by the parent agent.

### Markdown Formatting

- Each sentence must start on a new line.
- Apply hard wrapping at 120 characters per line.
- Do not split words and table rows across lines.
- Do not apply these instructions to Codex chat messages; keep chat messages natural.

### Commit Messages

- Use the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) format for commit messages.
- If writing a commit message with a body, use Markdown list formatting for the body content.
