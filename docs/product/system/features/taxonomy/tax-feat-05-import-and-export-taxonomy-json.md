# TAX-FEAT-05: Import and Export Taxonomy JSON

Users exchange the active taxonomy as a canonical JSON bundle.
Import and export connect the local IndexedDB-backed working snapshot with reviewable source-managed taxonomy data.
They do not expose IndexedDB storage details as the exchange format.

## Requirements

- **TAX-FEAT-05-REQ-01:** The system shall allow the user to export the active local taxonomy as a JSON file.
- **TAX-FEAT-05-REQ-02:** The exported file shall use the canonical JSON bundle contract defined by the
  [Taxonomy Node Schema](taxonomy-node-schema.md).
- **TAX-FEAT-05-REQ-03:** The exported file shall include current active flat node records and review metadata.
- **TAX-FEAT-05-REQ-04:** The system shall allow the user to import a supported canonical taxonomy JSON bundle.
- **TAX-FEAT-05-REQ-05:** A valid import shall replace the active local taxonomy content with imported node records.
- **TAX-FEAT-05-REQ-06:** A valid import shall save the imported `taxonomy.schemaVersion` and `taxonomy.updatedAt`
  values in the active local snapshot.
- **TAX-FEAT-05-REQ-07:** A valid import shall refresh visible hierarchy, search behavior, sidebars, and graph view
  from imported taxonomy data.
- **TAX-FEAT-05-REQ-08:** After import refresh, the graph view shall be fit and centered.
- **TAX-FEAT-05-REQ-09:** The system shall confirm successful import and export through visible feedback.
- **TAX-FEAT-05-REQ-10:** If import or export fails, the system shall inform the user that the operation was not
  completed.
- **TAX-FEAT-05-REQ-11:** Exporting the unchanged canonical taxonomy shall produce a file that is identical to
  `canonical-taxonomy.json`, including the order of its fields.

## Constraints

- **TAX-FEAT-05-CON-01:** Import and export shall support JSON only.
- **TAX-FEAT-05-CON-02:** Exported files shall use the canonical taxonomy JSON bundle format, not the raw IndexedDB
  `TaxonomySnapshot` shape.
- **TAX-FEAT-05-CON-03:** Exported files shall omit IndexedDB-only metadata fields.
- **TAX-FEAT-05-CON-04:** Imported files shall be accepted only when they use the supported canonical taxonomy JSON
  bundle format.
- **TAX-FEAT-05-CON-05:** Import shall validate bundle metadata and all node records before replacing active local
  taxonomy content.
- **TAX-FEAT-05-CON-06:** Import shall validate exactly one root node, matching `taxonomy.rootNodeId`, existing parent
  references, no cycles, unique node identifiers, and unique required labels.
- **TAX-FEAT-05-CON-07:** Import shall be a full active taxonomy content replacement.
- **TAX-FEAT-05-CON-08:** Import shall not merge imported nodes into the current taxonomy or partially import a subset
  of nodes.
- **TAX-FEAT-05-CON-09:** Import shall preserve IndexedDB-only base canonical metadata, including
  `baseCanonicalFingerprint` and `baseCanonicalRevision`.
- **TAX-FEAT-05-CON-10:** If import validation or persistence fails, the system shall preserve the existing active
  local snapshot.
- **TAX-FEAT-05-CON-11:** Import and export shall omit derived UI state and derived structures.
- **TAX-FEAT-05-CON-12:** Importing or exporting through the application shall not modify the bundled canonical
  taxonomy JSON file in the source tree.
- **TAX-FEAT-05-CON-13:** Raw IndexedDB backup and restore, CSV export, merge import, partial-node import, and remote
  synchronization are outside import and export.

## Quality Scenarios

### TAX-FEAT-05-QS-REL-01: Export and Reimport Preserve Taxonomy

- **Stimulus:** The user exports the active taxonomy and later imports the exported JSON bundle.
- **Environment:** The taxonomy is loaded, valid, and backed by available local storage.
- **Response:** The system writes a supported bundle, validates it on import, replaces local taxonomy content, and
  derives the workspace view from imported records.
- **Measure:** After import, the active taxonomy contains the exported node records with no orphan nodes, cycles, or
  duplicated identifiers.

### TAX-FEAT-05-QS-REL-02: Failed Import Preserves Existing Snapshot

- **Stimulus:** The user imports syntactically valid JSON that fails taxonomy validation.
- **Environment:** The active local snapshot is valid before import.
- **Response:** The system rejects the file, does not replace the active snapshot, and informs the user.
- **Measure:** After the failed import, active taxonomy records and hierarchy match the pre-import state.

### TAX-FEAT-05-QS-PER-01: Import and Refresh Promptly

- **Stimulus:** The user imports a valid canonical taxonomy JSON bundle containing 1,000 nodes.
- **Environment:** IndexedDB is available and the taxonomy workspace is open.
- **Response:** The system validates the bundle, replaces active local taxonomy content, and refreshes workspace state.
- **Measure:** Validation, replacement, and workspace refresh complete within 500 ms after file selection.

## Related Sources

- [Taxonomy Node Schema](taxonomy-node-schema.md)
- [Limitations and Extension Points](../limitations-and-extension-points.md)
- [Frontend Architecture](../../frontend/architecture/frontend-architecture.md)
