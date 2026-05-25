# TAX-FEAT-04: Delete Nodes

This feature enables users to remove nodes from the taxonomy when parts of the structure are no longer needed, have been
created in error, or must be replaced by a different structure.
It supports controlled reduction of the taxonomy while preserving a valid hierarchy and ensuring that the visible
representation stays aligned with the stored data.

## Scope

- [x] The system shall allow the user to see which node is selected for deletion before the operation is confirmed.
- [x] The system shall ask the user to confirm the deletion before the operation is performed and notify the user that
  deleting a node also deletes all of its descendant nodes.
- [x] When a node is deleted, the system shall remove that node together with all of its descendant nodes from the
  taxonomy.
- [x] After a valid deletion, the system shall update the taxonomy structure so that the remaining hierarchy stays
  valid and all affected visible node positions are updated accordingly.
- [x] The system shall confirm successful deletion through visible system feedback.

## Constraints

- [x] The root node shall not be deletable.
- [x] If node deletion fails, the system shall preserve the existing taxonomy state and inform the user that the
  operation was not completed.
- [x] Custom taxonomy changes deleted through this workflow shall be stored in the active local IndexedDB snapshot.
  The delete-node workflow shall not write taxonomy JSON files or perform full-taxonomy JSON exchange.

## Quality Alignment

### Maintainability

This feature supports maintainability when node deletion is implemented as a clear workflow that separates selection,
confirmation, hierarchy update, visualization update, and persistence while still keeping them coordinated.
That structure reduces the risk that later changes in one part of the deletion process will unintentionally affect
unrelated behavior.
It also makes future refinement easier, for example if deletion rules, confirmation behavior, or persistence details
need to be adjusted later.

### Reliability

This feature supports reliability by ensuring that node deletion removes only the intended part of the taxonomy and
leaves the remaining structure valid and restorable.
Users must be able to delete nodes without causing broken parent-child relationships, duplicated visible nodes, orphaned
descendants, or inconsistent stored state.

#### Quality Scenarios

##### TAX-FEAT-04-QS-REL-01: Persistent and Consistent Taxonomy State after Node Deletion

- **Source of stimulus:** User
- **Stimulus:** The user deletes an existing non-root node that has descendant nodes.
- **Environment:** The taxonomy is loaded, the local data store is available, and the taxonomy is valid before the
  operation.
- **System artifact:** Node deletion workflow, taxonomy state, hierarchy update logic, and persistence mechanism.
- **System response:** The system removes the selected node and all of its descendants, persists the updated taxonomy,
  and later restores the same remaining valid hierarchy from the same local data store.
- **Response measure:** After reload, the deleted node and all of its descendants are absent, and the hierarchy remains
  valid.

### Interaction Capability

This feature supports interaction capability by making deletion understandable and deliberate.
The user should be able to identify which node is being deleted, understand the structural consequence of the operation,
and recognize whether the deletion succeeded.
Once the deletion is completed, the updated hierarchy should be visible immediately so the result can be verified
without ambiguity.

### Performance Efficiency

This feature supports performance efficiency by keeping node deletion responsive during local use.
Removing a node, updating the remaining hierarchy, and refreshing the visible taxonomy should complete quickly enough
that deletion feels direct and does not interrupt the user's workflow.
The key concern is responsive behavior under realistic local workload rather than high-volume throughput.

#### Quality Scenarios

##### TAX-FEAT-04-QS-PER-01: Timely Persistence after Deletion of a Taxonomy Subtree

- **Source of stimulus:** User
- **Stimulus:** The user deletes a non-root node together with its descendants from a taxonomy containing 1,000 nodes.
- **Environment:** The application runs on a local machine with the taxonomy already loaded into memory and the local
  data store available.
- **System artifact:** Node deletion workflow and persistence mechanism.
- **System response:** The system stores the updated taxonomy persistently after removing the selected subtree.
- **Response measure:** The persistence step completes within 100 ms after successful confirmation of the deletion.

##### TAX-FEAT-04-QS-PER-02: Timely Visual Update after Node Deletion

- **Source of stimulus:** User
- **Stimulus:** The user deletes a visible non-root node from a taxonomy containing 1,000 visible nodes.
- **Environment:** The taxonomy is visible in the user interface and already loaded into memory.
- **System artifact:** Node deletion workflow, taxonomy update logic, and taxonomy visualization.
- **System response:** The system removes the deleted subtree from the visible hierarchy and updates the positions of
  the remaining visible nodes accordingly.
- **Response measure:** The deleted subtree disappears and the remaining visible hierarchy is rendered correctly within
  200 ms after successful deletion.

### Flexibility

This feature contributes to flexibility because node deletion works within the local setup of IAM Atlas and does not
depend on external services or cloud infrastructure.
That keeps the feature easy to run, test, and demonstrate in the project environment.
At the same time, it leaves room to refine deletion rules, confirmation behavior, or persistence details later without
changing the feature's core purpose.
