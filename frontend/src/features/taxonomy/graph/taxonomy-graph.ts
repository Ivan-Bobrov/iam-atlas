import { hierarchy, tree } from "d3-hierarchy"

import type { Edge, Node, XYPosition } from "@xyflow/react"

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export const TAXONOMY_NODE_TYPE = "taxonomyNode"

export const TAXONOMY_NODE_DIMENSIONS = {
  height: 50,
  width: 150,
} as const

const TAXONOMY_LAYOUT_GAP = {
  horizontal: 210,
  vertical: 160,
} as const

type TaxonomyTreeDatum = {
  children: readonly TaxonomyTreeDatum[]
  node: TaxonomyNode
}

const taxonomyTreeLayout = tree<TaxonomyTreeDatum>().nodeSize([
  TAXONOMY_NODE_DIMENSIONS.width + TAXONOMY_LAYOUT_GAP.horizontal,
  TAXONOMY_NODE_DIMENSIONS.height + TAXONOMY_LAYOUT_GAP.vertical,
])

export type TaxonomyGraphNodeData = {
  fullLabel: string
  hasChildren: boolean
  nodeId: string
  shortLabel: string
}

export type TaxonomyGraphNode = Node<
  TaxonomyGraphNodeData,
  typeof TAXONOMY_NODE_TYPE
>

export type TaxonomyGraphEdge = Edge

export type TaxonomyGraph = {
  edges: TaxonomyGraphEdge[]
  nodes: TaxonomyGraphNode[]
}

function normalizeCoordinate(value: number) {
  return Object.is(value, -0) ? 0 : value
}

function countChildrenByParentId(nodes: readonly TaxonomyNode[]) {
  const childCounts = new Map<string, number>()

  for (const node of nodes) {
    if (node.parentId === null) {
      continue
    }

    childCounts.set(node.parentId, (childCounts.get(node.parentId) ?? 0) + 1)
  }

  return childCounts
}

function getRootLayoutPosition(rootNode: TaxonomyNode): XYPosition {
  const rootDatum: TaxonomyTreeDatum = {
    children: [],
    node: rootNode,
  }
  const rootHierarchy = hierarchy(rootDatum, (datum) => datum.children)
  const laidOutRoot = taxonomyTreeLayout(rootHierarchy)

  return {
    x: normalizeCoordinate(laidOutRoot.x),
    y: normalizeCoordinate(laidOutRoot.y),
  }
}

export function deriveTaxonomyGraph(
  nodes: readonly TaxonomyNode[]
): TaxonomyGraph {
  const rootNode = nodes.find((node) => node.parentId === null)

  if (!rootNode) {
    return {
      edges: [],
      nodes: [],
    }
  }

  const childCounts = countChildrenByParentId(nodes)
  const position = getRootLayoutPosition(rootNode)

  return {
    edges: [],
    nodes: [
      {
        ariaLabel: `${rootNode.fullLabel} taxonomy root node`,
        ariaRole: "group",
        connectable: false,
        data: {
          fullLabel: rootNode.fullLabel,
          hasChildren: (childCounts.get(rootNode.id) ?? 0) > 0,
          nodeId: rootNode.id,
          shortLabel: rootNode.shortLabel,
        },
        deletable: false,
        draggable: false,
        focusable: true,
        height: TAXONOMY_NODE_DIMENSIONS.height,
        id: rootNode.id,
        position,
        selectable: false,
        style: {
          height: TAXONOMY_NODE_DIMENSIONS.height,
          width: TAXONOMY_NODE_DIMENSIONS.width,
        },
        type: TAXONOMY_NODE_TYPE,
        width: TAXONOMY_NODE_DIMENSIONS.width,
      },
    ],
  }
}
