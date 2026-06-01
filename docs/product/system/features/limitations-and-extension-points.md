# Limitations and Extension Points

> [!NOTE]
> This reference owns product-facing boundaries that span multiple IAM Atlas features.
> Update it when a deliberate limitation moves, an extension area becomes active work, or a cross-feature boundary
> changes.

IAM Atlas is intentionally scoped as a local, research-oriented taxonomy application.
These boundaries make that scope explicit and give future work clear extension points.

## Home Is Read-Only

The [Home overview feature](home/home-feat-01-present-iam-atlas-overview.md) introduces IAM Atlas and links users to the
Taxonomy route.
It must not create, modify, delete, persist, or otherwise mutate taxonomy data.

The Home taxonomy preview is not the canonical taxonomy visualization.
Detailed taxonomy behavior belongs in the taxonomy feature specifications.

## Root Management Is Not a Separate Feature

The taxonomy has exactly one root node.
The root is created automatically, cannot be deleted, and cannot be reassigned to another parent unless a separate
root-management feature is introduced.

Root rules are owned by the [taxonomy node schema](taxonomy/taxonomy-node-schema.md) and the create, modify, and delete
feature specifications.

## Editing Uses the Active Local Snapshot

Create, modify, and delete workflows operate on the active local taxonomy snapshot.
They do not write taxonomy JSON files and do not perform full-taxonomy exchange.

Creation requires a valid parent.
Modification may update editable node information and move a node to a valid parent.
Deletion removes the selected non-root node and its descendants.

Editing workflows must not create cycles, orphan nodes, duplicate identifiers, or invalid hierarchy state.

## JSON Exchange Is Full-Bundle Only

Import and export support JSON only.
The public exchange format is the canonical taxonomy JSON bundle defined by the
[taxonomy node schema](taxonomy/taxonomy-node-schema.md).
It is not the internal IndexedDB snapshot shape.

Exports omit browser-storage metadata and derived UI state.
Imports replace the active local taxonomy content after validation.
They do not merge, partially import, or reconcile individual nodes.

Raw IndexedDB backup and restore, CSV export, merge import, partial-node import, and remote synchronization are outside
import and export.

Promoting an exported JSON file into bundled canonical taxonomy data remains a maintainer review decision.
Importing or exporting through the application must not modify the bundled canonical taxonomy JSON file in the source
tree.

## Persistence Uses Complete Snapshots

The frontend stores the active taxonomy as a complete local snapshot.
That choice supports whole-hierarchy validation and protects customized local data from silent canonical updates.

Per-node IndexedDB records are deferred.
Reconsider that boundary only if IAM Atlas needs partial loading, storage-level indexes, persistent history,
collaboration, or merge workflows.

The persistence boundary is explained in [Frontend Architecture](../frontend/architecture/frontend-architecture.md).

## Synchronization, History, and Collaboration Are Deferred

Backend synchronization, migrations, persistent history, collaboration, and merge workflows are extension areas.
IAM Atlas remains local-first and does not require remote infrastructure.

Future work should preserve the distinction between canonical taxonomy data, browser-storage metadata, derived UI
state, and public JSON exchange.

## Search Is Literal and Text-Oriented

User-facing taxonomy search matches human-readable stored node content.
It excludes structural identifiers such as `id` and `parentId`.

Search does not apply fuzzy matching, relevance ranking, tokenization, stemming, semantic expansion, or a persisted
search index.
Detailed search requirements belong to
[Visualize and Navigate the Taxonomy](taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md).

## Layout Is a Stable Mirrored Outline Layout

The taxonomy canvas uses a deterministic mirrored outline layout for the visible hierarchy.
The root remains centered while sorted root branches split across the left and right sides.
Descendants stack vertically within each side and indent outward by depth.
This local layout keeps broad sibling groups reviewable without turning the canvas into a wide horizontal spread.

Dagre and ELK remain alternatives if IAM Atlas needs mixed node dimensions, non-tree cross-links, compound graphs,
ports, advanced edge routing, or a more general diagramming model.
The selected layout decision is documented in
[Layout Algorithm Decision](../frontend/architecture/layout-algorithm-decision.md).
