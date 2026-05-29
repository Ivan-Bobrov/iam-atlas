# Taxonomy Features

> [!NOTE]
> This index lists the taxonomy schema and feature specifications in their recommended reading order.

The taxonomy feature area defines how IAM Atlas stores, displays, changes, and exchanges taxonomy data.
Read the schema first when a change depends on node fields, hierarchy rules, or JSON exchange shape.

## Reading Path

- [Taxonomy Node Schema](taxonomy-node-schema.md) records the canonical node fields, hierarchy rules, and canonical
  JSON bundle fields.
- [TAX-FEAT-01: Create Nodes](tax-feat-01-create-nodes.md) covers node creation.
- [TAX-FEAT-02: Visualize And Navigate The Taxonomy](tax-feat-02-visualize-and-navigate-the-taxonomy.md) covers
  hierarchy display, navigation, detail panels, breadcrumbs, and search behavior.
- [TAX-FEAT-03: Modify Nodes](tax-feat-03-modify-nodes.md) covers metadata editing and structural moves.
- [TAX-FEAT-04: Delete Nodes](tax-feat-04-delete-nodes.md) covers controlled node and subtree deletion.
- [TAX-FEAT-05: Import And Export Taxonomy JSON](tax-feat-05-import-and-export-taxonomy-json.md) covers canonical JSON
  exchange.

## Related References

- [Known Limitations And Extension Points](../limitations-and-extension-points.md) summarizes taxonomy boundaries and
  future extension areas.
- [Frontend Architecture](../../frontend/architecture/frontend-architecture.md) explains the frontend data flow,
  persistence boundary, derived structures, graph layout, and search model.
