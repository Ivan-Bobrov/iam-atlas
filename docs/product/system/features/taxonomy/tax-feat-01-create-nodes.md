# TAX-FEAT-01: Create Nodes

This feature lets users extend the taxonomy by adding nodes with the structural and descriptive information needed for
valid hierarchy placement.
It is the entry point for taxonomy growth and supports later editing, navigation, and refinement work.

## Scope

- The system shall allow the user to create a new taxonomy node under an existing parent node.
- The system shall require the user to provide the minimum required node information defined in
  [`taxonomy-node-schema.md`](taxonomy-node-schema.md) to create the node in a valid and meaningful way.
- After the parent has been assigned, the system shall update the taxonomy structure so the new node appears under
  that parent in a valid hierarchical position.
  The children of each node shall be displayed in ascending alphabetical order by `shortLabel`.
- The system shall confirm successful creation through visible system feedback.

## Constraints

- The root node shall be created automatically.
- The system shall associate each new node with exactly one parent at creation time.
- The system shall prevent creation when required fields are missing or invalid.
- The system shall prevent creation of nodes with the same ID.
- The system shall not create orphan nodes. Every created node must belong to a valid parent unless a separate
  root-management feature is introduced.
- If node creation fails, the system shall preserve the existing taxonomy state and inform the user that the
  operation was not completed.
- Custom taxonomy changes created through this workflow shall be stored in the active local IndexedDB snapshot.
  The create-node workflow shall not write taxonomy JSON files or perform full-taxonomy JSON exchange.

## Quality Alignment

### Maintainability

This feature supports maintainability when node creation remains one clear workflow for validation, parent assignment,
hierarchy updates, and persistence.
Keeping that workflow separate from visualization and deletion reduces the cost of change.
New fields, validation rules, or creation steps can then be introduced without forcing changes across unrelated parts of
the system.

### Reliability

This feature supports reliability by preserving successful create-node operations after application reinitialization and
protecting the stored taxonomy when creation fails.

#### Quality Scenarios

##### TAX-FEAT-01-QS-REL-01: Persistent and Consistent Taxonomy State after Node Creation

- **Source of stimulus:** User
- **Stimulus:** The user creates a new node with valid input under an existing parent node.
- **Environment:** The taxonomy is loaded, the local data store is available, and the taxonomy is valid before the
  operation.
- **System artifact:** Node creation workflow, taxonomy state, and persistence mechanism.
- **System response:** The system persists the updated taxonomy and later restores the same valid hierarchy from the
  same local data store.
- **Response measure:** After reload, the taxonomy contains exactly one new node with the expected identifier, parent
  identifier, and persisted metadata, and the hierarchy remains valid.

### Interaction Capability

This feature supports interaction capability by making node creation understandable from start to finish.
Users should be able to identify the selected parent, recognize required fields, and tell whether the operation
succeeded.
After creation, the node should appear in the expected position so users can verify the result immediately.

### Performance Efficiency

This feature supports performance efficiency by keeping node creation responsive during local use.
The main concern is whether persistence and visible hierarchy updates meet the defined response-time thresholds, not
maximum throughput.

#### Quality Scenarios

##### TAX-FEAT-01-QS-PER-01: Timely Persistence of a Created Node

- **Source of stimulus:** User
- **Stimulus:** The user creates a node with valid input in a taxonomy containing 1,000 existing nodes.
- **Environment:** The application runs on a local machine with the taxonomy already loaded into memory and the local
  data store available.
- **System artifact:** Node creation workflow and persistence mechanism.
- **System response:** The system stores the newly created node persistently.
- **Response measure:** The persistence step completes within 100 ms after successful submission of valid input.

##### TAX-FEAT-01-QS-PER-02: Timely Visual Placement of a Created Node in the Taxonomy

- **Source of stimulus:** User
- **Stimulus:** The user creates a node with valid input under an existing parent node, and the new node is sorted as
  the first child of that parent.
- **Environment:** The taxonomy is visible in the user interface, already loaded into memory, and the selected parent
  node has 1,000 existing child nodes.
- **System artifact:** Node creation workflow, taxonomy update logic, and taxonomy visualization.
- **System response:** The system displays the new node as the first child under the correct parent and updates the
  visible positions of all existing sibling nodes accordingly.
- **Response measure:** The new node becomes visible in the first child position and all shifted sibling nodes are
  displayed in their correct updated order within 200 ms after successful creation.

### Flexibility

This feature contributes to flexibility because node creation works in the local IAM Atlas setup without external
services or cloud infrastructure.
That keeps the feature easy to run, test, and demonstrate.
It also leaves room to replace or extend local persistence later without changing the feature's purpose.
