# TAX-FEAT-05: Import and Export Taxonomy JSON

This feature enables users to exchange the active taxonomy as JSON so the taxonomy can be reviewed outside the local
browser state, shared with collaborators, or promoted by maintainers into canonical taxonomy data.
It connects the local IndexedDB-backed working snapshot with the public canonical taxonomy JSON bundle without exposing
IndexedDB storage details as the exchange format.

## Scope

- [x] The system shall allow the user to export the active local taxonomy as a JSON file.
- [x] The exported file shall use the canonical taxonomy JSON bundle fields and taxonomy node JSON schema defined in
  [`taxonomy-node-schema.md`](taxonomy-node-schema.md).
- [x] The exported file shall contain the current active flat taxonomy node records and the metadata required to review
  or promote the data as canonical taxonomy JSON.
- [x] The system shall allow the user to import a supported canonical taxonomy JSON bundle.
- [x] When a valid JSON bundle is imported, the system shall replace the active local taxonomy content with the
  imported taxonomy node records.
  The imported `taxonomy.schemaVersion` and `taxonomy.updatedAt` shall become the saved local snapshot values.
- [x] After a valid import, the system shall refresh the taxonomy workspace so the visible hierarchy, search behavior,
  sidebars, and graph view are derived from the imported taxonomy, and the graph view is fit and centered.
- [x] The system shall confirm successful export and import through visible system feedback.
- [x] If export or import fails, the system shall inform the user that the operation was not completed.

## Constraints

- [x] Import and export shall support JSON only.
- [x] Exported files shall use the canonical taxonomy JSON bundle format, not the raw IndexedDB `TaxonomySnapshot`
  storage shape.
- [x] Exported files shall not include IndexedDB-only fields such as `id: "active-local-taxonomy"`,
  `baseCanonicalFingerprint`, `baseCanonicalRevision`, or `nodesFingerprint`.
- [x] Imported files shall be accepted only when they use the supported canonical taxonomy JSON bundle format.
- [x] Import shall validate `format`, `formatVersion`, `taxonomy.revision`, `taxonomy.rootNodeId`,
  `taxonomy.schemaVersion`, `taxonomy.updatedAt`, and all node records before replacing the active local taxonomy
  content.
- [x] Import shall validate that the imported taxonomy contains exactly one root node, that `taxonomy.rootNodeId`
  identifies that root node, that every non-root node references an existing parent, that no parent-child cycles exist,
  and that node identifiers and required labels are unique.
- [x] Import shall be a full active taxonomy content replacement.
  The system shall not merge imported nodes into the current taxonomy or partially import a subset of nodes.
- [x] Import shall preserve existing IndexedDB-only base metadata fields, including `baseCanonicalFingerprint` and
  `baseCanonicalRevision`.
  The public bundle revision is validation and review metadata, and shall not be copied into
  `baseCanonicalRevision` during import.
- [x] If import validation or persistence fails, the system shall preserve the existing active local snapshot.
- [x] Import and export shall not include derived UI state or derived structures such as expanded nodes, selected nodes,
  search queries, search results, breadcrumb view models, visible tree indexes, graph layout positions, or React Flow
  view models.
- [x] Importing or exporting through the application shall not modify the bundled canonical taxonomy JSON file in the
  source tree.
  Promotion of an exported JSON file into bundled canonical data remains a maintainer review decision.
- [x] Raw IndexedDB backup and restore, CSV export, merge import, partial-node import, and remote synchronization are
  outside the scope of this feature.

## Quality Alignment

### Maintainability

This feature supports maintainability when the public JSON exchange contract is separated from the internal IndexedDB
snapshot representation.
The taxonomy workspace can then transform between canonical taxonomy bundles and active local snapshots without making
UI components depend on browser storage details.
Keeping import, export, validation, and taxonomy content replacement as clear responsibilities also makes future
changes easier, for example if the canonical bundle format receives a new version or if another persistence adapter is
introduced.
Preserving existing IndexedDB-only base canonical metadata during import keeps imported taxonomy content as local
working data on the current storage baseline.
This prevents a later bundled canonical auto-upgrade from treating imported local data as clean canonical data and
replacing it silently.

### Reliability

