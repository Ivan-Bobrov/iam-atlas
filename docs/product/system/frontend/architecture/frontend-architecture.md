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
The root application uses a React Router app shell around the route surfaces.
The shell owns app-wide page structure, persistent primary navigation, and lightweight route-entry animation.
Child routes render their page surfaces through the shell outlet.

The primary navigation stays mounted across Home and Taxonomy route changes.
This keeps navigation state stable and lets React Router handle active link semantics.
The Taxonomy route is loaded lazily so visiting Home does not eagerly load the taxonomy workspace code.
Route surfaces may still influence shell chrome when that behavior belongs to the page contract.
The Home route uses this route-to-shell signal to keep the primary navigation hidden, inert, and unavailable to
assistive technologies while the hero fills the viewport.
After the Home hero scrolls away, the same mounted navigation becomes visible again.

- The Home route composes static product information, a non-interactive taxonomy preview, and the shell navigation
  visibility signal.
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

The taxonomy UI is driven by a pipeline from bundled canonical taxonomy data and local stored node records to rendered
graph elements.
The node schema itself is documented in [Node Schema](../../features/taxonomy/taxonomy-node-schema.md).
This section describes how the frontend loads, stores, derives, and renders that data without repeating the schema.

```mermaid
flowchart LR
    CanonicalJson["Bundled canonical taxonomy JSON"]
    Adapter["Taxonomy storage adapter"]
    Storage["IndexedDB active snapshot"]
    Canonical["Canonical node records"]
    Indexes["Derived hierarchy and search indexes"]
    Visible["Visible tree"]
    Layout["D3 tidy-tree layout"]
    Graph["React Flow nodes and edges"]
    UI["Canvas, search, and sidebar UI"]
    CanonicalJson --> Adapter
    Adapter --> Storage
    Storage --> Canonical
    Canonical --> Indexes
    Indexes --> Visible
    Visible --> Layout
    Layout --> Graph
    Graph --> UI
    Indexes --> UI
```

### Persistence Boundary

Taxonomy storage is a replaceable adapter behind the taxonomy workspace.
The taxonomy workspace should depend on taxonomy persistence capabilities.
Presentational UI components should call workspace commands and should not call IndexedDB or storage adapters directly.

IndexedDB is the current local adapter.
It stores one active local taxonomy snapshot initialized from the bundled canonical taxonomy JSON.
The active snapshot contains canonical flat node records and storage metadata such as schema version, base canonical
revision, update timestamp, and deterministic fingerprints.
It must not persist derived indexes, visible graph layout, search results, selected node details, or React Flow view
models.
The taxonomy data boundary must validate complete taxonomy node records and hierarchy when it accepts data from bundled
canonical JSON, imported canonical bundles, or persisted IndexedDB snapshots.
This keeps canonical data, JSON exchange, and local persistence aligned to the same runtime schema instead of relying on
casts or shallow adapter checks.

The storage boundary exposes load and guarded save operations for complete taxonomy snapshots.
Snapshot storage is the preferred first implementation because IAM Atlas currently works with modest taxonomy sizes and
because taxonomy validity is a whole-structure concern.
Exactly one root, no orphan nodes, no cycles, and unique identifiers are easier to preserve when the workspace saves a
validated complete snapshot.
Taxonomy-changing workspace commands must be serialized through one workspace mutation path.
Each user-initiated save must be written against the latest committed active snapshot fingerprint, so an older pending
operation cannot overwrite a newer active taxonomy snapshot.
If another tab or delayed writer changes the active snapshot first, the guarded save must fail instead of replacing that
newer taxonomy state.

When the app ships a newer bundled canonical taxonomy, the adapter compares the existing local snapshot with the
canonical revision it was based on.
If the local snapshot is still identical to that base canonical data, the adapter may replace it with the newer bundled
canonical snapshot.
If the local snapshot has been customized, or if missing metadata prevents the adapter from proving that it is
unchanged, the adapter preserves the local snapshot and reports that it is based on an older canonical revision.
This favors local data preservation over silent canonical updates.

Per-node IndexedDB records are intentionally deferred.
They should be reconsidered only if IAM Atlas grows enough to need partial loading, larger storage-level indexes,
persistent history, collaboration, or merge workflows that cannot be served well by complete snapshots.

JSON import and export use this same complete-snapshot boundary.
The exchange workflow transforms between a public canonical taxonomy JSON bundle and the active local snapshot without
making UI components depend on IndexedDB.
Imported bundles are validated before they replace the active taxonomy content in the snapshot.
Import preserves IndexedDB-only base canonical metadata, so public bundle revisions remain review metadata unless a
maintainer promotes the exported JSON into bundled canonical data.
Exported bundles omit browser-storage metadata and derived UI state.
The current UI exposes these actions through the existing `Taxonomy/CanvasToolbar` visual surface.
This intentionally extends the design-system toolbar from viewport-only controls to taxonomy workspace exchange actions
while preserving the same floating-control spacing, icon size, radius, and shadow treatment.

