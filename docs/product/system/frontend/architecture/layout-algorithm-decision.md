# Layout Algorithm Decision

> [!NOTE]
> This decision owns why the taxonomy canvas uses D3 hierarchy for canonical tree layout.
> Update it when layout constraints change or IAM Atlas adopts a different graph-layout strategy.

The canonical taxonomy canvas renders a rooted tree, not an arbitrary graph.
For the broader frontend structure, read [Frontend Architecture](frontend-architecture.md).

## Decision

Use the D3 hierarchy `tree` layout to compute node positions for the visible canonical taxonomy tree.
React Flow remains responsible for rendering, pan, zoom, fit-view behavior, node interaction, and edge display.

The layout module owns only deterministic coordinate derivation from a visible taxonomy tree.
It does not own canonical taxonomy mutation, persistence, or React Flow interaction state.

## Decision Drivers

- IAM Atlas visualizes a rooted taxonomy tree, not an arbitrary graph.
- Parent-child relationships must stay visually explainable.
- Sibling order must remain deterministic after expand, collapse, search reveal, create, edit, and delete actions.
- The first implementation uses fixed taxonomy node dimensions derived from the design system.
- Layout derivation should be testable without a browser.
- The implementation should stay small enough for maintainers and AI agents to reason about.

## Selected Option

D3 hierarchy `tree` implements the tidy-tree algorithm family for hierarchical data.
That family fits IAM Atlas because the canonical taxonomy has one root and every non-root node has exactly one parent.

The visible tree is built from canonical taxonomy records after collapsed subtrees are removed.
Children are sorted in ascending alphabetical order by `shortLabel` before layout so sibling order is stable.
D3 then computes compact coordinates for fixed-size taxonomy nodes.
React Flow receives the resulting node and edge view models.

The option keeps graph rendering and graph layout separate.
It also keeps the layout function close to pure data transformation, which makes it suitable for unit tests.

## Alternatives Considered

| Option           | Fit for IAM Atlas                                          | Reason not selected now                                      |
|------------------|-------------------------------------------------------------|--------------------------------------------------------------|
| D3 `cluster`     | Useful for dendrogram-style hierarchical views.             | Aligns leaves for analysis rather than workspace navigation. |
| Dagre            | Useful for directed graph layering.                         | More general than the current single-root taxonomy requires. |
| ELK Layered      | Useful for complex graphs with ports and constraints.       | Adds weight before IAM Atlas has those graph requirements.   |
| Force layouts    | Useful for exploratory networks.                            | Produces less stable positions for editing-oriented flows.   |
| Manual layout    | Possible for a small tree.                                  | Would duplicate solved tree-layout behavior.                 |

## Constraints

The selected option assumes fixed node dimensions and compact spacing in the canonical tree view.
If IAM Atlas needs mixed node sizes in the same tree, layout behavior must be reviewed before the design is treated as
stable.

The selected option also assumes the canonical taxonomy remains a tree.
Cross-links, arbitrary relationship graphs, compound nodes, or edge-routing constraints belong to future graph modes or
a revised layout decision.

## When to Revisit

Revisit this decision if IAM Atlas needs:

- mixed node dimensions in the canonical tree view;
- visible non-tree relationships inside the same primary graph;
- compound or nested graph groups;
- port-aware edge routing;
- collaborative graph editing;
- partial loading of very large taxonomy sections;
- a general diagram model beyond the IAM taxonomy tree.

## Related Sources

- [Frontend Architecture](frontend-architecture.md)
- [TAX-FEAT-02](../../features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md)
- [Limitations and Extension Points](../../features/limitations-and-extension-points.md)
- [D3 hierarchy](https://d3js.org/d3-hierarchy)
- [D3 tree](https://d3js.org/d3-hierarchy/tree)
- [React Flow](https://reactflow.dev)
