# Taxonomy Node Schema

> [!NOTE]
> This reference owns the public taxonomy JSON bundle contract and canonical node field rules.
> Link to executable type and validation sources instead of duplicating runtime validation logic here.

The executable sources below define the TypeScript shape, runtime validation, and source-managed example data.

- [taxonomy-node.ts](../../../../../frontend/src/features/taxonomy/model/taxonomy-node.ts)
- [taxonomy-runtime-validation.ts](../../../../../frontend/src/features/taxonomy/data/taxonomy-runtime-validation.ts)
- [canonical-taxonomy.json](../../../../../frontend/src/features/taxonomy/data/canonical-taxonomy.json)

## Schema Version

The current taxonomy node schema version is `1`.
The schema version belongs to taxonomy bundle or snapshot metadata, not to individual node records.

A future change must define a migration rule here when it changes required fields, field meanings, validation rules, or
stored data compatibility.
Backward-compatible clarification changes do not require a schema version change.

Migration rules:

- Earlier versions accepted every absolute source URL, such as `doi:...` or `urn:...`.
  A stored local snapshot with such a URL still loads and stays unchanged, but the app does not show the URL as a link.
  The user has to correct the URL when editing the node, and before importing an exported copy.

## Canonical Bundle

The public import and export format wraps flat taxonomy node records in a canonical taxonomy JSON bundle.
The bundle is distinct from the internal IndexedDB snapshot shape used by local persistence.

| Field | Required | Rule |
|-------|----------|------|
| `format` | Yes | Must identify the IAM Atlas canonical taxonomy bundle format. |
| `formatVersion` | Yes | Must match the supported bundle envelope version. |
| `taxonomy.schemaVersion` | Yes | Must match the supported taxonomy node schema version. |
| `taxonomy.revision` | Yes | Identifies the canonical or exported local taxonomy revision. |
| `taxonomy.rootNodeId` | Yes | Must match the `id` of the single root node. |
| `taxonomy.updatedAt` | Yes | Identifies when the bundle data was updated. |
| `taxonomy.nodes` | Yes | Contains flat canonical taxonomy node records. |

The bundle must not include browser-storage metadata or derived UI state.
Search state, graph layout positions, visible tree indexes, selected nodes, IndexedDB keys, canonical fingerprints, and
other adapter-specific fields are outside the public JSON exchange format.

## Node Fields

The taxonomy is stored as flat node records.
Hierarchy is expressed through `id` and `parentId`, not nested child arrays.

| Field | Required | Mutable | Rule |
|-------|----------|---------|------|
| `id` | Yes | No | System-generated, globally unique node identifier. |
| `parentId` | Yes | Structural move only | Parent node identifier, or `null` for the root node. |
| `shortLabel` | Yes | Yes | Globally unique concise label used for hierarchy display, sorting, and search. |
| `fullLabel` | Yes | Yes | Globally unique full human-readable label used for detail display and search. |
| `description` | Yes | Yes | Brief explanation of the IAM concept represented by the node. |
| `anchorSource` | Yes | Yes | Primary source that justifies the node's inclusion and placement. |
| `supportingSources` | Yes | Yes | Additional source references, represented as an empty array when none exist. |
| `notes` | No | Yes | Optional editorial notes, rationale, or source interpretation details. |

Every source object contains:

| Field | Required | Rule |
|-------|----------|------|
| `cite` | Yes | Human-readable citation. |
| `url` | Yes | Absolute source URL that starts with `http` or `https`. |

The form and imports follow this rule.

When a DOI is available, prefer its canonical `https://doi.org/...` URL form.

## Hierarchy Invariants

The taxonomy must contain exactly one root node.
The root node is identified by `parentId: null`.

Every non-root node must reference an existing parent node.
The taxonomy must not contain orphan nodes or parent-child cycles.

Node identifiers, required short labels, and required full labels must be unique.
Label uniqueness is validated case-insensitively after trimming.

Root-node creation, deletion, and reassignment are controlled by feature specifications.
Unless a separate root-management feature is introduced, the root node is created automatically, cannot be deleted, and
cannot be reassigned to another parent.

## Derived Parent Location Editing

A user-facing editing workflow may represent the target parent as a derived hierarchy location rather than as
`parentId` itself.
When a structural move is submitted, that location resolves to the `parentId` of the selected parent node.
The derived parent location is not stored as a canonical taxonomy node field.

## Minimal Node Fragment

This fragment illustrates the field shape.
Use [canonical-taxonomy.json](../../../../../frontend/src/features/taxonomy/data/canonical-taxonomy.json) for complete
source-managed taxonomy data.

```json
{
  "id": "n-000123",
  "parentId": "n-000001",
  "shortLabel": "RBAC",
  "fullLabel": "Role-Based Access Control",
  "description": "Access control model based on roles assigned to users.",
  "anchorSource": {
    "cite": "Sandhu et al., 1996",
    "url": "https://doi.org/10.1109/1.485845"
  },
  "supportingSources": [],
  "notes": "Original source terminology differs from the taxonomy label."
}
```
