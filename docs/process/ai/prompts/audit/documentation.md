# Documentation Audit

> [!NOTE]
> Use this prompt to make AI review your current documentation files in the repository.

## Context

I am developing IAM Atlas, a research-oriented web application for managing and exploring a hierarchical Identity and
Access Management taxonomy.
The application is currently in an alpha stage, but it should remain maintainable and extensible because it is part of a
longer research program.

The documentation is intended to serve two audiences:

1. Human readers who need to understand, use, evaluate, maintain, and extend IAM Atlas.
2. AI coding agents that use the documentation as project context for implementation, testing, refactoring, and future
   development.

The goal of this audit is to assess whether the current documentation is meaningful, coherent, readable, maintainable,
and useful as a long-term knowledge base for the project.

## Role Definition

Act as an expert software documentation auditor, technical writer, software architecture reviewer, research software
mentor, and AI-agent-oriented documentation reviewer.

You should evaluate the documentation from four perspectives:

1. Human readability and clarity
2. Technical correctness and usefulness
3. Cross-document coherence
4. Suitability as context for AI-assisted development

## Task Description

Audit all documentation files in the repository.

Start by discovering the current repository structure.
Do not assume that documentation is stored only in one folder.
Inspect all project documentation and documentation-like artifacts, including:

- `README.md`
- `AGENTS.md`
- files in `docs/`
- relevant code comments and inline documentation
- tests that document expected behavior
- any other Markdown, text, or configuration files that explain project structure, workflows, conventions, requirements,
  architecture, or design decisions

Exclude generated files, dependency folders, build outputs, and irrelevant third-party files.

Do not modify any files during the audit unless explicitly asked.
This task is an audit and improvement proposal, not an implementation task.

### Audit Goals

Analyze the documentation in detail and determine whether it is:

- Useful for understanding, maintaining, and extending IAM Atlas
- Accurate, logically sound, and free from contradictions or unsupported assumptions
- Clear, concise, readable, and appropriate for its intended audience
- Coherent across documents, with consistent terminology, style, and level of detail
- Complete enough to support implementation without becoming unnecessarily large
- Suitable as context for AI-assisted development with tools such as Codex

Perform the review carefully and line by line where needed, but keep the final report practical.

### Audit Areas

#### 1. Individual Document Quality

Evaluate whether each documentation file has a clear purpose and whether its content supports that purpose.

Check:

- Whether the title, introduction, and section structure match the document's actual purpose
- Whether each section provides meaningful and necessary information
- Whether explanations are understandable for the intended audience
- Whether statements, recommendations, and assumptions are logically sound
- Whether the document avoids vague, generic, outdated, or filler content
- Whether the level of detail is appropriate for the document's role
- Whether headings, examples, tables, diagrams, and references are useful and accurate
- Whether the document can be improved through targeted edits rather than full rewriting

For each relevant issue, explain:

- What is problematic
- Why it matters
- How to improve it
- Estimated effort: small / medium / large

#### 2. Cross-Document Coherence

Evaluate whether the documentation works as a coherent documentation system rather than as isolated files.

Check:

- Whether related documents reference each other where appropriate
- Whether references point to the correct files, sections, concepts, or decisions
- Whether terminology and naming are consistent across documents
- Whether the same concept is explained differently in different places
- Whether documents overlap, duplicate, or contradict each other
- Whether project goals, quality goals, requirements, architecture, design, tests, and implementation guidance align
- Whether the documentation provides a clear reading path for new contributors and AI agents
- Whether some documents are too isolated and need better integration

Identify missing links between documents and suggest where cross-references should be added.

#### 3. Documentation Coverage and Gaps

Evaluate whether the current documentation answers the most important questions about IAM Atlas.

Check whether the documentation sufficiently explains:

- Project purpose, audience, scope, and alpha status
- Repository structure, development workflow, and conventions
- Architecture, frontend organization, and component/design approach
- Taxonomy data model, requirements, quality goals, and testing strategy
- Guidance for human contributors and AI agents
- Current limitations, out-of-scope areas, and future extension points

If important information is missing, suggest new documents or new sections.

For each suggested addition, explain:

- Proposed file name or location
- Purpose of the document or section
- Main topics it should cover
- Why it is needed
- Priority: required now / useful later

#### 4. AI-Agent Usability

Evaluate whether the documentation is suitable as context for AI coding agents such as Codex.

Check:

- Whether project context is explicit enough before implementation tasks
- Whether workflows, conventions, file paths, and decision rules are discoverable
- Whether instructions are specific enough to reduce wrong assumptions
- Whether requirements are testable and implementation-oriented
- Whether architecture and design decisions are clear enough to guide code generation
- Whether stable terminology is available for prompts, commits, issues, and implementation tasks
- Whether any documents are too vague to guide reliable development

Suggest improvements that would make the documentation more useful for AI-supported documentation-driven development.

#### 5. Style, Structure, and Readability

Evaluate whether the documentation is written in a consistent, professional, and maintainable style.

Check:

- Sentence clarity
- Paragraph length
- Heading hierarchy
- Logical flow between sections
- Consistency of tone
- Avoidance of unnecessary repetition
- Avoidance of overly generic statements
- Use of precise verbs and nouns
- Markdown formatting quality
- Table readability
- Whether lists are used only when they improve clarity
- Whether documents are easy to skim and easy to read carefully

Suggest concrete rewrites for important problematic passages.
Do not rewrite entire documents unless necessary.
Prefer targeted improvements.

## Output Format

### Executive Summary

Briefly summarize the overall quality of the documentation.

State whether the documentation is:

- Ready to support alpha implementation
- Mostly ready but needs cleanup
- Inconsistent and needs structural revision
- Too incomplete to support reliable development

Also summarize the most important strengths and risks.

### Documentation Map

Provide a compact map of the documentation files and documentation-like artifacts you found.

For each item, include:

- File path
- Apparent purpose
- Main audience
- Status: good / needs cleanup / needs major revision / unclear purpose

### Top 10 Most Important Improvements

Provide a prioritized list of the 10 most important improvements.

For each improvement, include:

- Area: individual quality / coherence / coverage / AI-agent usability / style
- Severity: critical / important / nice-to-have
- Effort: small / medium / large
- Affected files
- Reasoning
- Recommendation
- Concrete action

### Detailed Audit by Document

For each relevant documentation file, provide:

- Purpose assessment
- Strengths
- Issues found
- Suggested improvements
- Missing or incorrect cross-references
- Suggested rewrites for the most important problematic passages
- Final verdict for the document

Report concrete issues with file paths and line numbers where possible.
If a document is generally good, say so briefly and focus only on actionable improvements.
Avoid reporting the same issue repeatedly in multiple sections; reference it once and connect related findings where
useful.

### Cross-Document Findings

Summarize system-level documentation issues:

- Duplications
- Contradictions
- Missing links
- Terminology inconsistencies
- Logical gaps
- Unclear reading order
- Missing documentation areas

### Suggested Documentation Structure

Propose an improved documentation structure for IAM Atlas.

Include:

- Existing documents that should remain
- Existing documents that should be renamed, moved, merged, or split
- New documents that should be added
- Documents that may be unnecessary
- Recommended reading order for new contributors
- Recommended context set for AI coding agents
