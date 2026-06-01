# Frontend Architecture

> [!NOTE]
> This explanation owns React responsibility boundaries, data flow, persistence, graph rendering, and render-safety
> guidance.
> Update it when frontend ownership boundaries or durable architecture decisions change.

Stable source ownership is defined in [Repository Structure](../../../../process/repository-structure.md).

IAM Atlas uses a feature-oriented React architecture.
Route surfaces, reusable components, taxonomy features, and persistence adapters each have a clear boundary.
That structure keeps taxonomy behavior understandable while leaving room for local-first persistence, graph rendering,
and later synchronization work.

## Architecture Goals

- Keep route surfaces focused on page composition.
- Keep reusable components independent from taxonomy domain rules.
- Keep taxonomy data canonical, validated, and separate from derived view models.
- Keep browser storage behind a replaceable adapter.
- Keep graph layout deterministic enough to test as pure TypeScript derivation logic.

IAM Atlas does not use a strict MVC or MVVM structure.
When feature state grows, prefer feature-level hooks, reducers, and pure derivation functions before adding broader
state libraries.

## Boundaries

| Boundary              | Owns                                                               | Does not own                                                       |
|-----------------------|--------------------------------------------------------------------|--------------------------------------------------------------------|
| Route surfaces        | Page composition, route entry, app-shell coordination.             | Taxonomy hierarchy rules, persistence details, reusable UI policy. |
| Reusable components   | Domain-neutral UI primitives and visual variants.                  | Node identifiers, parent-child rules, local storage commands.      |
| Taxonomy workspace    | Taxonomy state, commands, derived views, workflow status.          | Browser storage implementation details.                            |
| Persistence adapters  | Loading, validating, and saving complete taxonomy snapshots.       | React component state or rendered graph view models.               |
| Layout derivation     | Visible-tree conversion, mirrored coordinates, and local edge paths. | Canonical taxonomy mutation or React Flow interaction state.       |

Dependencies should flow from route composition toward feature behavior, then toward domain logic or replaceable
adapters.
Reusable components may be used by taxonomy features, but reusable components must not import taxonomy-specific types or
commands.

## Route Surfaces

The app exposes Home and Taxonomy route surfaces.
The root application shell owns persistent page structure, primary navigation, active route semantics, and lightweight
route-entry animation.

Home is the public orientation route.
It combines static product messaging, a non-interactive taxonomy preview, and the shell signal that hides primary
navigation while the hero owns the viewport.

Taxonomy is the workspace route.
It composes the taxonomy canvas, search, sidebar, forms, and import/export controls.
Workspace modes such as browse, search, details, edit, create child, and import result stay inside the taxonomy feature
instead of becoming separate routes.

The Taxonomy route is loaded lazily so the Home route does not eagerly load graph and taxonomy workspace code.

## Reusable Components

Reusable components represent domain-neutral interface concepts.
Examples include buttons, inputs, navigation items, panels, and floating controls.
Their APIs should expose typed visual variants, interaction states, and layout options.

Taxonomy-specific components stay inside the taxonomy feature when their props or behavior depend on node identifiers,
parent-child relationships, selected-node context, collapse state, source citations, validation rules, or persistence
commands.
This keeps the shared component layer stable while taxonomy behavior changes.

Figma-generated markup is reference material.
Implementation should translate visual intent into maintainable React components and local CSS or Tailwind utilities.
Document durable design-system guidance in
[UI Design Foundations](../ui-ux-design/ui-design-foundations.md), not in individual feature specs.

## Taxonomy Workspace

The taxonomy workspace is the interactive feature boundary.
It coordinates canonical taxonomy records, workflow state, pure domain operations, derived view models, and persistence
commands.

The workspace should expose intent-level commands to React components.
Examples include selecting a node, toggling expansion, opening a sidebar mode, submitting a node form, deleting a
subtree, importing a bundle, exporting a bundle, and revealing a search result.
Components should call these commands instead of reimplementing hierarchy rules locally.

Canonical taxonomy records, selected identifiers, expanded identifiers, sidebar mode, form drafts, and workflow status
may be React state.
Search results, breadcrumbs, selected-node details, validation summaries, visible tree records, graph nodes, and graph
edges should usually be derived during render from the latest state.

## Data Flow

