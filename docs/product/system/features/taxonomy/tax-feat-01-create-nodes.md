# TAX-FEAT-01: Create Nodes

This feature enables users to extend the taxonomy by adding new nodes together with the structural and descriptive
information required to place them correctly in the hierarchy.
It is the entry point for taxonomy growth and, in practice, supports all later work on editing, navigation, and
refinement.

## Scope

- [x] The system shall allow the user to create a new taxonomy node under an existing parent node.
- [x] The system shall require the user to provide the minimum required node information defined in
  [`taxonomy-node-schema.md`](taxonomy-node-schema.md) to create the node in a valid and meaningful way.
- [x] After the parent has been assigned, the system shall update the taxonomy structure so the new node appears under
  that parent in a valid hierarchical position.
  The children of each node shall be displayed in ascending alphabetical order by `shortLabel`.
- [x] The system shall confirm successful creation through visible system feedback.

## Constraints

- [x] The root node shall be created automatically.
- [x] The system shall associate each new node with exactly one parent at creation time.
- [x] The system shall prevent creation when required fields are missing or invalid.
- [x] The system shall prevent creation of nodes with the same ID.
- [x] The system shall not create orphan nodes. Every created node must belong to a valid parent unless a separate
  root-management feature is introduced.
- [x] If node creation fails, the system shall preserve the existing taxonomy state and inform the user that the
  operation was not completed.
- [x] Custom taxonomy changes created through this workflow shall be stored in the active local IndexedDB snapshot.
  The create-node workflow shall not write taxonomy JSON files or perform full-taxonomy JSON exchange.

## Quality Alignment

### Maintainability

This feature supports maintainability when node creation is implemented as one clear workflow that covers validation,
parent assignment, hierarchy update, and persistence.
Keeping this logic together, while separating it from visualization and deletion, reduces the cost of change.
A new node field, an adjusted validation rule, or a modified creation step can then be introduced without forcing
changes across unrelated parts of the system.

### Reliability

This feature supports reliability by ensuring that successful create-node operations remain intact after application
reinitialization and that failed operations do not damage the stored taxonomy state.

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

This feature supports interaction capability by making node creation clear from start to finish.
The user should be able to identify the selected parent, recognize which fields are required, and understand whether the
operation succeeded.
Once the node has been created, it should appear in the expected position so the result can be verified immediately.

### Performance Efficiency

This feature supports performance efficiency by keeping node creation fast enough for interactive local use.
The key concern is not maximum throughput, but whether persistence and visible hierarchy updates complete within defined
response-time thresholds.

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

This feature contributes to flexibility because node creation works within the local setup of IAM Atlas and does not
depend on external services or cloud infrastructure.
That keeps the feature easy to run, test, and demonstrate in the project environment.
At the same time, it leaves room to replace or extend the local persistence mechanism later without changing the purpose
of the feature itself.
