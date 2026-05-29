# Feature Specifications

> [!NOTE]
> Feature specifications define intended product behavior.
> Their `Scope` and `Constraints` sections are normative requirement sections, not task lists or implementation status
> reports.

Feature specifications describe observable requirements, restrictions, and quality alignment for IAM Atlas features.
Read them before changing user-visible behavior.
Implementation status belongs in tests, source code, audit results, and change history, not in task-list checkboxes
inside feature requirements.

## Feature Areas

- [Home Overview](home/home-feat-01-present-iam-atlas-overview.md) covers the read-only introduction route and entry
  point into the taxonomy workspace.
- [Taxonomy Features](taxonomy/) covers taxonomy schema, creation, navigation, modification, deletion, and JSON
  exchange behavior.

## Supporting References

- [Feature Documentation Template](xxx-feat-00-feature-documentation-template.md) gives the expected feature
  specification structure.
- [Known Limitations And Extension Points](limitations-and-extension-points.md) gathers product boundaries and future
  extension areas.

## Reading Guidance

Treat feature documents as product requirements.
Use the linked architecture and schema documents when a requirement depends on data shape, persistence, layout, or
frontend responsibility boundaries.
