# TAX-FEAT-01: Create Nodes

Users extend the taxonomy by adding valid nodes under existing parents.
Creation supports taxonomy growth while preserving hierarchy validity and local persistence.

## Requirements

- **TAX-FEAT-01-REQ-01:** The system shall allow the user to create a new taxonomy node under an existing parent node.
- **TAX-FEAT-01-REQ-02:** The system shall require the minimum node information defined by the
  [Taxonomy Node Schema](taxonomy-node-schema.md).
- **TAX-FEAT-01-REQ-03:** The system shall associate each created node with exactly one parent.
- **TAX-FEAT-01-REQ-04:** The system shall place the created node under the selected parent in the hierarchy.
- **TAX-FEAT-01-REQ-05:** The system shall display each node's children in ascending alphabetical order by `shortLabel`.
- **TAX-FEAT-01-REQ-06:** The system shall confirm successful creation through visible feedback.
- **TAX-FEAT-01-REQ-07:** The system shall store created custom taxonomy changes in the active local IndexedDB snapshot.

## Constraints

- **TAX-FEAT-01-CON-01:** The root node shall be created automatically.
- **TAX-FEAT-01-CON-02:** The create workflow shall not create root nodes unless a separate root-management feature is
  introduced.
- **TAX-FEAT-01-CON-03:** The system shall prevent creation when required fields are missing or invalid.
- **TAX-FEAT-01-CON-04:** The system shall prevent creation of duplicate node identifiers.
- **TAX-FEAT-01-CON-05:** The system shall not create orphan nodes.
- **TAX-FEAT-01-CON-06:** If creation fails, the system shall preserve the existing taxonomy state and inform the user
  that creation was not completed.
  If a validation rule caused the failure, the message shall name that rule, such as a label that must be unique.
- **TAX-FEAT-01-CON-07:** The create workflow shall not write taxonomy JSON files or perform full-taxonomy JSON
  exchange.

## Quality Scenarios

### TAX-FEAT-01-QS-REL-01: Persist Created Node

- **Stimulus:** The user creates a node with valid input under an existing parent.
- **Environment:** The taxonomy is loaded, valid, and backed by available local storage.
- **Response:** The system persists the updated taxonomy and restores the same valid hierarchy after reload.
- **Measure:** After reload, the taxonomy contains exactly one new node with the expected identifier, parent identifier,
  and metadata.

### TAX-FEAT-01-QS-PER-01: Place Created Node Promptly

- **Stimulus:** The user creates a node under a parent with 1,000 existing child nodes.
- **Environment:** The taxonomy is visible and already loaded into memory.
- **Response:** The system displays the new node among its siblings in ascending alphabetical order by `shortLabel`.
- **Measure:** The new node and shifted siblings render in ascending alphabetical order by `shortLabel` within 200 ms
  after successful creation.

## Related Sources

- [Taxonomy Node Schema](taxonomy-node-schema.md)
- [Limitations and Extension Points](../limitations-and-extension-points.md)
- [Frontend Architecture](../../frontend/architecture/frontend-architecture.md)
