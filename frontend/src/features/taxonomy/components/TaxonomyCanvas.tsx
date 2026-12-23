import {
  ReactFlow,
  type EdgeTypes,
  type NodeOrigin,
  type NodeTypes,
} from "@xyflow/react"

import { TaxonomyNodeCard } from "./TaxonomyNodeCard"
import { TaxonomyOutlineEdge } from "./TaxonomyOutlineEdge"
import {
  TAXONOMY_CANVAS_MAX_ZOOM,
  TAXONOMY_CANVAS_MIN_ZOOM,
  taxonomyInitialFitViewOptions,
} from "./taxonomy-canvas-viewport"

import {
  TAXONOMY_EDGE_TYPE,
  TAXONOMY_NODE_TYPE,
  type TaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"

const taxonomyEdgeTypes = {
  [TAXONOMY_EDGE_TYPE]: TaxonomyOutlineEdge,
} satisfies EdgeTypes

const taxonomyNodeTypes = {
  [TAXONOMY_NODE_TYPE]: TaxonomyNodeCard,
} satisfies NodeTypes

const taxonomyNodeOrigin: NodeOrigin = [0.5, 0.5]

const taxonomyProOptions = {
  hideAttribution: true,
} as const

type TaxonomyCanvasProps = {
  graph: TaxonomyGraph
}

export function TaxonomyCanvas({ graph }: TaxonomyCanvasProps) {
  return (
    <div
      aria-label="Taxonomy canvas"
      className="box-border h-svh min-h-[24rem] w-full overflow-hidden px-0 py-5"
      role="region"
    >
      <ReactFlow
        className="h-full w-full bg-background"
        deleteKeyCode={null}
        edges={graph.edges}
        edgesFocusable={false}
        elementsSelectable={false}
        fitView
        fitViewOptions={taxonomyInitialFitViewOptions}
        forceColorMode="light"
        maxZoom={TAXONOMY_CANVAS_MAX_ZOOM}
        minZoom={TAXONOMY_CANVAS_MIN_ZOOM}
        nodeOrigin={taxonomyNodeOrigin}
        edgeTypes={taxonomyEdgeTypes}
        nodeTypes={taxonomyNodeTypes}
        nodes={graph.nodes}
        nodesConnectable={false}
        nodesDraggable={false}
        panOnScroll
        proOptions={taxonomyProOptions}
        selectNodesOnDrag={false}
        zoomOnDoubleClick={false}
      />
    </div>
  )
}
