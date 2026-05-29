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

## Workflow

1. Resolve the audit mode from the user's wording.
2. Load the selected audit references and `references/report-format.md`.
3. Follow the selected references exactly, including scope boundaries and exclusions.
4. Resolve required inputs before evidence gathering, especially Figma links for design-dependent audits.
5. Discover the current repository structure before relying on paths.
6. Determine orchestration capability before evidence gathering.
   Use the effective Codex configuration and current tooling state, not local hard-coded values.
   Treat a direct audit manager as able to spawn worker subagents only when active `agents.max_depth` allows
   grandchildren from the root session.
   Treat `agents.max_threads` as the fan-out budget and prefer fewer, higher-signal workers.
7. Gather or delegate concrete evidence from relevant files, tests, configuration, documentation, or design artifacts.
8. Run verification commands required by the selected audit reference when the repository supports them.
9. Report command failures and explain whether they indicate a real issue, missing setup, or environment limitation.
10. Produce the final report using `references/report-format.md`.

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

### Role Boundaries

- Parent auditor: selects audits, resolves inputs, checks orchestration capability, reconciles findings, and writes the
  final report.
- Audit managers: plan worker splits, coordinate workers, and adjudicate scoped results.
  They do not perform primary artifact review when workers are assigned.
- Evidence workers: inspect assigned artifacts, run scoped checks, and return evidence.
  They do not make cross-scope decisions.

### Capability Contract

Tell every subagent its capability before asking it to plan or review.
Include:

- `can_spawn_subagents: yes/no`;
- `nested_spawning_available: yes/no`;
- relevant depth context when known;
- available thread budget when known.

When `can_spawn_subagents: yes`, the subagent may become a manager and spawn bounded read-only evidence workers when
useful.
When `can_spawn_subagents: no`, the subagent must not attempt nested spawning and should return a worker split if its
scope is too broad.
Evidence workers receive `can_spawn_subagents: no` by default.
Only assign `can_spawn_subagents: yes` to a worker when intentionally giving it a manager-capable exploratory scope.

### Delegation Rules

- Assign work by evidence ownership, not by audit-heading count.
- Use audit areas to tag findings and organize the final report.
- Prefer fewer, higher-signal workers when audit areas overlap or thread budget is limited.
- Managers may inspect small targeted evidence only to validate a worker claim, resolve a conflict, verify a blocker, or
  decide whether follow-up is needed.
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
3. Managers spawn workers when `can_spawn_subagents: yes` or return worker plans for the parent when nested spawning is
   unavailable.
4. Checkpoint 1: review domain manager decisions, blockers, and gaps before starting synchronization work.
5. Phase 2: spawn synchronization audit managers for docs-code, design-code, and design-docs.
6. Repeat the worker-spawning or parent-spawned worker-plan pattern for synchronization managers.
7. Checkpoint 2: reconcile manager decisions across audit scopes and write the report.

Use manager-owned worker spawning when subagent depth supports it.
If nested spawning is unavailable, managers return worker plans and the parent runs the workers.
Return parent-run worker results to the manager for adjudication when possible.
If the manager thread cannot continue, the parent adjudicates directly and records that fallback in final synthesis.
If design inputs are unavailable, mark design-dependent managers as blocked instead of guessing from documentation.

### Individual Audits

For one requested audit, the parent auditor may run a small audit locally.
For larger audits, use one audit manager when delegation is useful.
The manager spawns workers when `can_spawn_subagents: yes`.
When nested spawning is unavailable, the manager returns a worker plan for parent-run workers.
Return parent-run worker results to the manager when possible.
Otherwise, the parent adjudicates directly and records the fallback.

The parent auditor may request targeted follow-up before synthesis.

### Manager Prompt Contract

Parent-to-manager prompts must include:

- audit mode;
- audit reference path;
- resolved inputs and blockers;
- capability fields from the capability contract;
- manager role boundary and fallback behavior;
- instruction to return only structured Markdown using `AuditManagerResult`.

### Worker Prompt Contract

Manager-to-worker and parent-to-worker prompts must include:

- audit mode;
- bounded evidence scope;
- resolved inputs and blockers relevant to that scope;
- capability fields from the capability contract;
- worker role boundary;
- instruction to return only structured Markdown using `AuditWorkerResult`.

### AuditManagerResult

Managers return structured Markdown with these headings:

- `Job`: audit mode, manager role, status, delegated scope, and capability used.
- `Worker Plan`: worker split, worker scopes, and any scopes not delegated.
- `Worker Results`: concise summary of worker statuses, blockers, and coverage.
- `Manager Decisions`: accepted findings, merged or rejected findings, conflicts, and follow-up.
- `Findings`: normalized scoped findings with severity, effort, and confidence.
- `Blockers`: unresolved blockers and affected audit scope.
- `Handoff Notes`: cross-audit dependencies, uncertainty, and parent-level reconciliation needs.

### AuditWorkerResult

Evidence workers return structured Markdown with these headings:

- `Job`: audit mode, worker role, status, and bounded scope summary.
- `Evidence`: inspected artifacts, relevance, lines or Figma nodes, and verification outcomes.
- `Findings`: scoped findings with severity, effort, confidence, evidence, impact, and recommendation.
- `Blockers`: missing inputs or inaccessible artifacts and affected audit scope.
- `Handoff Notes`: uncertainty, related findings, and suggested manager or parent follow-up.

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
