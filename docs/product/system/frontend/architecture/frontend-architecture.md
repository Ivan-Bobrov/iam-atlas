# Frontend Architecture

> [!NOTE]
> This document defines the architecture that supports the IAM Atlas React frontend.
> Concrete source layout and file placement are defined in
> [Repository Structure](../../../../process/repository-structure.md).

The frontend uses a feature-oriented React architecture with lightweight domain, layout, and persistence boundaries.
The architecture keeps route composition, reusable UI, taxonomy behavior, graph rendering, and storage access separate
enough that each can evolve without forcing unrelated changes.

React does not prescribe an official feature-oriented application template.
IAM Atlas uses this style because React's component model and data-flow guidance fit a UI built from route surfaces,
shared components, and feature-owned state.
[Thinking in React](https://react.dev/learn/thinking-in-react) grounds this choice by describing UI as a component
hierarchy connected by data flow.

IAM Atlas does not use strict MVC or MVVM layers.
When feature state becomes complex, use feature-level hooks and reducers before introducing broader patterns or external
state libraries.
This follows React's guidance on
[scaling up with reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context).

## Architectural Boundaries

The frontend has four conceptual boundaries.

- Route surfaces compose pages and connect navigation to feature workspaces.
- Reusable components implement domain-neutral design-system building blocks.
- The taxonomy workspace owns taxonomy-specific state, commands, derived views, and graph layout.
- Persistence adapters load and save canonical taxonomy data behind feature-level APIs.

Dependencies should point from composition toward behavior, from behavior toward domain logic, and from behavior toward
replaceable adapters.
Reusable components must stay independent of taxonomy concepts.
The taxonomy workspace may use reusable components, but reusable components must not know about taxonomy nodes,
hierarchy rules, or storage.

## Route Surfaces

The Figma page mockups define the visible Home and Taxonomy route surfaces.
The architecture treats these pages as composition roots, not as owners of feature behavior.

- The Home route composes static product information, the design-system navigation, and a non-interactive taxonomy
  preview.
  Its call to action navigates to the Taxonomy route.
- The Taxonomy route composes the taxonomy workspace.
  Workspace modes such as browsing, searching, viewing details, editing, and creating a child node are UI state inside
  the taxonomy workspace, not separate routes.
  This keeps URL-level navigation simple while allowing the taxonomy feature to coordinate canvas, sidebar, search, and
  form state.

## Reusable Components

The IAM Atlas Design System in Figma is the source for visual component intent, variants, and interaction states.
Generated Figma code is reference material only.
Implementation should preserve the visual appearance of the Figma components and use the design-system variables from
Figma as the styling source of truth.
Generated absolute-positioned markup should be translated into maintainable React components.

Implementation may introduce internal structure that is not explicit in Figma, such as helper components, typed
component props, focused interaction states, responsive behavior, or small animations.
Those implementation details should be mirrored back into Figma when they become part of the intended product behavior
or visual language.

Reusable components should represent domain-neutral UI concepts.
Their public APIs should expose typed props for reusable visual variants.

Taxonomy-specific components should not be promoted to reusable components just because they appear in Figma.
A component stays taxonomy-owned when its props or behavior depend on node identifiers, parent-child relationships,
collapse state, selected-node context, source citations, validation rules, or taxonomy persistence commands.
This distinction keeps the shared component layer stable while the taxonomy feature changes.

## Taxonomy Workspace

The taxonomy workspace is the feature boundary that supports the taxonomy feature specifications.
It coordinates four internal concerns:

- canonical taxonomy data and workflow state;
- pure domain operations for hierarchy and validation;
- derived view models for search, sidebars, and graph rendering;
- persistence commands exposed through a storage boundary.

The workspace should expose intent-level commands to its React components.
Examples include selecting a node, toggling expansion, opening a sidebar mode, submitting a form, deleting a subtree,
and revealing a search result.
Components should call these commands instead of reimplementing hierarchy rules locally.

React state should live at the lowest level that can still coordinate the components that need it.
State should be lifted only when multiple components need the same source of truth, following React's guidance on
[sharing state between components](https://react.dev/learn/sharing-state-between-components).

Canonical taxonomy data, selected identifiers, expanded identifiers, sidebar mode, form drafts, and workflow status may
be state.
Search results, breadcrumbs, selected node details, validation summaries, graph nodes, and graph edges should usually be
derived from current state.
This follows React's guidance on
[choosing state structure](https://react.dev/learn/choosing-the-state-structure), which favors minimal state and
calculated derived values.

## Taxonomy Data Flow And Rendering

The taxonomy UI is driven by a pipeline from stored node records to rendered graph elements.
The node schema itself is documented in [Node Schema](../../features/taxonomy/taxonomy-node-schema.md).
This section describes how the frontend uses that data without repeating the schema.

```mermaid
flowchart LR
    Storage["IndexedDB snapshot"]
    Canonical["Canonical node records"]
    Indexes["Derived hierarchy and search indexes"]
    Visible["Visible tree"]
    Layout["Tidy-tree layout"]
    Graph["React Flow nodes and edges"]
    UI["Canvas, search, and sidebar UI"]

    Storage --> Canonical
    Canonical --> Indexes
    Indexes --> Visible
    Visible --> Layout
    Layout --> Graph
    Graph --> UI
    Indexes --> UI
```

Node data comes from the taxonomy storage boundary.
After loading, the workspace keeps canonical node records separate from derived structures.
The derived structures support lookup by node ID, lookup by parent ID, ancestor paths, sorted traversal, and search.

The canvas uses React Flow as the rendering adapter for pan, zoom, fit-view, rendered nodes, and rendered edges.
React Flow receives view models derived from taxonomy data.
It must not become the canonical taxonomy store.

Node positions are produced by a deterministic tidy-tree layout.
The layout first removes collapsed subtrees from the visible tree.
It then assigns horizontal slots to visible leaves in sorted order and centers internal nodes over their visible
descendants.
The layout applies fixed spacing derived from the Figma design system.
Expansion, collapse, and search reveal only need to recompute the visible tree and graph view models.
Creation, movement, and deletion update canonical node records first, then rebuild the affected derived indexes, visible
tree, layout, and graph view models.

Canvas resizing should not change the tree layout itself.
When a sidebar opens or closes, adjust the React Flow viewport and fit behavior instead of recomputing node positions
from the available screen width.

Collapse and expand actions update expansion state, not stored node data.
Expanding a node makes its descendants eligible for the visible tree.
Collapsing a node removes its descendants from the visible tree while preserving them in storage and in canonical state.
The root remains visible, and children are traversed in the required sorted order.

Search uses a derived text index over searchable node labels.
Submitting a query returns matching node IDs and enough ancestor context to distinguish results.
Selecting a result expands its ancestor path, selects the target node, and asks React Flow to bring the node into view.
This keeps search, navigation, and rendering coordinated without duplicating taxonomy state across components.

Domain and derivation logic should be pure TypeScript where practical.
Hierarchy operations, validation rules, sorting, search matching, breadcrumb calculation, and graph layout derivation
should be testable without rendering React components.
React render logic must stay side-effect free, following React's rule that
[components and hooks must be pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure).

## Persistence Boundary

Taxonomy storage is a replaceable adapter behind the taxonomy workspace.
The taxonomy workspace should depend on taxonomy persistence capabilities.
Presentational UI components should call workspace commands and should not call IndexedDB or storage adapters directly.

IndexedDB is the current local adapter.
It should persist canonical flat node records and storage metadata such as schema version and update timestamp.
It should not persist derived indexes, visible graph layout, search results, selected node details, or React Flow view
models.

The storage boundary should expose load and save operations for taxonomy snapshots.
Keeping this boundary small leaves room for backend synchronization, import/export, and migrations without rewriting
page or component code.

Effects may synchronize React with browser storage.
Effects should not derive taxonomy data that can be calculated during render.
This follows React's guidance in
[You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect).
