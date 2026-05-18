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
  isExpanded: boolean
  nodeId: string
  onToggleExpanded?: (nodeId: string) => void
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

function compareTaxonomyNodesByShortLabel(
  firstNode: TaxonomyNode,
  secondNode: TaxonomyNode
) {
  return firstNode.shortLabel.localeCompare(secondNode.shortLabel)
}

function indexChildrenByParentId(nodes: readonly TaxonomyNode[]) {
  const childrenByParentId = new Map<string, TaxonomyNode[]>()

  for (const node of nodes) {
    if (node.parentId === null) {
      continue
    }

    const children = childrenByParentId.get(node.parentId) ?? []

    children.push(node)
    childrenByParentId.set(node.parentId, children)
  }

  for (const children of childrenByParentId.values()) {
    children.sort(compareTaxonomyNodesByShortLabel)
  }

  return childrenByParentId
}

function buildVisibleTaxonomyTree(
  node: TaxonomyNode,
  childrenByParentId: ReadonlyMap<string, readonly TaxonomyNode[]>,
  expandedNodeIds: ReadonlySet<string>
): TaxonomyTreeDatum {
  const children = childrenByParentId.get(node.id) ?? []

  if (!expandedNodeIds.has(node.id)) {
    return {
      children: [],
      node,
    }
  }

  return {
    children: children.map((childNode) =>
      buildVisibleTaxonomyTree(childNode, childrenByParentId, expandedNodeIds)
    ),
    node,
  }
}

function createTaxonomyGraphNode(
  datum: TaxonomyTreeDatum,
  position: XYPosition,
  childrenByParentId: ReadonlyMap<string, readonly TaxonomyNode[]>,
  expandedNodeIds: ReadonlySet<string>,
  onToggleExpanded?: (nodeId: string) => void
): TaxonomyGraphNode {
  const childCount = childrenByParentId.get(datum.node.id)?.length ?? 0
  const isRootNode = datum.node.parentId === null

  return {
    ariaLabel: `${datum.node.fullLabel} taxonomy ${isRootNode ? "root " : ""}node`,
    ariaRole: "group",
    connectable: false,
    data: {
      fullLabel: datum.node.fullLabel,
      hasChildren: childCount > 0,
      isExpanded: expandedNodeIds.has(datum.node.id),
      nodeId: datum.node.id,
      ...(onToggleExpanded ? { onToggleExpanded } : {}),
      shortLabel: datum.node.shortLabel,
    },
    deletable: false,
    draggable: false,
    focusable: true,
    height: TAXONOMY_NODE_DIMENSIONS.height,
    id: datum.node.id,
    position,
    selectable: false,
    style: {
      height: TAXONOMY_NODE_DIMENSIONS.height,
      width: TAXONOMY_NODE_DIMENSIONS.width,
    },
    type: TAXONOMY_NODE_TYPE,
    width: TAXONOMY_NODE_DIMENSIONS.width,
  }
}

function createTaxonomyGraphEdge(
  parentNodeId: string,
  childNodeId: string
): TaxonomyGraphEdge {
  return {
    id: `${parentNodeId}->${childNodeId}`,
    focusable: false,
    source: parentNodeId,
    style: {
      stroke: "var(--primary)",
      strokeWidth: "var(--taxonomy-connector-stroke)",
    },
    target: childNodeId,
    type: "step",
  }
}

export function deriveExpandableTaxonomyNodeIds(
  nodes: readonly TaxonomyNode[]
) {
  const childrenByParentId = indexChildrenByParentId(nodes)

  return new Set(childrenByParentId.keys())
}

export function deriveTaxonomyGraph(
  nodes: readonly TaxonomyNode[],
  expandedNodeIds: ReadonlySet<string> = deriveExpandableTaxonomyNodeIds(nodes),
  onToggleExpanded?: (nodeId: string) => void
): TaxonomyGraph {
  const rootNode = nodes.find((node) => node.parentId === null)

  if (!rootNode) {
    return {
      edges: [],
      nodes: [],
    }
  }

  const childrenByParentId = indexChildrenByParentId(nodes)
  const visibleTree = buildVisibleTaxonomyTree(
    rootNode,
    childrenByParentId,
    expandedNodeIds
  )
  const rootHierarchy = hierarchy(visibleTree, (datum) => datum.children)
  const laidOutRoot = taxonomyTreeLayout(rootHierarchy)
  const graphNodes: TaxonomyGraphNode[] = []
  const graphEdges: TaxonomyGraphEdge[] = []

  for (const hierarchyNode of laidOutRoot.descendants()) {
    graphNodes.push(
      createTaxonomyGraphNode(
        hierarchyNode.data,
        {
          x: normalizeCoordinate(hierarchyNode.x),
          y: normalizeCoordinate(hierarchyNode.y),
        },
        childrenByParentId,
        expandedNodeIds,
        onToggleExpanded
      )
    )

    if (hierarchyNode.parent) {
      graphEdges.push(
        createTaxonomyGraphEdge(
          hierarchyNode.parent.data.node.id,
          hierarchyNode.data.node.id
        )
      )
    }
  }

  return {
    edges: graphEdges,
    nodes: graphNodes,
  }
}
