import { hierarchy, type HierarchyNode } from "d3-hierarchy"

import type { Edge, Node, XYPosition } from "@xyflow/react"

import {
  deriveTaxonomyNodePath,
  indexTaxonomyChildNodesByParentId,
  indexTaxonomyNodesById,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export const TAXONOMY_NODE_TYPE = "taxonomyNode"
export const TAXONOMY_EDGE_TYPE = "taxonomyOutlineEdge"
export const TAXONOMY_TARGET_HANDLE_ID_LEFT = "taxonomy-target-left"
export const TAXONOMY_TARGET_HANDLE_ID_RIGHT = "taxonomy-target-right"

export const TAXONOMY_NODE_DIMENSIONS = {
  height: 80,
  width: 220,
} as const

const TAXONOMY_LAYOUT_GAP = {
  horizontal: 130,
  vertical: 100,
} as const

const TAXONOMY_MIRRORED_LAYOUT = {
  depthIndent:
    (TAXONOMY_NODE_DIMENSIONS.width + TAXONOMY_LAYOUT_GAP.horizontal) / 2,
  primaryBranchOffset:
    (TAXONOMY_NODE_DIMENSIONS.width + TAXONOMY_LAYOUT_GAP.horizontal) / 2,
  rowGap: TAXONOMY_NODE_DIMENSIONS.height + TAXONOMY_LAYOUT_GAP.vertical,
} as const

type TaxonomyTreeDatum = {
  children: readonly TaxonomyTreeDatum[]
  node: TaxonomyNode
}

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
  "context" | "default" | "dimmed" | "selected"

export type TaxonomyEdgeVisualState = "active" | "default" | "dimmed"

export type TaxonomyTargetHandleId =
  typeof TAXONOMY_TARGET_HANDLE_ID_LEFT | typeof TAXONOMY_TARGET_HANDLE_ID_RIGHT

export type TaxonomyGraphEdge = Edge<
  {
    visualState: TaxonomyEdgeVisualState
  },
  typeof TAXONOMY_EDGE_TYPE
>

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

function assignMirroredTaxonomyBranchPositions({
  branchRoots,
  positionsByNodeId,
  side,
}: {
  branchRoots: readonly HierarchyNode<TaxonomyTreeDatum>[]
  positionsByNodeId: Map<string, XYPosition>
  side: -1 | 1
}) {
  let rowIndex = 0

  for (const branchRoot of branchRoots) {
    branchRoot.eachBefore((hierarchyNode) => {
      const visibleDepthFromRootChild = Math.max(0, hierarchyNode.depth - 1)

      positionsByNodeId.set(hierarchyNode.data.node.id, {
        x: normalizeCoordinate(
          side *
            (TAXONOMY_MIRRORED_LAYOUT.primaryBranchOffset +
              visibleDepthFromRootChild * TAXONOMY_MIRRORED_LAYOUT.depthIndent)
        ),
        y: normalizeCoordinate(
          (rowIndex + 1) * TAXONOMY_MIRRORED_LAYOUT.rowGap
        ),
      })

      rowIndex += 1
    })
  }
}

function deriveMirroredTaxonomyNodePositions(
  rootHierarchy: HierarchyNode<TaxonomyTreeDatum>
) {
  const positionsByNodeId = new Map<string, XYPosition>([
    [
      rootHierarchy.data.node.id,
      {
        x: 0,
        y: 0,
      },
    ],
  ])
  const rootChildren = rootHierarchy.children ?? []
  const leftBranchCount = Math.ceil(rootChildren.length / 2)

  assignMirroredTaxonomyBranchPositions({
    branchRoots: rootChildren.slice(0, leftBranchCount),
    positionsByNodeId,
    side: -1,
  })
  assignMirroredTaxonomyBranchPositions({
    branchRoots: rootChildren.slice(leftBranchCount),
    positionsByNodeId,
    side: 1,
  })

  return positionsByNodeId
}

function getDerivedTaxonomyNodePosition(
  positionsByNodeId: ReadonlyMap<string, XYPosition>,
  nodeId: string
) {
  const position = positionsByNodeId.get(nodeId)

  if (!position) {
    throw new Error(`Expected taxonomy graph position for node ${nodeId}.`)
  }

  return position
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
  targetHandle: TaxonomyTargetHandleId,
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
    targetHandle,
    type: TAXONOMY_EDGE_TYPE,
  }
}

