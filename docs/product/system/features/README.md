# Feature Specifications

> [!NOTE]
> This map owns feature-specification navigation and authoring rules.
> Keep it focused on feature ownership and spec conventions, not implementation status.

Feature specifications are normative.
They are not release checklists and do not record implementation status.

## Authoring Rules

Use the feature-spec format in the [Documentation Style Guide](../../../process/documentation-style-guide.md).
Write requirements as observable system behavior.
Write constraints as restrictions, invalid states, or unsupported behavior.
Use stable identifiers when discussing a specific requirement, constraint, or quality scenario in reviews or tests.

Do not repeat schema rules in every taxonomy feature.
Link to the owning schema or architecture document when a feature depends on data shape, persistence, search derivation,
or graph rendering.

## Feature Areas

- [Home Overview](home/home-feat-01-present-iam-atlas-overview.md) owns the read-only application entry route.
- [Taxonomy Features](taxonomy/README.md) owns taxonomy schema, visualization, creation, modification, deletion, import,
  and export behavior.
- [Limitations and Extension Points](limitations-and-extension-points.md) records cross-feature boundaries and
  extension points.
