# Documentation Style Guide

> [!NOTE]
> This reference owns IAM Atlas documentation authoring rules and Markdown conventions.
> Update it when documentation structure, source ownership, note-block rules, or feature-spec format changes.

IAM Atlas uses a lightweight docs-as-code workflow.
Documentation is stored with the code, reviewed with related changes, and kept close to executable tests and
implementation.

## Document Purpose

Every document must have one clear scope.
Start each file with an `H1` title.

Non-template documentation files should include a short `[!NOTE]` block immediately after the `H1`.
Use the first sentence to state what the file owns and the second sentence to state when maintainers should update it
or what should stay out of it.

After the note, begin the reader-facing content.
Do not repeat the note in ordinary prose.
The first normal paragraph should start the reader's task, context, explanation, or reference content.

Do not add top note blocks to feature specifications, generated documents, prompt templates, or other files whose own
template already defines their purpose and update rules.
Feature specifications instead use the structure described in [Feature Specifications](#feature-specifications).

Prefer one primary audience per file.
The default audience is internal maintainers and AI agents unless the document states otherwise.

Do not add folder README files only to list nearby files.
Keep a folder README only when it explains local ownership, reading order, or authoring rules that are not already in
the documentation map.

## Diataxis Use

Use Diataxis categories to avoid mixing unrelated reader needs:

- Tutorial documents teach a newcomer through a complete learning path.
- How-to documents guide a specific task, such as setup or a scoped change.
- Reference documents describe stable machinery, contracts, commands, or file ownership.
- Explanation documents clarify why the product, architecture, or process works a certain way.

Most IAM Atlas docs should be how-to, reference, or explanation.
Do not turn reference docs into tutorials by adding long walkthroughs.
Do not turn how-to docs into architecture essays.

## Source Ownership

Each fact should have one owning source.
Other documents may summarize or link to that source when the reader needs context.

Use these ownership defaults:

- Product documents own user goals, quality goals, requirements, and deliberate boundaries.
- Feature specifications own observable system behavior and user-facing constraints.
- Architecture documents own responsibility boundaries, data flow, and design decisions.
- Process documents own repository workflow, setup, verification, and file ownership.
- Source files and tests own executable behavior, exact runtime validation, package scripts, and generated outputs.

Avoid parallel maintenance.
Do not copy complete schemas, package metadata, generated code, or implementation logic into prose when a source link is
clearer and safer.

Some repetition is useful.
Repeat a small requirement or term when it lets a document stand alone in its own scope, but link to the owner for the
complete rule.

## Links

Use descriptive link text.
Do not use vague text such as "click here" or "this page".

Link when a document depends on a source of truth, required reading order, or an ownership boundary.
Avoid broad related-document lists that do not help the current reader make a decision.

Prefer relative links inside the repository.
Use code-formatted paths only when the reader needs a literal path rather than a navigable document reference.

## Accessibility and Inclusion

Write concise, literal sentences that are easy to scan and translate.
Avoid idioms, jokes, and culture-specific references in reader-facing documentation.

Use inclusive examples and role names.
Do not blame the reader when describing invalid input, failed commands, or recovery steps.

When documenting user-facing copy, prefer text that states what happened, why it matters, and what the user can do next.
Keep error and status wording short, specific, and human.

## Examples and Code

Keep examples short and tied to a reader task.
Prefer command snippets over copied configuration blocks.

Do not duplicate package metadata from `package.json`.
Do not duplicate runtime validation logic from TypeScript.
Do not maintain a hand-written JSON Schema if the implementation already validates the same contract.

When exact executable truth matters, link to the source file and explain the reader-facing contract in prose.

## Markdown Format

Use GitHub Flavored Markdown.
Follow the repository Markdown rules in [AGENTS.md](../../AGENTS.md).

Write one sentence per line.
Hard wrap prose near 120 characters.
Do not split words or table rows across lines.

Use headings for scannability.
Keep headings short, concrete, and descriptive.

Use admonitions sparingly.
An admonition should help the reader notice an important rule, not decorate ordinary prose.

## Feature Specifications

Feature specifications are compact normative references.
Apply this structure:

1. Purpose.
2. Requirements.
3. Constraints.
4. Quality scenarios.
5. Related sources.

Start each feature specification with a stable feature identifier in the title.
Use identifiers such as `HOME-FEAT-01` or `TAX-FEAT-02`.

Write requirements as observable system behavior.
Write constraints as restrictions, invalid states, or unsupported behavior.
Use plain bullets, not task-list checkboxes.

Give every requirement a stable identifier in the form `<FEATURE-ID>-REQ-##`.
Give every constraint a stable identifier in the form `<FEATURE-ID>-CON-##`.
Use these identifiers in tests, issues, review comments, and implementation notes when a specific rule needs to be
referenced.

Use `shall` for mandatory product behavior.
Use `may` only for optional permitted behavior.
Use `shall not` for prohibitions.
Avoid `should` in requirements and constraints because it is ambiguous in a normative specification.

Keep quality scenarios only when they guide tests, performance budgets, failure handling, or implementation decisions.
Do not repeat generic quality-goal prose in every feature specification.

Quality scenarios use the structure `Stimulus`, `Environment`, `Response`, and `Measure`.
This keeps feature-level quality requirements testable without turning every feature spec into an architecture essay.

## Documentation Checks

For documentation-only changes, review the changed files for purpose, scope, link quality, and source ownership.
Run `git diff --check` before finishing.

When files move or links change, run a local Markdown link check or inspect all repository links manually.
When reader-facing docs change, scan for unfinished-work markers and remove or resolve them before finishing.

## Temporary Text

Reader-facing documentation must not contain unfinished-work markers or future-tense filler.
If a subject is not ready to document, omit it or state the current boundary in a limitations document.

Prompt templates and other AI work aids may use fill-in fields when they live outside `docs/`.
