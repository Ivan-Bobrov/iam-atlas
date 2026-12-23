# Branching Model

> [!NOTE]
> This reference owns IAM Atlas branch roles, branch naming, pull-request targets, and branch protection expectations.
> Update it when long-lived branches, work-branch naming, AI branch ownership, or repository branch settings change.

Use this reference when choosing where a change starts, where a pull request targets, or which repository settings must
protect the branch model.
Use [Release Process](release-process.md) when a branch decision is part of preparing or publishing a release.
Use [GitHub Repository Settings](github-repository-settings.md) for the rulesets and repository settings that enforce
this model in GitHub.

## Long-Lived Branches

IAM Atlas uses two long-lived branches.

- `dev` is the default branch and the integration branch for ongoing development.
- `main` is release-only and receives release-ready changes from `dev`.

New scoped work starts from `dev`.
Pull requests for ordinary development target `dev`.
Pull requests into `main` are reserved for release-ready changes from `dev` or narrow release-preparation changes.

## Work Branches

Use one scoped branch per coherent change.
Name the branch by change type and a short lowercase slug.

Use these branch shapes for human-created work:

```text
feature/<slug>
fix/<slug>
docs/<slug>
chore/<slug>
refactor/<slug>
```

AI-created branches add the prefix of the agent, `claude/` or `codex/`, before the change type.

```text
claude/<change-type>/<slug>
codex/<change-type>/<slug>
```

Examples:

```text
feature/taxonomy-export
fix/import-validation
docs/branching-model
claude/chore/prepare-public-release
codex/chore/release-workflow
codex/fix/node-delete-regression
```

Branches created by GitHub services may use their service-owned prefixes.
Dependabot version-update pull requests use `dependabot/` branches and target `dev`.

Delete merged work branches after their pull requests merge.

## Pull-Request Flow

Normal development follows this flow:

```text
work branch -> dev
```

Release preparation follows this flow:

```text
dev -> main -> SemVer release tag
```

Do not merge ordinary work branches directly into `main`.
Do not create release tags before `main` contains the release commit.

## Repository Settings

Repository settings enforce the branch model outside tracked files.
Configure them in GitHub after creating and pushing the remote `dev` branch.

Set `dev` as the default branch so new branches and pull requests start from the integration branch by default.

Protect `dev` with:

- pull requests required before merge;
- the frontend verification check required;
- direct pushes blocked;
- force pushes blocked;
- branch deletion blocked.

Protect `main` with:

- pull requests required before merge;
- the frontend verification check required;
- direct pushes blocked;
- force pushes blocked;
- branch deletion blocked.

Enable automatic deletion of merged pull-request branches when GitHub repository settings allow it.
Use [GitHub Repository Settings](github-repository-settings.md) for the active ruleset, Actions, package, and repository
security setting expectations.
