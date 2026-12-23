# TAX-FEAT-03: Modify Nodes

Users update taxonomy nodes by changing editable information or moving a node to a different valid parent.
Modification supports correction and refinement while preserving hierarchy continuity.

## Requirements

- **TAX-FEAT-03-REQ-01:** The system shall allow the user to update editable node information defined by the
  [Taxonomy Node Schema](taxonomy-node-schema.md).
- **TAX-FEAT-03-REQ-02:** The system shall allow the user to move a non-root node to a different valid parent.
- **TAX-FEAT-03-REQ-03:** The create and edit forms shall hide header breadcrumb paths while preserving node context in
  form fields.
- **TAX-FEAT-03-REQ-04:** The edit form shall show only the selected parent node name in the closed parent picker.
- **TAX-FEAT-03-REQ-05:** The expanded parent picker shall show full hierarchy paths for parent options.
- **TAX-FEAT-03-REQ-06:** The edit form shall show `-` as the parent value for the root node.
- **TAX-FEAT-03-REQ-07:** When a node moves, its descendants shall move with it and keep their existing `parentId`
  values.
- **TAX-FEAT-03-REQ-08:** After a valid modification, the system shall display the modified node among its siblings
  in ascending alphabetical order by `shortLabel`.
- **TAX-FEAT-03-REQ-09:** The system shall confirm successful modification through visible feedback.
- **TAX-FEAT-03-REQ-10:** The system shall store modified custom taxonomy changes in the active local IndexedDB
  snapshot.

## Constraints

- **TAX-FEAT-03-CON-01:** The root node shall not be reassigned to another parent.
- **TAX-FEAT-03-CON-02:** The system shall prevent modification when required fields are missing or invalid.
- **TAX-FEAT-03-CON-03:** The system shall prevent moves that create cycles, including moving a node under itself or
  under one of its descendants.
- **TAX-FEAT-03-CON-04:** The system shall not leave a modified node without a valid parent unless a separate
  root-management feature is introduced.
- **TAX-FEAT-03-CON-05:** If modification fails, the system shall preserve the existing taxonomy state and inform the
  user.
  If a validation rule caused the failure, the message shall name that rule, such as a label that must be unique.
- **TAX-FEAT-03-CON-06:** The modify workflow shall not write taxonomy JSON files or perform full-taxonomy JSON
  exchange.
- **TAX-FEAT-03-CON-07:** A structural move shall update only the moved node's `parentId`.

## Quality Scenarios

### TAX-FEAT-03-QS-REL-01: Persist Valid Modification

- **Stimulus:** The user updates node metadata and moves the node to a different valid parent.
- **Environment:** The taxonomy is loaded, valid, and backed by available local storage.
- **Response:** The system persists the modified node and restores the same valid hierarchy after reload.
- **Measure:** After reload, the modified node appears exactly once under the expected parent with updated metadata.

### TAX-FEAT-03-QS-PER-01: Reposition Moved Node Promptly

- **Stimulus:** The user moves a node to a parent with 1,000 existing child nodes.
- **Environment:** The taxonomy is visible and already loaded into memory.
- **Response:** The system displays the moved node under the correct parent among siblings in ascending alphabetical
  order by `shortLabel`.
- **Measure:** The moved node and affected siblings render in ascending alphabetical order by `shortLabel` within
  200 ms after successful modification.

## Related Sources

- [Taxonomy Node Schema](taxonomy-node-schema.md)
- [Limitations and Extension Points](../limitations-and-extension-points.md)
- [Frontend Architecture](../../frontend/architecture/frontend-architecture.md)
