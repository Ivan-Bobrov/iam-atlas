## IAM Atlas {{SEMVER}}

{{RELEASE_DESCRIPTION}}
{{RELEASE_MATURITY}}

- Version: {{SEMVER}}
- Git tag: {{TAG_NAME}}
- Commit: {{RELEASE_COMMIT}}
- Platforms: {{PLATFORMS}}
- Container image: {{IMAGE_TAG}}
- Container digest: {{IMAGE_BY_DIGEST}}

Pull the published image:

```sh
docker pull {{IMAGE_BY_DIGEST}}
```

Run the release image:

```sh
docker run --rm -p 8080:8080 {{IMAGE_TAG}}
```

Open IAM Atlas locally:

```text
http://localhost:8080/
```

IAM Atlas stores taxonomy work in browser storage.
Export or back up active taxonomy data before switching between release versions.
