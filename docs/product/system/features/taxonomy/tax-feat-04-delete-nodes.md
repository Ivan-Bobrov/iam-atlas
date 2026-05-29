# TAX-FEAT-04: Delete Nodes

Users can remove non-root taxonomy nodes and their descendants.
Deletion supports controlled reduction while preserving a valid remaining hierarchy.

## Requirements

- **TAX-FEAT-04-REQ-01:** The system shall allow the user to see which node is selected for deletion before
  confirmation.
- **TAX-FEAT-04-REQ-02:** The system shall ask the user to confirm deletion before performing it.
- **TAX-FEAT-04-REQ-03:** The confirmation shall tell the user that deleting a node also deletes all descendant nodes.
- **TAX-FEAT-04-REQ-04:** The system shall remove the selected node and all descendants after valid confirmation.
- **TAX-FEAT-04-REQ-05:** The system shall update the remaining hierarchy and visible node positions after deletion.
- **TAX-FEAT-04-REQ-06:** The system shall confirm successful deletion through visible feedback.
- **TAX-FEAT-04-REQ-07:** The system shall store deleted custom taxonomy changes in the active local IndexedDB snapshot.

## Constraints

- **TAX-FEAT-04-CON-01:** The root node shall not be deletable.
- **TAX-FEAT-04-CON-02:** If deletion fails, the system shall preserve the existing taxonomy state and inform the user.
- **TAX-FEAT-04-CON-03:** The delete workflow shall not write taxonomy JSON files or perform full-taxonomy JSON
  exchange.

## Quality Scenarios

### TAX-FEAT-04-QS-REL-01: Persist Subtree Deletion

- **Stimulus:** The user deletes an existing non-root node with descendants.
- **Environment:** The taxonomy is loaded, valid, and backed by available local storage.
- **Response:** The system removes the selected subtree, persists the remaining taxonomy, and restores it after reload.
- **Measure:** After reload, the deleted node and all descendants are absent and the hierarchy remains valid.

### TAX-FEAT-04-QS-PER-01: Update Visible Tree Promptly

- **Stimulus:** The user deletes a visible non-root node from a taxonomy containing 1,000 visible nodes.
- **Environment:** The taxonomy is visible and already loaded into memory.
- **Response:** The system removes the deleted subtree from the visible hierarchy and repositions remaining nodes.
- **Measure:** The updated visible hierarchy renders correctly within 200 ms after successful deletion.

## Related Sources

- [Taxonomy Node Schema](taxonomy-node-schema.md)
- [Limitations and Extension Points](../limitations-and-extension-points.md)
- [Frontend Architecture](../../frontend/architecture/frontend-architecture.md)