The taxonomy UI is driven by canonical node records and derived view models.
The node contract is documented in [Taxonomy Node Schema](../../features/taxonomy/taxonomy-node-schema.md).

```mermaid
flowchart LR
    Bundle["Bundled canonical taxonomy JSON"]
    Adapter["Taxonomy storage adapter"]
    Snapshot["IndexedDB active snapshot"]
    Records["Canonical node records"]
    Indexes["Derived hierarchy and search indexes"]
    Visible["Visible tree"]
    Layout["Mirrored outline layout"]
    Graph["React Flow nodes and edges"]
    UI["Canvas, search, and sidebar UI"]
    Bundle --> Adapter
    Adapter --> Snapshot
    Snapshot --> Records
    Records --> Indexes
    Indexes --> Visible
    Visible --> Layout
    Layout --> Graph
    Graph --> UI
    Indexes --> UI
```

Derived structures may include node lookups, parent lookups, ancestor paths, children sorted in ascending alphabetical
`shortLabel` order, search matches, visible nodes, and graph view models.
They should be rebuilt from canonical records after taxonomy-changing commands complete.

## Persistence Boundary

IndexedDB is the current local persistence adapter.
The adapter stores one active local taxonomy snapshot initialized from the bundled canonical taxonomy JSON.
The snapshot contains canonical flat node records and storage metadata such as schema version, base canonical revision,
update timestamp, and deterministic fingerprints.

The adapter must not persist derived indexes, search results, selected-node details, visible graph layout, or React Flow
view models.
Those structures are reconstructed from canonical records.

The storage boundary exposes load and guarded save operations for complete taxonomy snapshots.
Complete snapshots fit the present taxonomy size and keep validation simple because validity is a whole-structure
concern.
Exactly one root, no orphan nodes, no cycles, unique identifiers, and valid parent references are easier to preserve
when the workspace saves a validated complete snapshot.

Taxonomy-changing commands should pass through one workspace mutation path.
Each save should be written against the latest committed active snapshot fingerprint.
If another tab or delayed writer changes the snapshot first, the guarded save should fail instead of replacing newer
local work.

When the app ships a newer bundled canonical taxonomy, the adapter preserves customized local data unless it can prove
the local snapshot still matches the canonical revision it was based on.
This favors local data preservation over silent canonical replacement.

Per-node IndexedDB records are intentionally deferred.
Revisit them only if IAM Atlas needs partial loading, persistent history, collaboration, backend synchronization, or
merge workflows that complete snapshots cannot support well.

## Graph Rendering

React Flow is the rendering adapter for pan, zoom, fit-view behavior, nodes, edges, and graph interaction surfaces.
React Flow receives view models derived from taxonomy records.
It must not become the canonical taxonomy store.

IAM Atlas derives deterministic mirrored outline coordinates for the visible taxonomy tree.
React Flow renders those coordinates, taxonomy node components, taxonomy edge components, pan, zoom, and fit-view
interactions.
D3 hierarchy may support tree traversal, but coordinate placement remains local IAM Atlas TypeScript.
Taxonomy edge routing is local to the mirrored outline view.
Each parent-child link uses a parent-side vertical trunk and a horizontal stub to the child side midpoint instead of
React Flow's generic `step` edge.
The [Layout Algorithm Decision](layout-algorithm-decision.md) explains why this local layout owns coordinate derivation.

Floating canvas chrome, such as zoom and fit-view controls, may use React Flow context while remaining outside the
clipped graph surface.
This keeps graph overflow contained without clipping floating controls.

## Search Derivation

Search derives literal, case-insensitive matches from canonical taxonomy fields.
The workspace maps matches back to node identifiers, ancestor paths, and reveal commands.

User-facing behavior belongs in the taxonomy navigation feature spec.
See [TAX-FEAT-02](../../features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md).
Architecture docs should describe how search is derived, not restate every interaction requirement.

## Render Safety

Derive taxonomy view data during render or memoized pure computation when possible.
Use effects for synchronization with browser APIs, storage, route-level side effects, or external systems.

Components and hooks should avoid mutating canonical node arrays in place.
Mutation commands should return new canonical records and let derived structures rebuild from that source.

The testing strategy for these boundaries is documented in
[Testing Strategy](../../../../process/testing-strategy.md).
