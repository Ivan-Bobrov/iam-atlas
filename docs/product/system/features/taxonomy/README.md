# Taxonomy Features

> [!NOTE]
> Taxonomy feature documents should be read schema first because all taxonomy behavior depends on the canonical node
> shape and hierarchy rules.

The taxonomy feature area defines how IAM Atlas stores, displays, changes, and exchanges taxonomy data.
Use these documents before changing taxonomy behavior, persistence validation, hierarchy rules, or public JSON exchange.

## Reading Sequence

Read [Taxonomy Node Schema](taxonomy-node-schema.md) first when a change depends on node fields, hierarchy validity,
root behavior, or canonical JSON bundle shape.
Then read the feature specification for the workflow being changed:

- [Create nodes](tax-feat-01-create-nodes.md) for adding valid nodes under valid parents.
- [Visualize and navigate](tax-feat-02-visualize-and-navigate-the-taxonomy.md) for hierarchy display, navigation,
  detail panels, breadcrumbs, search, and orientation behavior.
- [Modify nodes](tax-feat-03-modify-nodes.md) for metadata editing and structural moves.
- [Delete nodes](tax-feat-04-delete-nodes.md) for controlled deletion of non-root nodes and subtrees.
- [Import and export JSON](tax-feat-05-import-and-export-taxonomy-json.md) for public canonical JSON exchange.

## Maintenance Rules

Do not repeat schema rules inside each feature specification.
Link back to the schema when a feature depends on canonical fields, hierarchy validation, or JSON bundle structure.

Use [known limitations and extension points](../limitations-and-extension-points.md) when a taxonomy boundary affects
several workflows or describes a future capability.
Use [frontend architecture](../../frontend/architecture/frontend-architecture.md) when a taxonomy requirement depends
on data flow, persistence, derived structures, graph layout, or search implementation boundaries.