This feature supports reliability by ensuring that taxonomy exchange preserves valid canonical node records and does not
damage the active local taxonomy when an imported file is invalid.
Users must be able to export a reviewable taxonomy, import a valid taxonomy bundle, and recover from failed imports
without losing the previously stored local state.

#### Quality Scenarios

##### TAX-FEAT-05-QS-REL-01: Consistent Taxonomy after Export and Reimport

- **Source of stimulus:** User
- **Stimulus:** The user exports the active taxonomy and later imports the exported JSON bundle into IAM Atlas.
- **Environment:** The taxonomy is loaded, the local data store is available, and the taxonomy is valid before export.
- **System artifact:** Taxonomy JSON export, import validation, active local snapshot, and taxonomy workspace.
- **System response:** The system writes a supported canonical taxonomy JSON bundle, validates that same bundle on
  import, replaces the active local taxonomy content, and derives the workspace view from the imported taxonomy.
- **Response measure:** After import, the active taxonomy contains the same node records and valid hierarchy that were
  exported, the workspace displays that hierarchy without orphan nodes, cycles, or duplicated node identifiers, and the
  graph view is fit and centered.

##### TAX-FEAT-05-QS-REL-02: Existing Snapshot Preserved after Failed Import

- **Source of stimulus:** User
- **Stimulus:** The user attempts to import a JSON file that is syntactically valid JSON but fails taxonomy validation.
- **Environment:** The taxonomy is loaded, the local data store is available, and the active local snapshot is valid
  before import.
- **System artifact:** Import validation, active local snapshot, and persistence mechanism.
- **System response:** The system rejects the imported file, does not replace the active local snapshot, and informs the
  user that the import was not completed.
- **Response measure:** After the failed import, the active taxonomy still contains the exact node records and valid
  hierarchy that were present before the import attempt.

### Interaction Capability

This feature supports interaction capability by making taxonomy exchange explicit and reviewable.
The user should be able to understand whether the current local taxonomy was exported successfully, whether an imported
file was accepted, and whether an import replaced the active local taxonomy.
Failure messages should distinguish unsupported or invalid JSON from storage failures well enough for the user to decide
whether to fix the file, retry the operation, or keep working with the current local taxonomy.

### Performance Efficiency

This feature supports performance efficiency by keeping JSON exchange responsive for realistic local taxonomy sizes.
Exporting, validating, persisting, and refreshing the workspace should complete quickly enough that data exchange feels
like part of the normal taxonomy workflow rather than a separate batch process.

#### Quality Scenarios

##### TAX-FEAT-05-QS-PER-01: Timely Export of a Local Taxonomy

- **Source of stimulus:** User
- **Stimulus:** The user exports the active taxonomy as JSON.
- **Environment:** The application runs on a local machine with a valid taxonomy containing 1,000 nodes already loaded
  from IndexedDB.
- **System artifact:** Taxonomy JSON export workflow and active taxonomy snapshot.
- **System response:** The system transforms the active taxonomy into a supported canonical taxonomy JSON bundle and
  starts the browser download.
- **Response measure:** The system generates the canonical taxonomy JSON bundle and starts the browser download within
  200 ms after the user starts the export.

##### TAX-FEAT-05-QS-PER-02: Timely Import and Refresh of a Local Taxonomy

- **Source of stimulus:** User
- **Stimulus:** The user imports a valid canonical taxonomy JSON bundle containing 1,000 nodes.
- **Environment:** The application runs on a local machine with IndexedDB available and the taxonomy workspace already
  open.
- **System artifact:** Taxonomy JSON import workflow, validation logic, persistence mechanism, and taxonomy workspace.
- **System response:** The system validates the imported bundle, replaces the active local taxonomy content, and
  refreshes the workspace state from the imported records.
- **Response measure:** Validation, snapshot replacement, and the workspace state refresh are completed within 500 ms
  after the user selects the valid JSON file.

### Flexibility

This feature contributes to flexibility because taxonomy exchange works within the local setup of IAM Atlas and does not
require external services, cloud storage, or remote synchronization.
It lets maintainers and reviewers move taxonomy data between local application state, review workflows, and
source-managed canonical JSON while keeping the application usable as a local research artifact.