function deriveTaxonomyEdgeTargetHandle({
  childPosition,
  parentPosition,
}: {
  childPosition: XYPosition
  parentPosition: XYPosition
}): TaxonomyTargetHandleId {
  return childPosition.x < parentPosition.x
    ? TAXONOMY_TARGET_HANDLE_ID_RIGHT
    : TAXONOMY_TARGET_HANDLE_ID_LEFT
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
  const childrenByParentId = indexTaxonomyChildNodesByParentId(nodes)

  return new Set(childrenByParentId.keys())
}

/*
 * Expands the root node and its children, which shows the root node and the
 * two levels below it.
 */
export function deriveInitialExpandedTaxonomyNodeIds(
  nodes: readonly TaxonomyNode[]
) {
  const childrenByParentId = indexTaxonomyChildNodesByParentId(nodes)
  const rootNodes = nodes.filter((node) => node.parentId === null)
  const rootChildren = rootNodes.flatMap(
    (node) => childrenByParentId.get(node.id) ?? []
  )

  return new Set(
    [...rootNodes, ...rootChildren]
      .map((node) => node.id)
      .filter((nodeId) => childrenByParentId.has(nodeId))
  )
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

  const childrenByParentId = indexTaxonomyChildNodesByParentId(nodes)
  const expandedNodeIds =
    options.expandedNodeIds ?? deriveExpandableTaxonomyNodeIds(nodes)
  const selectedNodeId = options.selectedNodeId ?? null
  const visibleTree = buildVisibleTaxonomyTree(
    rootNode,
    childrenByParentId,
    expandedNodeIds
  )
  const rootHierarchy = hierarchy(visibleTree, (datum) => datum.children)
  const positionsByNodeId = deriveMirroredTaxonomyNodePositions(rootHierarchy)
  const nodesById = indexTaxonomyNodesById(nodes)
  const graphNodes: TaxonomyGraphNode[] = []
  const graphEdges: TaxonomyGraphEdge[] = []
  const visibleNodeIds = new Set(
    rootHierarchy
      .descendants()
      .map((hierarchyNode) => hierarchyNode.data.node.id)
  )
  const selectedPathNodeIds = deriveSelectedPathNodeIds({
    nodesById,
    selectedNodeId,
    visibleNodeIds,
  })
  const hasSelectedPath = selectedPathNodeIds.length > 0
  const selectedPathNodeIdSet = new Set(selectedPathNodeIds)
  const selectedPathEdgeIds = deriveSelectedPathEdgeIds(selectedPathNodeIds)

  for (const hierarchyNode of rootHierarchy.descendants()) {
    const nodePosition = getDerivedTaxonomyNodePosition(
      positionsByNodeId,
      hierarchyNode.data.node.id
    )
    const visualState = deriveTaxonomyNodeVisualState({
      nodeId: hierarchyNode.data.node.id,
      selectedNodeId,
      selectedPathNodeIds: selectedPathNodeIdSet,
    })

    graphNodes.push(
      createTaxonomyGraphNode(
        hierarchyNode.data,
        nodePosition,
        childrenByParentId,
        expandedNodeIds,
        visualState,
        options.onSelectNode,
        options.onToggleExpanded
      )
    )

    if (hierarchyNode.parent) {
      const edgeId = `${hierarchyNode.parent.data.node.id}->${hierarchyNode.data.node.id}`
      const parentPosition = getDerivedTaxonomyNodePosition(
        positionsByNodeId,
        hierarchyNode.parent.data.node.id
      )

      graphEdges.push(
        createTaxonomyGraphEdge(
          hierarchyNode.parent.data.node.id,
          hierarchyNode.data.node.id,
          deriveTaxonomyEdgeTargetHandle({
            childPosition: nodePosition,
            parentPosition,
          }),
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
