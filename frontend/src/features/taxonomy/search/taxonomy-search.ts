import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import {
  deriveSortedTaxonomyNodes,
  deriveTaxonomyNodeBreadcrumbLabels,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"

export type TaxonomySearchMatchType =
  | "Anchor Source"
  | "Anchor Source URL"
  | "Description"
  | "Full Label"
  | "Notes"
  | "Short Label"
  | "Supporting Source"
  | "Supporting Source URL"

export type TaxonomySearchMatch = {
  type: TaxonomySearchMatchType
  value: string
}

export type TaxonomySearchResult = {
  breadcrumbLabels: readonly string[]
  fullLabel: string
  hierarchyContext: string
  matches: readonly TaxonomySearchMatch[]
  nodeId: string
  shortLabel: string
}

type SearchableTaxonomyNodeField = {
  type: TaxonomySearchMatchType
  value: string | undefined
}

function normalizeSearchText(value: string) {
  return value.trim().toLocaleLowerCase()
}

function deriveSearchableNodeFields(
  node: TaxonomyNode
): SearchableTaxonomyNodeField[] {
  return [
    { type: "Short Label", value: node.shortLabel },
    { type: "Full Label", value: node.fullLabel },
    { type: "Description", value: node.description },
    { type: "Notes", value: node.notes },
    { type: "Anchor Source", value: node.anchorSource.cite },
    { type: "Anchor Source URL", value: node.anchorSource.url },
    ...node.supportingSources.flatMap((source) => [
      { type: "Supporting Source" as const, value: source.cite },
      { type: "Supporting Source URL" as const, value: source.url },
    ]),
  ]
}

function deriveNodeMatches(node: TaxonomyNode, normalizedQuery: string) {
  const matches: TaxonomySearchMatch[] = []

  for (const field of deriveSearchableNodeFields(node)) {
    if (!field.value) {
      continue
    }

    if (field.value.toLocaleLowerCase().includes(normalizedQuery)) {
      matches.push({
        type: field.type,
        value: field.value,
      })
    }
  }

  return matches
}

export function searchTaxonomyNodes(
  nodes: readonly TaxonomyNode[],
  query: string
): TaxonomySearchResult[] {
  const normalizedQuery = normalizeSearchText(query)

  if (!normalizedQuery) {
    return []
  }

  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const results: TaxonomySearchResult[] = []

  for (const node of deriveSortedTaxonomyNodes(nodes)) {
    const matches = deriveNodeMatches(node, normalizedQuery)

    if (matches.length === 0) {
      continue
    }

    const breadcrumbLabels = deriveTaxonomyNodeBreadcrumbLabels({
      nodeId: node.id,
      nodesById,
    })

    results.push({
      breadcrumbLabels,
      fullLabel: node.fullLabel,
      hierarchyContext: breadcrumbLabels.slice(0, -1).join("/"),
      matches,
      nodeId: node.id,
      shortLabel: node.shortLabel,
    })
  }

  return results
}
