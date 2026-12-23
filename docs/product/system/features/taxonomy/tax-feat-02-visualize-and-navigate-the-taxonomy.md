# TAX-FEAT-02: Visualize and Navigate the Taxonomy

Users work with the taxonomy as a visible hierarchy.
It owns hierarchy display, selection, details, breadcrumbs, search, sidebar behavior, and orientation behavior.

## Requirements

- **TAX-FEAT-02-REQ-01:** The system shall display the taxonomy as a readable hierarchy rooted in the root node.
- **TAX-FEAT-02-REQ-02:** The system shall display each node's children in ascending alphabetical order by
  `shortLabel`.
- **TAX-FEAT-02-REQ-03:** The system shall allow the user to expand and collapse subtrees without changing stored
  taxonomy data.
- **TAX-FEAT-02-REQ-04:** The system shall allow the user to select one node at a time and view its stored information
  in a detail panel.
- **TAX-FEAT-02-REQ-05:** The detail panel shall present the selected node's hierarchy path as breadcrumb navigation.
- **TAX-FEAT-02-REQ-06:** Breadcrumb ancestors in the detail panel shall allow direct navigation to that ancestor.
- **TAX-FEAT-02-REQ-07:** When a node is selected, the system shall emphasize the selected node, its ancestor branch,
  and the connections along that branch.
- **TAX-FEAT-02-REQ-08:** When a selected node is hidden by collapsing one of its ancestors, the system shall clear
  selection and close the detail panel.
- **TAX-FEAT-02-REQ-09:** The system shall allow the user to search stored human-readable node content.
- **TAX-FEAT-02-REQ-10:** Searchable content shall include `shortLabel`, `fullLabel`, `description`, `notes`, source
  citations, and source URLs.
- **TAX-FEAT-02-REQ-11:** Search shall be case-insensitive and support partial text matches.
- **TAX-FEAT-02-REQ-12:** Search results shall show enough hierarchy context and match detail to distinguish results.
- **TAX-FEAT-02-REQ-13:** When the user selects a search result, the system shall reveal the node, expand its ancestor
  path if needed, select the node, and show enough surrounding hierarchy for orientation.
- **TAX-FEAT-02-REQ-14:** The system shall allow the user to dismiss the expanded search control with Escape or by
  clicking or moving focus outside the search control.
- **TAX-FEAT-02-REQ-15:** The floating canvas toolbar, primary navigation, search control, and sidebars shall remain
  visually balanced while search expands or a sidebar opens.
- **TAX-FEAT-02-REQ-16:** Overflowing hierarchy paths in sidebars shall collapse ancestors into an accessible menu
  instead of relying on horizontal scrolling.
- **TAX-FEAT-02-REQ-17:** Taxonomy sidebars shall stay viewport-bounded and scroll body content vertically while keeping
  actions reachable.
- **TAX-FEAT-02-REQ-18:** Create and edit sidebars shall hide header breadcrumb paths so form workflows remain focused
  on editable fields.
- **TAX-FEAT-02-REQ-19:** When opening the workspace or using fit view, the system shall present the visible hierarchy
  as an overview within the supported zoom range.
- **TAX-FEAT-02-REQ-20:** The system shall display a credit line that names the application and its author and links to
  the license and the source code.
  The credit line shall not cover the canvas toolbar, the sidebars, or the React Flow attribution.
- **TAX-FEAT-02-REQ-21:** When opening the workspace or after an import, the system shall show the root node and the two
  levels below it, and collapse everything deeper.

## Constraints

- **TAX-FEAT-02-CON-01:** The root node shall never be hidden from the taxonomy canvas.
- **TAX-FEAT-02-CON-02:** Search shall exclude structural identifiers such as `id` and `parentId`.
- **TAX-FEAT-02-CON-03:** Search shall not permanently modify taxonomy structure or stored node data.
- **TAX-FEAT-02-CON-04:** Breadcrumb navigation shall not permanently modify taxonomy structure or stored node data.
- **TAX-FEAT-02-CON-05:** If search returns no match, the system shall preserve the existing taxonomy state and inform
  the user.
- **TAX-FEAT-02-CON-06:** The system shall not automatically choose one result when multiple matches exist.
- **TAX-FEAT-02-CON-07:** The node detail panel shall remain a right-side panel so the canvas and floating controls
  retain their established spatial orientation.
- **TAX-FEAT-02-CON-08:** Ancestor menu items in collapsed detail breadcrumbs shall provide visible hover and
  keyboard-highlight states.
- **TAX-FEAT-02-CON-09:** The canvas shall keep the light appearance of the application on devices that prefer a dark
  color scheme.

## Quality Scenarios

### TAX-FEAT-02-QS-REL-01: Preserve Structure During Collapse

- **Stimulus:** The user collapses a node and expands the same node again.
- **Environment:** The taxonomy is loaded, valid, and available in local storage.
- **Response:** The system hides descendants during collapse and restores the same descendants during expansion.
- **Measure:** After re-expansion, the same child and descendant structure is visible and no stored nodes were deleted.

### TAX-FEAT-02-QS-PER-01: Update Large Visible Tree Promptly

- **Stimulus:** The user expands or collapses a subtree in a taxonomy containing 1,000 visible nodes.
- **Environment:** The taxonomy is visible and already loaded into memory.
- **Response:** The system updates the visible hierarchy.
- **Measure:** The updated hierarchy renders correctly within 200 ms after the user action.

### TAX-FEAT-02-QS-PER-02: Present Search Result Promptly

- **Stimulus:** The user searches readable node content in a taxonomy containing 1,000 nodes.
- **Environment:** At least one matching node exists and the taxonomy is loaded.
- **Response:** The system presents matching results with inspectable match detail.
- **Measure:** A matching result is inspectable within 200 ms after search submission.

## Related Sources

- [Taxonomy Node Schema](taxonomy-node-schema.md)
- [Limitations and Extension Points](../limitations-and-extension-points.md)
- [Frontend Architecture](../../frontend/architecture/frontend-architecture.md)
