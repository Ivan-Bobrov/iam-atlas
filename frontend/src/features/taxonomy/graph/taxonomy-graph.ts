import { hierarchy, tree } from "d3-hierarchy"

import type { Edge, Node, XYPosition } from "@xyflow/react"

import {
  deriveTaxonomyNodePath,
  indexTaxonomyNodesById,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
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
  onSelectNode?: (nodeId: string) => void
  onToggleExpanded?: (nodeId: string) => void
  shortLabel: string
  visualState: TaxonomyNodeVisualState
}

export type TaxonomyGraphNode = Node<
  TaxonomyGraphNodeData,
  typeof TAXONOMY_NODE_TYPE
>

export type TaxonomyNodeVisualState =
  | "context"
  | "default"
  | "dimmed"
  | "selected"

export type TaxonomyEdgeVisualState = "active" | "default" | "dimmed"

export type TaxonomyGraphEdge = Edge<{
  visualState: TaxonomyEdgeVisualState
}>

export type TaxonomyGraph = {
  edges: TaxonomyGraphEdge[]
  nodes: TaxonomyGraphNode[]
}

type DeriveTaxonomyGraphOptions = {
  expandedNodeIds?: ReadonlySet<string>
  onSelectNode?: (nodeId: string) => void
  onToggleExpanded?: (nodeId: string) => void
  selectedNodeId?: null | string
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
  visualState: TaxonomyNodeVisualState,
  onSelectNode?: (nodeId: string) => void,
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
      ...(onSelectNode ? { onSelectNode } : {}),
      ...(onToggleExpanded ? { onToggleExpanded } : {}),
      shortLabel: datum.node.shortLabel,
      visualState,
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
  childNodeId: string,
  visualState: TaxonomyEdgeVisualState
): TaxonomyGraphEdge {
  return {
    data: {
      visualState,
    },
    id: `${parentNodeId}->${childNodeId}`,
    focusable: false,
    source: parentNodeId,
    style: {
      opacity: visualState === "dimmed" ? 0.2 : 1,
      stroke: "var(--primary)",
      strokeWidth: "var(--taxonomy-connector-stroke)",
    },
    target: childNodeId,
    type: "step",
  }
}

function deriveSelectedPathNodeIds({
  nodesById,
  selectedNodeId,
  visibleNodeIds,
}: {
  nodesById: ReadonlyMap<string, TaxonomyNode>
  selectedNodeId?: null | string
  visibleNodeIds: ReadonlySet<string>
}) {
  if (!selectedNodeId || !visibleNodeIds.has(selectedNodeId)) {
    return []
  }

  const selectedPathNodeIds = deriveTaxonomyNodePath({
    nodeId: selectedNodeId,
    nodesById,
  }).map((node) => node.id)

  return selectedPathNodeIds.every((nodeId) => visibleNodeIds.has(nodeId))
    ? selectedPathNodeIds
    : []
}

function deriveSelectedPathEdgeIds(selectedPathNodeIds: readonly string[]) {
  const selectedPathEdgeIds = new Set<string>()

  for (let index = 1; index < selectedPathNodeIds.length; index += 1) {
    selectedPathEdgeIds.add(
      `${selectedPathNodeIds[index - 1]}->${selectedPathNodeIds[index]}`
    )
  }

  return selectedPathEdgeIds
}

function deriveTaxonomyNodeVisualState({
  nodeId,
  selectedNodeId,
  selectedPathNodeIds,
}: {
  nodeId: string
  selectedNodeId?: null | string
  selectedPathNodeIds: ReadonlySet<string>
}): TaxonomyNodeVisualState {
  if (selectedPathNodeIds.size === 0) {
    return "default"
  }

  if (nodeId === selectedNodeId) {
    return "selected"
  }

  return selectedPathNodeIds.has(nodeId) ? "context" : "dimmed"
}

function deriveTaxonomyEdgeVisualState({
  edgeId,
  hasSelectedPath,
  selectedPathEdgeIds,
}: {
  edgeId: string
  hasSelectedPath: boolean
  selectedPathEdgeIds: ReadonlySet<string>
}): TaxonomyEdgeVisualState {
  if (!hasSelectedPath) {
    return "default"
  }

  return selectedPathEdgeIds.has(edgeId) ? "active" : "dimmed"
}

export function deriveExpandableTaxonomyNodeIds(
  nodes: readonly TaxonomyNode[]
) {
  const childrenByParentId = indexChildrenByParentId(nodes)

  return new Set(childrenByParentId.keys())
}

export function deriveTaxonomyGraph(
  nodes: readonly TaxonomyNode[],
  options: DeriveTaxonomyGraphOptions = {}
): TaxonomyGraph {
  const rootNode = nodes.find((node) => node.parentId === null)

  if (!rootNode) {
    return {
      edges: [],
      nodes: [],
    }
  }

  const childrenByParentId = indexChildrenByParentId(nodes)
  const expandedNodeIds =
    options.expandedNodeIds ?? deriveExpandableTaxonomyNodeIds(nodes)
  const selectedNodeId = options.selectedNodeId ?? null
  const visibleTree = buildVisibleTaxonomyTree(
    rootNode,
    childrenByParentId,
    expandedNodeIds
  )
  const rootHierarchy = hierarchy(visibleTree, (datum) => datum.children)
  const laidOutRoot = taxonomyTreeLayout(rootHierarchy)
  const nodesById = indexTaxonomyNodesById(nodes)
  const graphNodes: TaxonomyGraphNode[] = []
  const graphEdges: TaxonomyGraphEdge[] = []
  const visibleNodeIds = new Set(
    laidOutRoot.descendants().map((hierarchyNode) => hierarchyNode.data.node.id)
  )
  const selectedPathNodeIds = deriveSelectedPathNodeIds({
    nodesById,
    selectedNodeId,
    visibleNodeIds,
  })
  const hasSelectedPath = selectedPathNodeIds.length > 0
  const selectedPathNodeIdSet = new Set(selectedPathNodeIds)
  const selectedPathEdgeIds = deriveSelectedPathEdgeIds(selectedPathNodeIds)

  for (const hierarchyNode of laidOutRoot.descendants()) {
    const visualState = deriveTaxonomyNodeVisualState({
      nodeId: hierarchyNode.data.node.id,
      selectedNodeId,
      selectedPathNodeIds: selectedPathNodeIdSet,
    })

    graphNodes.push(
      createTaxonomyGraphNode(
        hierarchyNode.data,
        {
          x: normalizeCoordinate(hierarchyNode.x),
          y: normalizeCoordinate(hierarchyNode.y),
        },
        childrenByParentId,
        expandedNodeIds,
        visualState,
        options.onSelectNode,
        options.onToggleExpanded
      )
    )

    if (hierarchyNode.parent) {
      const edgeId = `${hierarchyNode.parent.data.node.id}->${hierarchyNode.data.node.id}`

      graphEdges.push(
        createTaxonomyGraphEdge(
          hierarchyNode.parent.data.node.id,
          hierarchyNode.data.node.id,
          deriveTaxonomyEdgeVisualState({
            edgeId,
            hasSelectedPath,
            selectedPathEdgeIds,
          })
        )
      )
    }
  }

  return {
    edges: graphEdges,
    nodes: graphNodes,
  }
}
