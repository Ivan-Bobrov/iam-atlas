# Taxonomy Node Schema

> [!NOTE]
> This document defines the canonical taxonomy node record used by IAM Atlas.
> Feature specifications reference this schema when they need required node information.

The taxonomy is stored as flat node records.
Hierarchy is expressed through `id` and `parentId` values rather than nested child arrays.
Derived structures such as hierarchy indexes, visible trees, search results, graph nodes, and layout positions are not
part of the canonical node record.

## Schema Version

The current taxonomy node schema version is `1`.
The schema version belongs to taxonomy bundle or snapshot metadata, not to each individual node record.

A future change must define a migration rule here when it changes required fields, field meanings, validation rules, or
stored data compatibility.
Backward-compatible clarification changes do not require a schema version change.

## Canonical Taxonomy JSON Bundle Fields

The public import and export format wraps flat taxonomy node records in a canonical taxonomy JSON bundle.
The bundle is the exchange format for review and source-managed canonical taxonomy data.
It is distinct from the internal IndexedDB snapshot shape used by the current local persistence adapter.

- `format`
    - Required string identifying the bundle format.
    - The supported value is `iam-atlas-canonical-taxonomy`.
- `formatVersion`
    - Required number identifying the version of the bundle envelope.
    - The supported value is `1`.
- `taxonomy.schemaVersion`
    - Required number identifying the taxonomy node schema version used by `taxonomy.nodes`.
    - The supported value is `1`.
- `taxonomy.revision`
    - Required string identifying the canonical taxonomy revision represented by the bundle.
    - Exported local taxonomy data may use a generated or user-visible revision value until it is promoted to bundled
      canonical data.
- `taxonomy.rootNodeId`
    - Required string identifying the single root node in `taxonomy.nodes`.
    - This value must match the `id` of the node whose `parentId` is `null`.
- `taxonomy.updatedAt`
    - Required string identifying when the taxonomy bundle was last updated.
    - The value should use an ISO 8601 timestamp.
- `taxonomy.nodes`
    - Required array containing the flat canonical taxonomy node records.
    - Every node in the array must follow the taxonomy node JSON schema and field rules in this document.

Imported and exported taxonomy bundles must preserve the hierarchy rules defined here.
The taxonomy must contain exactly one root node, every non-root node must reference an existing parent, and the records
must not contain parent-child cycles, orphan nodes, duplicate node identifiers, or duplicate required labels.
The same node schema and hierarchy rules apply when the application loads bundled canonical taxonomy data or persisted
active snapshot records from local storage.

The bundle does not include derived UI state or browser-storage metadata.
Search state, graph layout positions, visible tree indexes, selected nodes, IndexedDB keys, canonical fingerprints, and
other adapter-specific fields are outside the public JSON exchange format.

## Taxonomy Node JSON Schema

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "TaxonomyNode",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "id",
    "parentId",
    "shortLabel",
    "fullLabel",
    "description",
    "anchorSource",
    "supportingSources"
  ],
  "properties": {
    "id": {
      "type": "string",
      "minLength": 1,
      "description": "System-generated, globally unique, immutable node identifier."
    },
    "parentId": {
      "type": [
        "string",
        "null"
      ],
      "description": "Identifier of the parent node, or null for the root node."
    },
    "shortLabel": {
      "type": "string",
      "minLength": 1,
      "description": "Globally unique concise display label shown in the hierarchy."
    },
    "fullLabel": {
      "type": "string",
      "minLength": 1,
      "description": "Globally unique full human-readable node label."
    },
    "description": {
      "type": "string",
      "minLength": 1,
      "description": "Brief concept description."
    },
    "anchorSource": {
      "$ref": "#/$defs/source",
      "description": "Primary source justifying the node."
    },
    "supportingSources": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/source"
      },
      "description": "Additional supporting references."
    },
    "notes": {
      "type": "string",
      "description": "Optional editorial note or rationale."
    }
  },
  "$defs": {
    "source": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "cite",
        "url"
      ],
      "properties": {
        "cite": {
          "type": "string",
          "minLength": 1,
          "description": "Human-readable citation."
        },
        "url": {
          "type": "string",
          "format": "uri",
          "description": "Absolute source URL."
        }
      }
    }
  }
}
```

## Field Rules

- `id`
    - Required, globally unique, and immutable.
    - Generated by the system and stable for the lifetime of the node.
- `parentId`
    - Required, not unique, and mutable only through a structural move.
    - Uses `null` only for the root node; otherwise references an existing node.
- `shortLabel`
    - Required, globally unique, and mutable.
    - Used as the concise label for hierarchy display, sorting, and search.
- `fullLabel`
    - Required, globally unique, and mutable.
    - Used as the full human-readable node label for detail display and search.
- `description`
    - Required, not unique, and mutable.
    - Briefly explains the IAM concept represented by the node.
- `anchorSource`
    - Required, not unique, and mutable.
    - Provides the primary source that justifies the node's inclusion and placement.
- `supportingSources`
    - Required, not unique, and mutable.
    - Contains additional source references.
    - Use an empty array when no supporting sources exist.
- `notes`
    - Optional, not unique, and mutable.
    - Contains editorial notes, rationale, or source interpretation details.

Mutable fields must still satisfy validation rules after every change.
Changing `parentId` is a structural move, not ordinary metadata editing.

## Derived Parent Location Editing

A user-facing editing workflow may represent the target parent as a derived hierarchy location rather than as
`parentId` itself.
When a structural move is submitted, that location resolves to the `parentId` of the selected parent node.
The derived parent location is not stored as a canonical taxonomy node field.

## Root Node Rules

Exactly one taxonomy node is the root node.
The root node is identified by `parentId: null`.

Every non-root node must reference an existing parent node.
The taxonomy must not contain orphan nodes or parent-child cycles.

Root-node creation, deletion, and reassignment are controlled by feature specifications.
Unless a separate root-management feature is introduced, the root node is created automatically, cannot be deleted, and
cannot be reassigned to another parent.

## Source URL Rules

Every source object contains a `cite` value and a `url` value.
The `cite` value is a human-readable citation.
The `url` value is an absolute URL that identifies the source location.

Source URLs should be stable enough to support later review.
When a DOI is available, prefer its canonical `https://doi.org/...` URL form.

## Example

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
  "supportingSources": [
    {
      "cite": "Doe et al., 2020",
      "url": "https://doi.org/10.1109/2.485845"
    }
  ],
  "notes": "Original term in the source differs slightly from the label used in the taxonomy."
}
```
