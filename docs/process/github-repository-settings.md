# GitHub Repository Settings

> [!NOTE]
> This reference owns GitHub repository settings that cannot be fully enforced by tracked source files.
> Update it when default-branch, ruleset, Actions, Packages, Dependabot, or repository security settings change.

Use this reference when configuring IAM Atlas in GitHub after the tracked workflows and release documentation are
merged to `dev`.
Use [Branching Model](branching-model.md) for branch roles and pull-request targets.
Use [Release Process](release-process.md) for SemVer, release tagging, release artifacts, and post-release checks.

## Desired Repository State

IAM Atlas expects these GitHub repository settings:

- the repository is public.
- `dev` is the default branch.
- merged pull-request head branches are deleted automatically.
- GitHub Actions is enabled.
- the repository allows the pinned actions used by the tracked workflows.
- `dev` and `main` are protected by active repository rulesets.
- release tags matching `v*` are protected by an active tag ruleset.
- Dependabot vulnerability alerts are enabled.
- secret scanning and push protection are enabled.
- private vulnerability reporting is enabled.
- tracked Dependabot version updates target `dev`.

GitHub offers private vulnerability reporting only for public repositories.
The [Security Policy](../../SECURITY.md) depends on it, so enable it as soon as the repository is public.

## Branch Rulesets

Create active rulesets for `refs/heads/dev` and `refs/heads/main`.

The `dev` ruleset protects the integration branch.
The `main` ruleset protects the release branch.

Each branch ruleset should require:

- pull requests before updates;
- required review thread resolution;
- the `Frontend Verification / Checks` status check;
- strict status-check freshness;
- force pushes blocked;
- branch deletion blocked.

Set required approvals to `0` while IAM Atlas has a single maintainer.
Increase the approval count when the repository has a regular reviewer group.

Keep merge, squash, and rebase merge methods allowed unless the maintainer intentionally changes the repository merge
policy.
Require the exact frontend verification status-check context that GitHub reports on a pull request into `dev`.
The current expected context is `Frontend Verification / Checks`.

## Release Tag Ruleset

Create an active tag ruleset for `refs/tags/v*`.

The tag ruleset should block tag updates and tag deletion.
Do not block tag creation by default because maintainers must still be able to create release tags intentionally.

Release tags are immutable once published.
If a release needs correction, publish a new SemVer tag instead of moving an existing tag.

## Actions And GITHUB_TOKEN

Do not create a repository secret named `GITHUB_TOKEN`.
GitHub automatically creates `GITHUB_TOKEN` for each workflow run.

The release workflow uses the automatic token through `${{ secrets.GITHUB_TOKEN }}`.
The publish job requests only the permissions it needs:

- `contents: write` to create the GitHub Release;
- `packages: write` to publish the GHCR image.

Repository-level Actions settings must allow workflows to receive the permissions requested by their jobs.
No personal access token is needed for the release workflow.

The GHCR package is public, so `docker pull` works without signing in.
For local GitHub CLI package metadata checks, refresh the local token with:

```sh
gh auth refresh -h github.com -s read:packages
```

## GitHub Container Registry

Do not manually pre-create `ghcr.io/ivan-bobrov/iam-atlas`.
The first successful release workflow should create and link the package by publishing with `GITHUB_TOKEN`.

After the first release workflow succeeds, verify the package in the GitHub Packages UI:

- the package exists as `ghcr.io/ivan-bobrov/iam-atlas`;
- visibility is public;
- the package is linked to `Ivan-Bobrov/iam-atlas`;
- repository workflow access is present;
- image tags match the release policy.
- image variants include `linux/amd64` and `linux/arm64`;
- `unknown/unknown` package entries are SBOM or provenance attestations, not runnable images.

GitHub creates every new package as private, even when the linked repository is public.
Switch it to public in the package settings after the first publish.
GitHub does not allow a public package to become private again.

If someone manually creates the package before the workflow does, confirm that the package is linked to the repository
and grants workflow access before publishing another release.

## Secret And Privacy Controls

Secret scanning and push protection are expected settings, but they do not replace the tracked release safeguards.
Treat those safeguards as the active release gate.

Before each release, confirm:

- the Gitleaks release job passes;
- secret scanning shows no open alerts;
- `.dockerignore` excludes `.env*`, logs, reports, caches, dependency folders, and credential-like names;
- Docker build checks pass;
- release notes contain only controlled release metadata;
- no secret, password, token, private key, local path, hostname, or private note is published.

If the Gitleaks action needs a license, add only `GITLEAKS_LICENSE` as an Actions secret.
Do not share scanner licenses, package tokens, or private credentials in issues, pull requests, release notes, or chat.

## Configuration Order

Configure GitHub in this order:

1. Open the release-model pull request into `dev`.
2. Let frontend verification run at least once on that pull request.
3. Record the exact frontend verification status-check context from GitHub.
4. Merge the release-model work into `dev`.
5. Set `dev` as the default branch.
6. Enable automatic deletion of merged pull-request branches.
7. Create the `dev`, `main`, and `v*` rulesets.
8. Verify that `dev` and `main` are protected.
9. Verify the first release workflow creates the GHCR package.
10. Switch the GHCR package to public and verify its repository linkage after the first publish.
11. Make the repository public.
12. Enable secret scanning, push protection, and private vulnerability reporting right after that.
