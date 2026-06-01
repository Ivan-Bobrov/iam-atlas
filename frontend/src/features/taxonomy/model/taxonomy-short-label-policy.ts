import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

type TaxonomyShortLabelNode = Pick<TaxonomyNode, "id" | "shortLabel">

export function normalizeTaxonomyShortLabel(value: string) {
  return value.trim().toLocaleLowerCase()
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
  if (candidateNodeId === existingNode.id) {
    return false
  }

  if (
    normalizeTaxonomyShortLabel(existingNode.shortLabel) !==
    normalizeTaxonomyShortLabel(candidateShortLabel)
  ) {
    return false
  }

  return true
}
