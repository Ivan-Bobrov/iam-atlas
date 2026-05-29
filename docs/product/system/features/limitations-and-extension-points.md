# Limitations And Extension Points

> [!NOTE]
> This document summarizes product-facing limitations and future extension points.
> Feature and architecture documents remain the source for detailed behavior.

IAM Atlas is intentionally scoped as a local, research-oriented taxonomy application.
The boundaries below make that scope explicit so future changes can extend the system deliberately.

## Home Read-Only Boundary

The [Home overview feature](home/home-feat-01-present-iam-atlas-overview.md) is an orientation route.
It introduces IAM Atlas, presents static overview content, and links users to the Taxonomy route.

The Home page must not create, modify, delete, persist, or otherwise mutate taxonomy data.
Its taxonomy preview is not the canonical taxonomy visualization.
The taxonomy feature specifications own detailed taxonomy behavior.

## Taxonomy Root Management

The taxonomy has exactly one root node.
The root is created automatically, cannot be deleted, and cannot be reassigned to another parent unless a separate
root-management feature is introduced.

Root behavior is owned by the [taxonomy node schema](taxonomy/taxonomy-node-schema.md),
[create-node feature](taxonomy/tax-feat-01-create-nodes.md),
[modify-node feature](taxonomy/tax-feat-03-modify-nodes.md), and
[delete-node feature](taxonomy/tax-feat-04-delete-nodes.md).

## Node Editing Boundaries

Create, modify, and delete workflows work on the active local taxonomy snapshot.
They do not write taxonomy JSON files and do not perform full-taxonomy JSON exchange.

Creation requires a valid parent unless a separate root-management feature is introduced.
Modification may update editable node information and move a node to a valid parent, but it must not create cycles,
orphan nodes, or invalid hierarchy state.
Deletion removes the selected non-root node together with its descendants.

Detailed editing behavior is owned by the [create-node](taxonomy/tax-feat-01-create-nodes.md),
[modify-node](taxonomy/tax-feat-03-modify-nodes.md), and [delete-node](taxonomy/tax-feat-04-delete-nodes.md) feature
specifications.

## JSON Exchange Boundaries

Import and export support JSON only.
The public exchange format is the canonical taxonomy JSON bundle defined by the
[taxonomy node schema](taxonomy/taxonomy-node-schema.md).
It is not the internal IndexedDB snapshot shape.

Exports omit IndexedDB-only fields and derived UI state.
Imports replace the active local taxonomy content after validation instead of merging, partially importing, or
reconciling individual nodes.
Raw IndexedDB backup and restore, CSV export, merge import, partial-node import, and remote synchronization are outside
[the import and export feature](taxonomy/tax-feat-05-import-and-export-taxonomy-json.md).

Promoting an exported JSON file into bundled canonical taxonomy data remains a maintainer review decision.
Importing or exporting through the application must not modify the bundled canonical taxonomy JSON file in the source
tree.

## Local Snapshot Persistence

The frontend stores the active taxonomy as a complete local snapshot.
This supports validation of the whole hierarchy and keeps local data preservation ahead of silent canonical updates.

The architecture intentionally defers per-node IndexedDB records.
That extension point should be reconsidered only if IAM Atlas grows enough to need partial loading, larger
storage-level indexes, persistent history, collaboration, or merge workflows.

The frontend architecture explains this boundary in
[persistence boundary](../frontend/architecture/frontend-architecture.md#persistence-boundary).

## Deferred Synchronization, History, And Collaboration

Backend synchronization, migrations, persistent history, collaboration, and merge workflows are future extension areas.
The product remains local-first and does not require remote infrastructure.

Future work in these areas should preserve the separation between canonical taxonomy data, browser-storage metadata,
derived UI state, and public JSON exchange.
The frontend architecture describes that boundary in
[Taxonomy Data Flow And Rendering](../frontend/architecture/frontend-architecture.md#taxonomy-data-flow-and-rendering).

## Search Behavior Limits

User-facing taxonomy search is text-oriented and predictable.
It matches human-readable stored node content and excludes structural identifiers such as `id` and `parentId`.

Search does not apply fuzzy matching, relevance ranking, tokenization, stemming, or semantic expansion.
Search also does not persist a separate search index.
These boundaries are owned by
[TAX-FEAT-02](taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md) and the frontend architecture
[visibility and search behavior](../frontend/architecture/frontend-architecture.md#visibility-and-search-behavior).

## Layout Extension Points

The taxonomy canvas uses a deterministic tree layout for the visible hierarchy.
This keeps the rooted taxonomy stable and reviewable.

The frontend architecture identifies Dagre and ELK as future layout alternatives if IAM Atlas later needs mixed node
dimensions, non-tree cross-links, compound graphs, ports, edge routing, or a more general diagramming model.
Those alternatives are documented in
[layout algorithm selection](../frontend/architecture/frontend-architecture.md#layout-algorithm-selection).
