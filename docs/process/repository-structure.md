# Repository Structure

> [!NOTE]
> This reference owns stable repository ownership boundaries.
> Update it when top-level areas, durable documentation areas, AI work aids, or frontend source boundaries change.

IAM Atlas separates product knowledge, process guidance, AI work aids, automation, and frontend implementation so each
area can evolve without taking over another area's purpose.
This is not an exhaustive file inventory.

## Top-Level Ownership

```text
iam-atlas/
├── .agents/
├── .codex/
├── .github/
├── docs/
├── docker/
├── frontend/
├── AGENTS.md
├── CITATION.cff
├── Dockerfile
├── LICENSE
├── NOTICE
├── README.md
├── SECURITY.md
├── THIRD_PARTY_NOTICES.md
└── skills-lock.json
```

- `.agents/` contains AI-agent skills and prompt templates.
- `.codex/` contains tracked Codex app environment metadata.
- `.github/` contains repository-owned GitHub automation.
- `docs/` contains reader-facing product, system, process, architecture, and design documentation.
- `docker/` contains container runtime configuration for release images.
- `frontend/` contains the React frontend application.
- [AGENTS.md](../../AGENTS.md) provides repository context and AI-agent instructions.
- [CITATION.cff](../../CITATION.cff) contains the metadata for citing IAM Atlas.
- [Dockerfile](../../Dockerfile) defines the static frontend release image.
- [LICENSE](../../LICENSE) contains the unchanged text of the Apache License 2.0.
- [NOTICE](../../NOTICE) contains the credit that redistributed copies must keep.
- [README.md](../../README.md) is the project landing page.
- [SECURITY.md](../../SECURITY.md) explains how to report security problems.
- [THIRD_PARTY_NOTICES.md](../../THIRD_PARTY_NOTICES.md) lists files from other projects and their licenses.
- [skills-lock.json](../../skills-lock.json) records externally installed AI-agent skills used by the repository.

Ignored local files, dependency directories, cache directories, and build outputs are intentionally omitted.

## AI Work Aids

Skills live under `.agents/skills/`.
`ai-supported-ddd` and `auditor` were written for IAM Atlas.
All other skills come from other projects and keep their own licenses, as listed in
[Third-Party Notices](../../THIRD_PARTY_NOTICES.md).
Reusable prompt templates live under `.agents/prompts/`.

Prompt templates are not reader-facing documentation.
They may contain fill-in fields for an agent workflow.
If a prompt describes a durable process rule that maintainers need to read, move that rule into `docs/process/` and
keep the prompt as a short task aid.

## Documentation

The documentation tree is organized by reader question rather than by implementation folder.
Use the [documentation map](../README.md) as the reader-facing index.

Stable documentation areas are:

- `docs/process/` for local development, contribution workflow, branching, GitHub repository settings, tooling,
  testing, documentation style, release process, and file ownership.
- `docs/product/` for product scope, users, and system-level intent.
- `docs/product/system/features/` for observable feature behavior and constraints.
- `docs/product/system/frontend/` for frontend architecture, technology choices, and UI design foundations.

Folder README files are optional.
Keep one only when it explains local ownership, reading order, or authoring rules.
Do not create folder README files only to list nearby files.

## Frontend

The frontend uses a feature-oriented source layout.
Implementation boundaries should align with user-visible capabilities without forcing the documentation tree to mirror
every source folder.

Stable frontend areas are:

- `frontend/src/app/` for route composition, app shell, providers, and application-level layout.
- `frontend/src/components/` for shared React components that are not owned by a single feature.
- `frontend/src/components/ui/` for low-level reusable UI primitives and design-system components.
- `frontend/src/features/` for feature-owned implementation, tests, and test support.
- `frontend/src/lib/` for small generic helpers.
- `frontend/test-support/vitest/` for shared Vitest support.
- `frontend/tests/browser-ui/` for Playwright browser UI tests.

Use [Frontend Architecture](../product/system/frontend/architecture/frontend-architecture.md) for frontend
responsibility boundaries.
Use [Testing Strategy](testing-strategy.md) for test locations and naming.

## Release Artifacts

The root Dockerfile and `docker/` directory support release image construction.
They do not make Docker a required local development dependency.

GitHub Actions workflows under `.github/workflows/` own CI and CD automation.
Use [Branching Model](branching-model.md) before changing branch flow or protection expectations.
Use [Release Process](release-process.md) before changing release image behavior, SemVer rules, or publishing
safeguards.
