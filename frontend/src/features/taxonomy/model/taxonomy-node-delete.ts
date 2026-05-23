import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import {
  indexTaxonomyChildNodesByParentId,
  indexTaxonomyNodesById,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"

type DeleteTaxonomyNodeSubtreeOptions = {
  nodeId: string
  nodes: readonly TaxonomyNode[]
}

export type DeleteTaxonomyNodeSubtreeResult =
  | {
      reason: "missing-node" | "root-node"
      status: "invalid"
    }
  | {
      deletedNodeIds: readonly string[]
      node: TaxonomyNode
      nodes: readonly TaxonomyNode[]
      parentNodeId: string
      status: "deleted"
    }

export function deleteTaxonomyNodeSubtree({
  nodeId,
  nodes,
}: DeleteTaxonomyNodeSubtreeOptions): DeleteTaxonomyNodeSubtreeResult {
  const nodesById = indexTaxonomyNodesById(nodes)
  const node = nodesById.get(nodeId)

  if (!node) {
    return {
      reason: "missing-node",
      status: "invalid",
    }
  }

  if (node.parentId === null) {
    return {
      reason: "root-node",
      status: "invalid",
    }
  }

  const childrenByParentId = indexTaxonomyChildNodesByParentId(nodes)
  const deletedNodeIds: string[] = []
  const visitedNodeIds = new Set<string>()

  function visitSubtree(currentNodeId: string) {
    if (visitedNodeIds.has(currentNodeId)) {
      return
    }

    visitedNodeIds.add(currentNodeId)
    deletedNodeIds.push(currentNodeId)

    for (const childNode of childrenByParentId.get(currentNodeId) ?? []) {
      visitSubtree(childNode.id)
    }
  }

  visitSubtree(node.id)

  const deletedNodeIdSet = new Set(deletedNodeIds)

  return {
    deletedNodeIds,
    node,
    nodes: nodes.filter((currentNode) => !deletedNodeIdSet.has(currentNode.id)),
    parentNodeId: node.parentId,
    status: "deleted",
  }
}
