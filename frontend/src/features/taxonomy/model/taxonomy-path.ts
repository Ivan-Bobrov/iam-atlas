type TaxonomyPathNode = {
  id: string
  shortLabel: string
}

export type TaxonomyBreadcrumbItem = {
  id: string
  label: string
  pathLabel: string
}

export function joinTaxonomyPath(labels: readonly string[]) {
  return labels.join(" / ")
}

export function createTaxonomyBreadcrumbItems(
  nodes: readonly TaxonomyPathNode[]
): readonly TaxonomyBreadcrumbItem[] {
  const labels: string[] = []

  return nodes.map((node) => {
    labels.push(node.shortLabel)

    return {
      id: node.id,
      label: node.shortLabel,
      pathLabel: joinTaxonomyPath(labels),
    }
  })
}
