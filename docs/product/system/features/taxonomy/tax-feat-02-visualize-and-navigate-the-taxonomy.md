# TAX-FEAT-02: Visualize and Navigate the Taxonomy

This feature enables users to work with the taxonomy as a visible hierarchical structure rather than as isolated node
records.
It supports reading the taxonomy, moving through its branches, revealing or hiding structural detail, inspecting
selected nodes, and locating relevant parts of the hierarchy through search.

## Scope

- [x] The system shall display the taxonomy as a readable hierarchy rooted in the root node.
- [x] The system shall display the children of each node in ascending alphabetical order by `shortLabel`.
- [x] The system shall allow the user to move through the visible hierarchy and focus on different branches of the
      taxonomy.
- [x] The system shall allow the user to collapse an expanded subtree to hide its descendants without removing them from
      the taxonomy.
- [x] The system shall allow the user to expand a collapsed subtree to reveal its descendants.
- [x] The system shall allow the user to select a node and display its stored information in a detail panel.
- [x] The detail panel shall present the selected node's hierarchy path as breadcrumb navigation.
- [x] Breadcrumbs for ancestor nodes in the detail panel shall allow the user to navigate directly to that ancestor.
- [x] Create and edit sidebars shall not show header breadcrumb paths.
- [x] When a node is selected, the system shall keep the selected node, its ancestor branch, and the connections along
      that branch visually emphasized while dimming visible nodes and connections outside the selected branch.
- [x] At most one node shall be selected at a time.
- [x] If a selected node is hidden by collapsing one of its ancestors, the system shall clear the selection and close
      the detail panel.
- [x] The system shall allow the user to search for nodes by matching queries against human-readable stored node
      content.
      Searchable content includes `shortLabel`, `fullLabel`, `description`, `notes`, source citations, and source URLs.
      Structural identifiers such as `id` and `parentId` shall not be searchable through the user-facing taxonomy search.
- [x] The system shall perform search case-insensitively and support partial text matches.
- [x] If a search query matches multiple nodes, the system shall present all matching results to the user.
- [x] Each search result shall display enough hierarchy context to distinguish it from other matches.
- [x] Each search result shall allow the user to inspect the matching fields and their field types before selecting the
      result.
- [x] When the user selects a search result, the system shall reveal that node in the hierarchy, expand the necessary
      ancestor path if needed, and make that node the currently selected node.
- [x] When a searched or selected node is shown, the system shall preserve enough surrounding hierarchy for the user to
      understand that node's position in context.
- [x] The system shall allow the user to dismiss the expanded search control with Escape or by clicking or moving focus
      outside the search control.
- [x] The system shall keep the floating canvas toolbar, primary navigation, and search control visually balanced while
      the search control expands or the node detail panel opens.
- [x] Overflowing hierarchy paths in sidebars shall collapse ancestors into an accessible menu instead of relying on
      horizontal scrolling.
- [x] Taxonomy sidebars shall stay viewport-bounded and scroll body content vertically while keeping actions reachable.

## Constraints

- [x] The root node shall never be hidden from the taxonomy canvas.
      Collapsing the root-level branch may hide the root node's descendants, but the root node itself shall remain visible.
- [x] If a search returns no match, the system shall preserve the existing taxonomy state and inform the user that no
      matching node was found.
- [x] The system shall not automatically choose one result when multiple search matches exist without explicit user
      selection.
- [x] Search shall not permanently modify the taxonomy structure or stored node data.
- [x] Breadcrumb navigation shall not permanently modify the taxonomy structure or stored node data.
- [x] The node detail panel shall remain a right-side panel so the taxonomy canvas and floating controls retain their
      established spatial orientation.
- [x] Ancestor menu items in collapsed detail breadcrumbs shall provide visible hover and keyboard-highlight states.
- [x] Create and edit workflows shall hide header breadcrumb paths so unsaved drafts remain focused on editable form
      fields.

## Quality Alignment

### Maintainability

This feature supports maintainability when hierarchy rendering, navigation state, selection handling, and search
behavior are kept as clearly separated concerns.
That separation reduces the chance that changes in one interaction path, such as search result handling, will
unintentionally affect another, such as subtree expansion or node inspection.
It also makes future refinement easier, because the visible structure, interaction logic, and node-detail presentation
can evolve without forcing broad changes across unrelated parts of the feature.

