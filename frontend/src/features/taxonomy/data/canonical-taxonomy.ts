import canonicalTaxonomyBundleJson from "./canonical-taxonomy.json"

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export type CanonicalTaxonomyBundle = {
  format: "iam-atlas-canonical-taxonomy"
  formatVersion: 1
  taxonomy: {
    nodes: readonly TaxonomyNode[]
    revision: string
    rootNodeId: string
    schemaVersion: 1
    updatedAt: string
  }
}

export const canonicalTaxonomyBundle =
  canonicalTaxonomyBundleJson as CanonicalTaxonomyBundle
