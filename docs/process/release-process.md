# Release Process

> [!NOTE]
> This guide owns IAM Atlas release preparation, versioning, Docker publishing, and release artifact checks.
> Update it when version policy, release preconditions, Docker publishing, CI/CD gates, or release safeguards change.

Use this guide when preparing, publishing, or checking an IAM Atlas release.
IAM Atlas remains local-first and does not require Docker for development or normal source-based execution.
The release Docker image is a convenience artifact for running the built static frontend in a reproducible container.
It is a static frontend release artifact, not deployment hosting or a server-side application runtime.
Use [Branching Model](branching-model.md) for general branch roles, work-branch naming, pull-request targets, and branch
protection settings.
Use [GitHub Repository Settings](github-repository-settings.md) for the default branch, rulesets, Actions permissions,
GHCR first-publish behavior, and repository security settings.

## Release Branch Flow

Release preparation uses the repository branch model this way:

```text
work branch -> dev -> main -> SemVer release tag -> GitHub Release and GHCR image
```

Merge `dev` into `main` through a release-ready pull request.
Create the SemVer tag only after `main` contains the release commit.
Do not move or replace a published release tag.
Publish a new version when a released artifact needs a correction.

## Semantic Versioning

IAM Atlas follows [Semantic Versioning 2.0.0](https://semver.org/).
Git tags include the conventional `v` prefix, but the SemVer value does not.

```text
Git tag:        v0.1.0-alpha.1
SemVer value:  0.1.0-alpha.1
```

The release workflow accepts stable tags and the prerelease channels `alpha`, `beta`, and `rc`.
Build metadata is not supported in IAM Atlas release tags because Docker image tags do not preserve `+` cleanly.

Accepted release tags include:

```text
v0.1.0-alpha.1
v0.1.0-beta.1
v0.1.0-rc.1
v0.1.0
v1.0.0
```

Rejected release tags include:

```text
0.1.0-alpha.1
v0.01.0
v0.1.0-alpha.01
v0.1.0-dev.1
v1.0.0+build.1
```

The versioned release surface is:

- user-visible application behavior;
- taxonomy JSON import and export compatibility;
- bundled canonical taxonomy data compatibility;
- the Docker run interface;
- static web route behavior for `/` and `/taxonomy`.

For releases:

- increment the patch version for compatible fixes;
- increment the minor version for new user-visible capabilities or compatibility-relevant changes;
- keep the major version at `0` until IAM Atlas is ready to declare a stable public release surface;
- increment the prerelease number for each prerelease of the same base version.

## Current Alpha Policy

IAM Atlas currently expects alpha prerelease tags until the maintainer declares a stable release surface.
Use tags such as `v0.1.0-alpha.N` for the current release line.
The generic release workflow also supports future `beta`, `rc`, and stable releases.

During each release PR, update `frontend/package.json` so its `version` field equals the SemVer value without the `v`
prefix.
The release workflow fails when the tag version and package version do not match.

## Prepare A Release

Start from an up-to-date `dev` branch.
Open a release PR from `dev` to `main` after the integrated work is ready for release.

Before merging the release PR:

1. Confirm the intended SemVer value.
2. Update `frontend/package.json` to that SemVer value.
3. Review the release surface for compatibility changes.
4. Run the frontend verification checks.
5. Review the release-note template output for accuracy and secret safety.
6. Confirm any required secret-scanner license is configured as a GitHub Actions secret.
7. Confirm that the release image contains nothing private, because the package is public.

After the release PR merges to `main`, create an annotated tag on the release commit.

```sh
git switch main
git pull --ff-only
git tag -a v0.1.0-alpha.2 -m "Release version 0.1.0-alpha.2"
git push origin v0.1.0-alpha.2
```

The tag push starts the release workflow.
The workflow publishes the Docker image only after version validation, frontend verification, secret scanning, and
Docker build checks pass.
Docker build checks are configured to fail on warnings, including likely secret misuse in Dockerfile `ARG` or `ENV`
instructions.

## Release Artifacts

An IAM Atlas release provides:

- a GitHub Release;
- a Git tag on `main`;
- a public GHCR Docker image;
- controlled release notes with the image digest and run command.

The release does not attach a static `dist` archive.
The release workflow publishes `latest` only for stable `v1.0.0` or later releases.
The release image is a multi-platform Linux image for `linux/amd64` and `linux/arm64`.
Apple Silicon machines use the native `linux/arm64` image variant.
Windows users should run the Linux image through Docker Desktop with Linux containers enabled.
IAM Atlas does not publish a native Windows container image.

The image contains `LICENSE`, `NOTICE`, and the licenses of the bundled npm packages in `third-party-licenses.txt`.
The container serves them at the same paths.

GitHub Container Registry may show `unknown/unknown` entries for the package.
Those entries are expected SBOM and provenance attestation manifests from Docker Buildx.
They are release metadata, not runnable container images.

Image tags use this shape:

```text
ghcr.io/<owner>/iam-atlas:<semver>
ghcr.io/<owner>/iam-atlas:sha-<short-sha>
ghcr.io/<owner>/iam-atlas:alpha
```

Prereleases also publish the channel tag `alpha`, `beta`, or `rc`.
Stable releases publish `stable`.
Stable releases with major version `1` or higher also publish `latest`.

Pinned GitHub Actions and Docker base-image digests are maintained through tracked Dependabot version-update pull
requests.
Review those pull requests before merge because they affect the release chain.
Dependabot does not cover the Gitleaks image in the release workflow, so update its version and digest by hand.
Release notes are rendered from a tracked template and explicit workflow values.
Do not generate release notes from logs, environment dumps, or arbitrary command output.

Run a release image with:

```sh
docker run --rm -p 8080:8080 ghcr.io/<owner>/iam-atlas:0.1.0-alpha.2
```

The app is available at `http://localhost:8080`.
The container exposes `http://localhost:8080/healthz` for a simple runtime health check.

## Secret And Privacy Checks

Release artifacts must not publish secrets, passwords, tokens, private keys, `.env` files, local logs, test reports,
local paths, hostnames, or private notes.

Before publishing, the release workflow scans the full Git history, including merge commits, with Gitleaks.
It stops when Gitleaks finds a secret or cannot read the entire history.
It also keeps the Docker build context restrictive so repository docs, Git history, local reports, caches, and
secret-like file names are not sent to the Docker builder.
Do not put tokens in source files, Docker build arguments, Docker image labels, or release notes.

Before publishing a release, review:

- release notes for secret-like values and private local information;
- `.dockerignore` coverage for local files, logs, reports, `.env*`, `.git`, and credential-like names;
- Dockerfile instructions for accidental `ARG` or `ENV` secrets;
- GitHub secret scanning and push-protection alerts.

Do not approve a push-protection bypass on a release-prep branch unless the finding is confirmed as a false positive
and the review records that decision.

Keep the GitHub Container Registry package public, so that anyone can pull the release image.
Do not create a repository secret named `GITHUB_TOKEN`.
GitHub provides `GITHUB_TOKEN` automatically to workflow runs.
The release workflow uses that automatic token for GHCR publishing and GitHub Release creation.
Do not manually pre-create the GHCR package before the first release workflow publish.

## Post-Release Checks

After the release workflow completes:

1. Confirm the GitHub Release prerelease/latest state matches the SemVer tag.
2. Confirm the release notes include the SemVer value, tag, commit SHA, platforms, image digest, pull command, and run
   command.
3. Confirm the GHCR package is public.
4. Confirm the package contains `linux/amd64` and `linux/arm64` image variants.
5. Pull the published image by digest.
6. Run the container and verify `/`, `/taxonomy`, `/healthz`, `/LICENSE`, `/NOTICE`, and
   `/third-party-licenses.txt`.

If a release is wrong, do not edit the published tag or overwrite the image tag.
Document the problem in the release notes when useful, then publish a corrected version with the next release number.
