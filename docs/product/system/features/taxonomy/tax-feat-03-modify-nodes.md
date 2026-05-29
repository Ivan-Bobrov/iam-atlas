# TAX-FEAT-03: Modify Nodes

This feature lets users update existing taxonomy nodes by changing their stored information or their position in the
hierarchy.
It supports correction, refinement, and extension while preserving the taxonomy's continuity.

## Scope

- The system shall allow the user to update the editable node information defined in
  [`taxonomy-node-schema.md`](taxonomy-node-schema.md) for an existing node.
- The system shall allow the user to move a node to a different valid parent when a structural move is required.
- The create and edit forms shall hide header breadcrumb paths while preserving their node context in the form
  fields.
- The edit form shall show only the selected parent node name in the closed parent picker and shall show full
  hierarchy paths in the expanded parent picker options.
- The edit form shall show `-` as the parent value for the root node, because the root node has no parent.
- When a node is moved to a different parent, its existing child nodes shall remain attached to that node and be
  moved together with it.
- After a valid modification, the system shall update the taxonomy structure so the modified node remains in a
  valid hierarchical position.
  The children of each node shall be displayed in ascending alphabetical order by `shortLabel`.
- The system shall confirm successful modification through visible system feedback.

## Constraints

- The root node shall not be reassigned to another parent.
- The system shall prevent modification when required fields are missing or invalid.
- The system shall prevent any structural modification that would create an invalid hierarchy, including moving a
  node under itself or under one of its children.
- The system shall not leave a modified node without a valid parent unless a separate root-management feature is
  introduced.
- If node modification fails, the system shall preserve the existing taxonomy state and inform the user that the
  operation was not completed.
- Custom taxonomy changes modified through this workflow shall be stored in the active local IndexedDB snapshot.
  The modify-node workflow shall not write taxonomy JSON files or perform full-taxonomy JSON exchange.
- A structural move shall update only the moved node's `parentId`.
  Descendant nodes shall keep their existing `parentId` values so the whole subtree moves together.

## Quality Alignment

### Maintainability

This feature supports maintainability when node editing separates validation, form state, hierarchy updates, and
persistence while keeping them coordinated.
That structure makes later changes easier to introduce.
New editable fields, validation rules, or move operations can then be added without forcing broad changes across
unrelated parts of the system.

### Reliability

This feature supports reliability by storing valid node modifications consistently and rejecting invalid changes without
damaging the taxonomy.
Users must be able to revise metadata or move nodes within the hierarchy without causing cycles, broken parent-child
relationships, duplicated visible nodes, or loss of previously stored information.

#### Quality Scenarios

##### TAX-FEAT-03-QS-REL-01: Persistent and Consistent Taxonomy State after Node Modification

- **Source of stimulus:** User
- **Stimulus:** The user modifies an existing node by updating its metadata and moving it to a different valid parent
  branch.
- **Environment:** The taxonomy is loaded, the local data store is available, and the taxonomy is valid before the
  operation.
- **System artifact:** Node modification workflow, taxonomy state, hierarchy update logic, and persistence mechanism.
- **System response:** The system persists the modified node and later restores the same updated node data and valid
  hierarchy from the same local data store.
- **Response measure:** After reload, the modified node appears exactly once under the expected parent with the updated
  persisted metadata, and the hierarchy remains valid.

### Interaction Capability

This feature supports interaction capability by making node editing understandable and controllable.
Users should be able to identify the edited node, recognize editable fields, and tell whether the modification
succeeded.
The parent picker should keep the closed control compact by showing only the selected parent node name.
Expanded options should still show full hierarchy paths for disambiguation.
Expanded parent picker options should provide visible hover and keyboard-highlight states so destination choices are
easy to scan.
If the node is moved, its updated hierarchy position should be visible so users can verify the result immediately.

### Performance Efficiency

This feature supports performance efficiency by keeping common editing operations responsive during local use.
Saving metadata updates and applying structural moves should feel direct and should not interrupt the user's workflow.
The main concern is smooth response under realistic local workload, not high-volume throughput.

#### Quality Scenarios

##### TAX-FEAT-03-QS-PER-01: Timely Persistence of a Modified Node

- **Source of stimulus:** User
- **Stimulus:** The user saves valid metadata changes for an existing node in a taxonomy containing 1,000 nodes.
- **Environment:** The application runs on a local machine with the taxonomy already loaded into memory and the local
  data store available.
- **System artifact:** Node modification workflow and persistence mechanism.
- **System response:** The system stores the modified node persistently.
- **Response measure:** The persistence step completes within 100 ms after successful submission of valid input.

##### TAX-FEAT-03-QS-PER-02: Timely Visual Repositioning after a Structural Node Modification

- **Source of stimulus:** User
- **Stimulus:** The user moves an existing node, and the moved node is sorted as the first child under its new parent.
- **Environment:** The taxonomy is visible in the user interface, already loaded into memory, and the new parent node
  has 1,000 existing child nodes.
- **System artifact:** Node modification workflow, taxonomy update logic, and taxonomy visualization.
- **System response:** The system displays the moved node under the correct parent and updates the visible positions of
  affected sibling nodes accordingly.
- **Response measure:** The moved node becomes visible in the correct updated position and the affected sibling nodes
  are displayed in their correct updated order within 200 ms after successful modification.

### Flexibility

This feature contributes to flexibility because node modification works in the local IAM Atlas setup without external
services or cloud infrastructure.
That keeps the feature easy to run, test, and demonstrate.
It also leaves room to refine editable metadata, validation rules, or persistence later without changing the feature's
core purpose.