Keeping this boundary small leaves room for backend synchronization and migrations without rewriting page or component
code.

Effects may synchronize React with browser storage.
Effects should not derive taxonomy data that can be calculated during render.
This follows React's guidance in
[You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect).

### Canonical Data And Derived Structures

Node data comes from the taxonomy storage boundary.
After loading, the workspace keeps canonical node records separate from derived structures.
The derived structures support lookup by node ID, lookup by parent ID, ancestor paths, sorted traversal, and search.

Creation, movement, and deletion update canonical node records first.
After canonical data changes, the workspace rebuilds the affected derived indexes, visible tree, layout, and graph view
models.

### React Flow Rendering Adapter

The canvas uses React Flow as the rendering adapter for pan, zoom, fit-view, rendered nodes, and rendered edges.
React Flow receives view models derived from taxonomy data.
It must not become the canonical taxonomy store.
Floating canvas chrome, such as zoom and fit-view controls, may use React Flow context while remaining outside the
clipped graph surface.
This keeps graph overflow contained without clipping floating control shadows.

### Visible Tree And Layout Pipeline

Node positions are produced by a deterministic tidy-tree layout over the visible taxonomy tree.
The layout first removes collapsed subtrees from the visible tree.
It then builds a single-root D3 hierarchy from sorted taxonomy records and applies the D3 tree layout.

The canonical taxonomy canvas uses fixed taxonomy node dimensions derived from the Figma design system.
This constraint keeps layout behavior predictable and keeps the first layout implementation small.
If IAM Atlas later needs different node sizes in the same canonical tree view, the layout decision must be revisited.

Expansion, collapse, and search reveal only need to recompute the visible tree, layout, and graph view models.

### Layout Algorithm Selection

IAM Atlas needs a layout algorithm for a rooted taxonomy tree rendered through React Flow.
The selected algorithm must preserve parent-child hierarchy.
It must fit fixed taxonomy node dimensions derived from the design system.
It must also keep alphabetically sorted sibling order stable, produce predictable positions after expand and collapse
actions, and remain simple enough to test as pure TypeScript derivation logic.

The canonical taxonomy canvas is treated as a tree visualization, not as a general graph layout problem.
React Flow remains responsible for rendering, pan, zoom, fit-view behavior, node interaction, and edge display.
The layout module remains responsible only for deriving deterministic node coordinates from the visible taxonomy tree.

The relevant algorithm families and implementation options are:

