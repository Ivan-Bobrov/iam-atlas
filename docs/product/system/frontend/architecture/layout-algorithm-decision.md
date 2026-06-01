# Layout Algorithm Decision

> [!NOTE]
> This decision owns why the taxonomy canvas uses a local mirrored vertical outline layout.
> Update it when layout constraints change or IAM Atlas adopts a different graph-layout strategy.

The canonical taxonomy canvas renders a rooted tree, not an arbitrary graph.
For the broader frontend structure, read [Frontend Architecture](frontend-architecture.md).

## Decision

Use a local mirrored vertical outline layout to compute node positions for the visible canonical taxonomy tree.
React Flow remains responsible for rendering nodes and edges, pan, zoom, fit-view behavior, and node interaction.
D3 hierarchy may still support hierarchy traversal, but it no longer computes final coordinates.

The layout module owns only deterministic graph-view derivation from a visible taxonomy tree.
It does not own canonical taxonomy mutation, persistence, or React Flow interaction state.
IAM Atlas also owns the simple taxonomy edge paths that make the mirrored outline view readable.

## Decision Drivers

- IAM Atlas visualizes a rooted taxonomy tree, not an arbitrary graph.
- Parent-child relationships must stay visually explainable.
- Sibling order must remain deterministic after expand, collapse, search reveal, create, edit, and delete actions.
- Large sibling sets should not force the canonical tree view to become extremely wide.
- The first implementation uses fixed taxonomy node dimensions derived from the design system.
- Layout derivation should be testable without a browser.
- The implementation should stay small enough for maintainers and AI agents to reason about.

## Selected Option

IAM Atlas builds the visible tree from canonical taxonomy records after collapsed subtrees are removed.
Children are sorted in ascending alphabetical order by `shortLabel` before layout so sibling order is stable.
The root stays centered at the top of the graph.
Sorted root children are split by half across the mirrored sides.
The first half is assigned to the left side and the second half is assigned to the right side.
A single root child belongs to the left side.

Each side receives an independent vertical row counter so both sides begin near the top of the canvas.
Descendants stack top-to-bottom in sorted traversal order and indent farther outward by visible depth.
Local TypeScript computes these coordinates from fixed taxonomy node dimensions and layout gaps.
React Flow receives the resulting node and edge view models.
Taxonomy edges use a local React Flow edge component rather than React Flow's generic `step` edge.
Each parent-child link runs down from the parent handle as a parent-side vertical trunk, then across to the child side
midpoint as a horizontal stub.
This matches the mirrored outline layout and avoids duplicated vertical rails near child nodes.

The option keeps graph rendering and graph layout separate.
It also keeps the layout function close to pure data transformation, which makes it suitable for unit tests.

## Alternatives Considered

| Option        | Fit for IAM Atlas                                     | Reason not selected now                                      |
| ------------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| D3 `tree`     | Useful for compact tidy-tree diagrams.                | Spreads large sibling sets across the horizontal axis.       |
| D3 `cluster`  | Useful for dendrogram-style hierarchical views.       | Aligns leaves for analysis rather than workspace navigation. |
| Dagre         | Useful for directed graph layering.                   | More general than the current single-root taxonomy requires. |
| ELK Layered   | Useful for complex graphs with ports and constraints. | Adds weight before IAM Atlas has those graph requirements.   |
| Force layouts | Useful for exploratory networks.                      | Produces less stable positions for editing-oriented flows.   |

## Constraints

The selected option assumes fixed node dimensions and deterministic spacing in the canonical tree view.
Mixed node sizes require a revised layout review before this decision is treated as stable.

The mirrored side split is derived from sorted root children and is not hard-coded to IAM taxonomy node identifiers.
For the canonical taxonomy, this places Access Management on the left and Identity Management on the right.

The selected option also assumes the canonical taxonomy remains a tree.
Cross-links, arbitrary relationship graphs, compound nodes, ports, or advanced edge-routing constraints belong to future
graph modes.
They may also require a revised layout decision.

## When to Revisit

Revisit this decision if IAM Atlas needs:

- mixed node dimensions in the canonical tree view;
- visible non-tree relationships inside the same primary graph;
- compound or nested graph groups;
- advanced port-aware edge routing;
- collaborative graph editing;
- partial loading of very large taxonomy sections;
- a general diagram model beyond the IAM taxonomy tree.

## Related Sources

- [Frontend Architecture](frontend-architecture.md)
- [TAX-FEAT-02](../../features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md)
- [Limitations and Extension Points](../../features/limitations-and-extension-points.md)
- [D3 hierarchy](https://d3js.org/d3-hierarchy)
- [React Flow](https://reactflow.dev)