### Reliability

This feature supports reliability by ensuring that navigation actions do not damage the taxonomy structure and that the
visible hierarchy always remains consistent with the stored data.
Users must be able to expand, collapse, select, and search nodes without causing duplication, disappearance of valid
nodes, or loss of structural coherence.

#### Quality Scenarios

##### TAX-FEAT-02-QS-REL-01: Structural Consistency During Navigation

- **Source of stimulus:** User
- **Stimulus:** The user collapses a node and then expands the same node again.
- **Environment:** The taxonomy is loaded, valid, and available in local storage before the interaction begins.
- **System artifact:** Taxonomy visualization, navigation state, and stored taxonomy structure.
- **System response:** The system hides the node's descendants during collapse and restores the same descendants when
  the node is expanded again, without deleting them from the taxonomy.
- **Response measure:** After re-expansion, the same child nodes and descendant structure are visible again under the
  expanded node, and no collapsed nodes have been deleted from the stored taxonomy.

### Interaction Capability

This feature strongly supports interaction capability because it determines how usable the taxonomy is in day-to-day
work.
Users should be able to understand where they are in the hierarchy, move between overview and detail without losing
orientation, and recognize the result of their actions immediately.
Search is especially important here, because it reduces the effort required to reach relevant nodes in larger structures
and helps the user move directly to the part of the taxonomy that matters.
Interactive detail breadcrumbs support the same goal by letting users move from a selected node to any ancestor without
returning to the canvas or search control.
When a path is wider than the available sidebar header space, collapsed breadcrumb ancestors preserve orientation while
keeping the sidebar header compact.
Fitting paths remain fully visible, while overflowing paths move all ancestors into the ancestor menu and keep the
selected node visible without horizontal scrolling.
When details, create, or edit content exceeds viewport height, the sidebar body scrolls inside the panel.
The action area remains reachable at the bottom without requiring page scrolling.
Create and edit sidebars keep the same panel and header structure, but omit header breadcrumb paths so form workflows do
not visually compete with editable fields.

### Performance Efficiency

This feature supports performance efficiency by keeping hierarchy interaction responsive during ordinary use.
Expanding or collapsing a subtree, selecting a node, and locating a search result should complete quickly enough that
the visualization feels stable and direct rather than interruptive.
The key performance concern is smooth interaction under realistic local workload, not large-scale throughput.

#### Quality Scenarios

##### TAX-FEAT-02-QS-PER-01: Timely Expansion and Collapse of a Large Subtree

- **Source of stimulus:** User
- **Stimulus:** The user expands or collapses a subtree in a taxonomy containing 1,000 visible nodes.
- **Environment:** The taxonomy is already loaded into memory and currently displayed in the user interface.
- **System artifact:** Taxonomy visualization and navigation state management.
- **System response:** The system updates the visible hierarchy to show or hide the selected subtree.
- **Response measure:** The updated hierarchy is rendered correctly within 200 ms after the user action.

##### TAX-FEAT-02-QS-PER-02: Timely Navigation to a Search Result

- **Source of stimulus:** User
- **Stimulus:** The user searches for a node by readable node content in a taxonomy containing 1,000 nodes, and at
  least one matching node exists.
- **Environment:** The taxonomy is already loaded, searchable, and available in the running application.
- **System artifact:** Search behavior, selection logic, and taxonomy visualization.
- **System response:** The system identifies a matching node, reveals the relevant hierarchy if necessary, and presents
  the match in a way the user can inspect immediately.
- **Response measure:** A matching result is presented and made inspectable within 200 ms after submission of the search
  input.

### Flexibility

This feature contributes to flexibility because it supports local exploration of the taxonomy without depending on
external services or remote infrastructure.
The hierarchy can be browsed, searched, and inspected within the application itself, which keeps the setup lightweight
for development, testing, and research use.
At the same time, the feature remains adaptable because the way the taxonomy is presented can later be refined without
changing the underlying purpose of enabling structured exploration.