- **Tidy-tree algorithm family.**
  The [D3 tree](https://d3js.org/d3-hierarchy/tree) documentation describes a layout based on the Reingold-Tilford
  tidy-tree algorithm, improved by Buchheim et al. to run in linear time.
  This family fits IAM Atlas because the canonical taxonomy is a single-root tree.
  It preserves an explainable parent-child structure and supports deterministic sibling ordering before layout.
- **D3 hierarchy implementation.**
  [D3 hierarchy](https://d3js.org/d3-hierarchy) provides [`tree`](https://d3js.org/d3-hierarchy/tree) and
  [`cluster`](https://d3js.org/d3-hierarchy/cluster) layouts for hierarchical data.
  D3 `tree` is the selected implementation for the canonical taxonomy layout because it implements the tidy-tree family
  directly.
  D3 `cluster` remains a related reference, but it aligns leaves for dendrogram-style analysis rather than taxonomy
  editing.
  For React Flow usage, D3 `tree` effectively assumes uniform node dimensions during layout.
  That matches IAM Atlas only while taxonomy nodes stay fixed-size.
- **Layered directed-graph layouts.**
  [Dagre](https://github.com/dagrejs/dagre/wiki), ELK Layered, and Graphviz `dot` belong to this broader family.
  ELK Layered is documented in the
  [ELK reference](https://eclipse.dev/elk/reference/algorithms/org-eclipse-elk-layered.html).
  These algorithms are good for directed graphs, dependency diagrams, routed edges, ports, and compound diagrams.
  Dagre is the simplest React Flow-oriented runner-up, while ELK is the stronger future fallback for advanced diagrams.
- **Force, constraint, and general graph layouts.**
  [D3 force](https://d3js.org/d3-force/simulation), [WebCoLa](https://github.com/tgdwyer/WebCola), and
  [Cytoscape.js layouts](https://js.cytoscape.org/#layouts) are useful for organic network views, graph analysis,
  grouping, or constraint-based diagrams.
  They are weaker defaults for a stable taxonomy browser because they are broader than the canonical tree problem.
  They are also often iterative or tied to a different graph-rendering model.

| Option                               | Examples                         | Best for                      | IAM Atlas fit              |
|--------------------------------------|----------------------------------|-------------------------------|----------------------------|
| Tidy-tree family                     | Reingold-Tilford, Buchheim       | Stable rooted taxonomies.     | Selected algorithm family. |
| D3 hierarchy                         | D3 tree, D3 cluster              | Tree and dendrogram layouts.  | Selected through D3 tree.  |
| Layered directed graph               | Dagre, ELK Layered, Graphviz dot | DAGs and routed diagrams.     | Future fallback.           |
| Force, constraint, and general graph | D3 force, WebCoLa, Cytoscape     | Organic or analytical graphs. | Poor default.              |

The frontend should therefore use D3 hierarchy's tree layout for the canonical taxonomy canvas.
This favors semantic fit over the simplest React Flow integration because IAM Atlas primarily renders a rooted taxonomy,
not an arbitrary directed graph.

This decision introduces one deliberate constraint: taxonomy nodes in the canonical tree view should use fixed layout
dimensions.
That constraint is acceptable for the current design.
Taxonomy nodes are design-system components with predictable visual size.
It also improves layout stability, makes the layout easier to test, and avoids measuring rendered React nodes before
every layout pass.

Dagre remains the closest implementation-oriented alternative.
It should be reconsidered if IAM Atlas later needs a third-party auto-layout quickly, mixed node dimensions, non-tree
cross-links in the same layout, or a layout that follows React Flow's graph model more directly.
ELK should be reconsidered only if IAM Atlas grows into a more complex diagramming tool with compound graphs, ports,
edge routing, or multiple relationship types.

Graphviz, WebCoLa, Cytoscape, and force-directed layouts should remain reference points rather than current choices.
They become relevant only if IAM Atlas moves away from a React Flow-rendered taxonomy tree toward batch diagramming,
constraint-driven graph interaction, or general graph analysis.

### Visibility And Search Behavior

Collapse and expand actions update expansion state, not stored node data.
Expanding a node makes its descendants eligible for the visible tree.
Collapsing a node removes its descendants from the visible tree while preserving them in storage and in canonical state.
The root remains visible, and children are traversed in the required sorted order.

Search follows the same derived-view model as visibility.
The workspace derives results from the currently loaded canonical node records, so search reflects the active taxonomy
without becoming another stored source of truth.
The workspace does not load, save, or synchronize a persisted search index.

The user-facing search is text-oriented and matches stored human-readable node content, not only labels.
Searchable content includes `shortLabel`, `fullLabel`, `description`, optional `notes`, `anchorSource.cite`,
`anchorSource.url`, each `supportingSources[].cite`, and each `supportingSources[].url`.
Structural identifiers such as `id` and `parentId` are outside the user-facing search surface.
Derived breadcrumb labels and hierarchy-context text are also excluded from matching, even though they may be shown with
results to help users distinguish nearby concepts.

Before matching, the query is trimmed.
An empty or whitespace-only query produces no results.
A non-empty query uses locale-aware lowercase literal substring matching against each searchable field value.
Search does not apply fuzzy matching, relevance ranking, tokenization, stemming, or semantic expansion.
This keeps the behavior predictable and easy to test from canonical node records.

Results are centered on nodes rather than individual field hits.
A matching node appears once in the result list.
When several searchable fields match the same query, the result groups those fields as typed match details.
Those details stay attached to the matching node.
Each result also carries hierarchy context derived from ancestor `shortLabel` breadcrumb labels.
The context excludes the matched node's own label, because the result already presents that node as the selectable item.

Search ordering mirrors taxonomy traversal instead of relevance scoring.
The result list starts at the root, visits descendants in hierarchy order, and orders sibling nodes by ascending
`shortLabel`.
This keeps search result order close to the structure users see on the canvas.

Selecting a result reuses the normal navigation pipeline.
The workspace expands the target node's ancestor path, selects the target node, opens node details, closes the search
control, clears the query and expanded match-detail state, and asks React Flow to bring the node into view.
This keeps search, navigation, sidebar state, and rendering coordinated without duplicating taxonomy state across
components.

### Canvas Viewport Behavior

Canvas resizing should not change the tree layout itself.
When a sidebar opens or closes, adjust the React Flow viewport and fit behavior instead of recomputing node positions
from the available screen width.

### Pure Derivation And Render Safety

Domain and derivation logic should be pure TypeScript where practical.
Hierarchy operations, validation rules, sorting, search matching, breadcrumb calculation, and graph layout derivation
should be testable without rendering React components.
React render logic must stay side-effect free, following React's rule that
[components and hooks must be pure](https://react.dev/reference/rules/components-and-hooks-must-be-pure).
