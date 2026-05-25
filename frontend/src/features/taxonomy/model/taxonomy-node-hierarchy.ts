import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export function indexTaxonomyNodesById(nodes: readonly TaxonomyNode[]) {
  const nodesById = new Map<string, TaxonomyNode>()

  for (const node of nodes) {
    nodesById.set(node.id, node)
  }

  return nodesById
}

function compareTaxonomyNodesByShortLabel(
  firstNode: TaxonomyNode,
  secondNode: TaxonomyNode
) {
  return firstNode.shortLabel.localeCompare(secondNode.shortLabel)
}

export function indexTaxonomyChildNodesByParentId(
  nodes: readonly TaxonomyNode[]
): ReadonlyMap<string, readonly TaxonomyNode[]> {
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

export function deriveSortedTaxonomyNodes(nodes: readonly TaxonomyNode[]) {
  const rootNode = nodes.find((node) => node.parentId === null)

  if (!rootNode) {
    return [...nodes].sort(compareTaxonomyNodesByShortLabel)
  }

  const sortedNodes: TaxonomyNode[] = []
  const visitedNodeIds = new Set<string>()
  const childrenByParentId = indexTaxonomyChildNodesByParentId(nodes)

  function visitNode(node: TaxonomyNode) {
    if (visitedNodeIds.has(node.id)) {
      return
    }

    visitedNodeIds.add(node.id)
    sortedNodes.push(node)

    for (const childNode of childrenByParentId.get(node.id) ?? []) {
      visitNode(childNode)
    }
  }

  visitNode(rootNode)

  const unreachableNodes = nodes
    .filter((node) => !visitedNodeIds.has(node.id))
    .sort(compareTaxonomyNodesByShortLabel)

  return [...sortedNodes, ...unreachableNodes]
}

export function deriveTaxonomyNodePath({
  nodeId,
  nodesById,
}: {
  nodeId: string
  nodesById: ReadonlyMap<string, TaxonomyNode>
}) {
  const nodePath: TaxonomyNode[] = []
  const visitedNodeIds = new Set<string>()
  let currentNode = nodesById.get(nodeId)

  while (currentNode) {
    if (visitedNodeIds.has(currentNode.id)) {
      return []
    }

    visitedNodeIds.add(currentNode.id)
    nodePath.push(currentNode)

    if (currentNode.parentId === null) {
      nodePath.reverse()

      return nodePath
    }

    currentNode = nodesById.get(currentNode.parentId)
  }

  return []
}

export function deriveExpandedTaxonomyNodeIdsForReveal({
  currentExpandedNodeIds,
  nodePath,
}: {
  currentExpandedNodeIds: ReadonlySet<string>
  nodePath: readonly TaxonomyNode[]
}) {
  if (nodePath.length === 0) {
    return currentExpandedNodeIds
  }

  const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

  for (const ancestorNode of nodePath.slice(0, -1)) {
    nextExpandedNodeIds.add(ancestorNode.id)
  }

  return nextExpandedNodeIds
}

export function deriveTaxonomyNodeBreadcrumbLabels({
  nodeId,
  nodesById,
}: {
  nodeId: string
  nodesById: ReadonlyMap<string, TaxonomyNode>
}) {
  const nodePath = deriveTaxonomyNodePath({ nodeId, nodesById })

  if (nodePath.length > 0) {
    return nodePath.map((node) => node.shortLabel)
  }

  const node = nodesById.get(nodeId)

  return node ? [node.shortLabel] : []
}

export function isTaxonomyNodeAncestor({
  ancestorNodeId,
  descendantNodeId,
  nodesById,
}: {
  ancestorNodeId: string
  descendantNodeId: string
  nodesById: ReadonlyMap<string, TaxonomyNode>
}) {
  const descendantPath = deriveTaxonomyNodePath({
    nodeId: descendantNodeId,
    nodesById,
  })

  return descendantPath.slice(0, -1).some((node) => node.id === ancestorNodeId)
}
