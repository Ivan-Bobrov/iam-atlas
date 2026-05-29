# Feature Specifications

> [!NOTE]
> Feature specifications define intended product behavior.
> Their `Scope` and `Constraints` sections are normative requirement sections, not task lists or implementation status
> reports.

Feature specifications describe observable requirements, restrictions, and quality alignment for IAM Atlas features.
Read them before changing user-visible behavior.

## Writing Feature Specifications

Use the [feature documentation template](xxx-feat-00-feature-documentation-template.md) when adding a new feature
specification.
Write `Scope` bullets as capabilities the system must provide.
Write `Constraints` bullets as restrictions, unsupported cases, or invalid states the system must prevent.
Use plain bullets rather than task-list checkboxes because these sections define behavior rather than completion status.

Implementation status belongs in tests, source code, audit results, and change history.
Do not use feature specifications as release checklists.

## Ownership Boundaries

Feature specifications should own user-visible behavior and product constraints.
Architecture documents should own frontend responsibility boundaries and implementation structure.
Tests should own executable verification of the documented behavior.

Use [known limitations and extension points](limitations-and-extension-points.md) when a boundary affects several
features or represents a deliberate future extension area.

## Reading Guidance

Read the [Home feature](home/home-feat-01-present-iam-atlas-overview.md) when a change affects the read-only
introduction route or entry into the taxonomy workspace.
Read [Taxonomy Features](taxonomy/README.md) when a change depends on taxonomy schema, creation, navigation,
modification, deletion, or JSON exchange behavior.
Use architecture and schema documents only when a requirement depends on data shape, persistence, layout, or frontend
responsibility boundaries.
