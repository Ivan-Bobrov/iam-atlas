export type TaxonomySource = {
  cite: string
  url: string
}

export type TaxonomyNode = {
  id: string
  parentId: string | null
  shortLabel: string
  fullLabel: string
  description: string
  anchorSource: TaxonomySource
  supportingSources: readonly TaxonomySource[]
  notes?: string
}
