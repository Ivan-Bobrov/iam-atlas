import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

type TaxonomyShortLabelNode = Pick<TaxonomyNode, "id" | "shortLabel">

const allowedDuplicateShortLabelGroups = [
  new Map([
    ["n-drbac", "DRBAC"],
    ["n-dirbac", "dRBAC"],
  ]),
  new Map([
    ["n-hybrid", "Hybrid"],
    ["n-hybrid-access-control", "Hybrid"],
  ]),
] as const

export function normalizeTaxonomyShortLabel(value: string) {
  return value.trim().toLocaleLowerCase()
}

export function isAllowedDuplicateTaxonomyShortLabelGroup(
  nodes: readonly TaxonomyShortLabelNode[]
) {
  if (nodes.length <= 1) {
    return true
  }

  return allowedDuplicateShortLabelGroups.some((allowedGroup) => {
    if (nodes.length !== allowedGroup.size) {
      return false
    }

    return nodes.every(
      (node) => allowedGroup.get(node.id) === node.shortLabel.trim()
    )
  })
}

export function isTaxonomyShortLabelConflict({
  candidateNodeId,
  candidateShortLabel,
  existingNode,
}: {
  candidateNodeId?: string
  candidateShortLabel: string
  existingNode: TaxonomyShortLabelNode
}) {
  if (
    normalizeTaxonomyShortLabel(existingNode.shortLabel) !==
    normalizeTaxonomyShortLabel(candidateShortLabel)
  ) {
    return false
  }

  if (
    candidateNodeId &&
    isAllowedDuplicateTaxonomyShortLabelGroup([
      existingNode,
      {
        id: candidateNodeId,
        shortLabel: candidateShortLabel,
      },
    ])
  ) {
    return false
  }

  return true
}
