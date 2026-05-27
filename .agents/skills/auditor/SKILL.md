---
name: auditor
description: >
  Run audit workflows from bundled references.
  Use when the user asks to run a code audit, implementation audit, docs audit, documentation audit, design audit,
  code-docs audit, docs-code audit, code-design audit, design-code audit, design-docs audit, docs-design audit, any
  corresponding synchronization audit, or all audits.
---

# Auditor

> [!NOTE]
> `SKILL.md` owns audit selection, input resolution, subagent orchestration, report-format loading, and final synthesis.
> `references/` owns audit-specific scope, goals, exclusions, evidence requirements, and verification steps.
> Keep orchestration, subagent, manager, worker, and final-report assembly instructions out of audit references.

Use this skill to run evidence-based audits from bundled references.
Do not modify repository files during an audit unless the user explicitly asks for implementation changes.
Treat audits as assessment and improvement-proposal work.

## Audit Selection

Resolve the user's request to one or more audit references:

- `code audit`, `implementation audit`, `audit the code`: load `references/implementation.md`.
- `docs audit`, `documentation audit`, `audit the docs`: load `references/documentation.md`.
- `design audit`, `audit the design`: load `references/design.md`.
- `code-docs audit`, `docs-code audit`, or code/docs synchronization audit: run a
  documentation-implementation synchronization audit and load `references/sync-documentation-implementation.md`.
- `code-design audit`, `design-code audit`, or code/design synchronization audit: run a design-implementation
  synchronization audit and load `references/sync-design-implementation.md`.
- `design-docs audit`, `docs-design audit`, or design/docs synchronization audit: run a design-documentation
  synchronization audit and load `references/sync-design-documentation.md`.
- `all audits`, `run all audits`: load all six audit references listed above.

Use "Run" phrasing in examples and user-facing skill text.

## Workflow

1. Resolve the audit mode from the user's wording.
2. Load the selected audit references and `references/report-format.md`.
3. Follow the selected references exactly, including scope boundaries and exclusions.
4. Resolve required inputs before evidence gathering, especially Figma links for design-dependent audits.
5. Discover the current repository structure before relying on paths.
6. Gather concrete evidence from relevant files, tests, configuration, documentation, or design artifacts.
7. Run verification commands required by the selected audit reference when the repository supports them.
8. Report command failures and explain whether they indicate a real issue, missing setup, or environment limitation.
9. Produce the final report using `references/report-format.md`.

## Subagents

Use subagents only when the tooling is available and the user asks for or allows parallel audit work.
Use them for bounded evidence gathering and audit-management handoff, not final report writing.

```mermaid
flowchart TD
    Parent["<b>Parent auditor</b><br/>selects audits, resolves inputs, writes final report"]
    DomainManagers["<b>Domain audit managers</b><br/>implementation, documentation, design"]
    SyncManagers["<b>Synchronization audit managers</b><br/>docs-code, design-code, design-docs"]
    DomainWorkers["<b>Domain evidence workers</b><br/>inspect bounded artifact slices"]
    SyncWorkers["<b>Sync evidence workers</b><br/>inspect bounded comparison slices"]
    Report["<b>Consolidated audit report</b><br/>owned by parent auditor"]
    Parent --> DomainManagers
    Parent --> SyncManagers
    DomainManagers --> DomainWorkers
    DomainWorkers --> DomainManagers
    SyncManagers --> SyncWorkers
    SyncWorkers --> SyncManagers
    DomainManagers --> Parent
    SyncManagers --> Parent
    Parent --> Report
```

The manager-worker arrows represent explicit handoff loops.
The parent auditor remains the only owner of final synthesis.

### Delegation Rules

- Assign work by evidence ownership, not by audit-heading count.
- Use audit areas to tag findings and organize the final report.
- Let each audit manager choose the efficient split from the selected audit reference.
- Prefer fewer, higher-signal workers when audit areas overlap.
- Keep subagents read-only unless the user explicitly asks for implementation changes.
- Prevent direct worker-to-worker coordination; route handoffs through managers or the parent auditor.
- Do not concatenate manager or worker outputs into final synthesis.
- Deduplicate findings, resolve conflicts by checking evidence, and preserve blockers honestly.

### All Audits

When the user asks to run all audits, run the six audit scopes as one coordinated audit.
Produce one consolidated report rather than six separate reports.

When parallel work is allowed, use checkpointed phases:

1. Phase 0: resolve shared inputs, especially Figma links and blockers.
2. Phase 1: spawn audit managers for implementation, documentation, and design.
3. Checkpoint 1: review domain evidence, blockers, and gaps before starting synchronization work.
4. Phase 2: spawn synchronization audit managers for docs-code, design-code, and design-docs.
5. Checkpoint 2: reconcile contradictions, request targeted follow-up, deduplicate findings, and write the report.

Use nested managers when subagent depth supports them.
If nested spawning is unavailable, keep the same contracts and let the parent auditor spawn requested evidence workers.
If design inputs are unavailable, mark design-dependent managers as blocked instead of guessing from documentation.

### Individual Audits

For one requested audit, the parent auditor loads the selected audit reference and chooses local or delegated execution.
Use one audit manager when delegation is useful.

The audit manager reads the selected reference, chooses an efficient worker split, coordinates evidence workers when
nested spawning is available, and returns one normalized `AuditWorkerResult`.
If nested spawning is unavailable, the manager returns a proposed worker split for parent-orchestrated spawning.

The parent auditor may request targeted follow-up before synthesis.

### Manager Prompt Contract

Parent-to-manager prompts must include:

- audit mode;
- audit reference path;
- resolved inputs and blockers;
- whether nested spawning is available;
- instruction to choose efficient decomposition from the audit reference;
- instruction to return only structured Markdown using `AuditWorkerResult`.

### AuditWorkerResult

Managers and evidence workers return structured Markdown with these headings:

- `Job`: audit mode, worker role, status, and scope summary.
- `Evidence`: inspected artifacts, relevance, file lines or Figma nodes, and verification outcomes.
- `Findings`: area, severity, effort, confidence, evidence, impact, recommendation, and concrete action.
- `Blockers`: missing inputs or inaccessible artifacts and the affected audit scope.
- `Handoff Notes`: uncertainty, related findings, and suggested parent follow-up.

Use `complete`, `partial`, or `blocked` for status.
Use `critical`, `important`, or `nice-to-have` for severity.
Use `small`, `medium`, or `large` for effort.
Use `high`, `medium`, or `low` for confidence.

## Design Sources

For audits involving Figma, use design links in this order:

1. Figma links provided by the user in the current request.
2. Canonical design links documented in `docs/product/system/frontend/ui-ux-design/ui-design-foundations.md`.

If required Figma files or tools are unavailable, ask for access or report the affected audit as blocked.
Do not invent Figma evidence from repository documentation alone.
