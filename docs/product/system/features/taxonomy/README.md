# Taxonomy Features

> [!NOTE]
> This reading guide owns taxonomy feature navigation and reading order.
> Update it when taxonomy feature specs are added, removed, renamed, or reordered.

Taxonomy work usually crosses data shape, hierarchy behavior, local persistence, graph rendering, and JSON exchange.
Read the schema first when a change depends on node fields, hierarchy validity, root rules, or exchange shape.

## Reading Order

1. [Taxonomy Node Schema](taxonomy-node-schema.md) for node fields, bundle fields, and hierarchy invariants.
2. [Create Nodes](tax-feat-01-create-nodes.md) for adding valid nodes under valid parents.
3. [Visualize and Navigate the Taxonomy](tax-feat-02-visualize-and-navigate-the-taxonomy.md) for hierarchy display,
   selection, detail panels, breadcrumbs, search, and sidebar behavior.
4. [Modify Nodes](tax-feat-03-modify-nodes.md) for metadata editing and structural moves.
5. [Delete Nodes](tax-feat-04-delete-nodes.md) for controlled non-root deletion.
6. [Import and Export Taxonomy JSON](tax-feat-05-import-and-export-taxonomy-json.md) for public JSON exchange.

Use [Limitations and Extension Points](../limitations-and-extension-points.md) for boundaries that span several
taxonomy workflows.
Use [Frontend Architecture](../../frontend/architecture/frontend-architecture.md) for data flow, persistence, derived
structures, graph layout, and render-safety decisions.
