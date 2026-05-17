import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export const initialTaxonomyNodes = [
  {
    id: "n-iam",
    parentId: null,
    shortLabel: "IAM",
    fullLabel: "Identity and Access Management",
    description:
      "Identity and Access Management organizes concepts for identifying entities, managing identities, and governing access to resources.",
    anchorSource: {
      cite: "IAM Atlas project documentation",
      url: "https://example.invalid/iam-atlas",
    },
    supportingSources: [],
  },
] as const satisfies readonly TaxonomyNode[]
