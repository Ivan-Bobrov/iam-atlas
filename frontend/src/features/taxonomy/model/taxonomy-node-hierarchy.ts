import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export function indexTaxonomyNodesById(nodes: readonly TaxonomyNode[]) {
  const nodesById = new Map<string, TaxonomyNode>()

  for (const node of nodes) {
    nodesById.set(node.id, node)
  }

  return nodesById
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
