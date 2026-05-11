import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export const seedTaxonomyNodes = [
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
  {
    id: "n-identity-management",
    parentId: "n-iam",
    shortLabel: "Identity Management",
    fullLabel: "Identity Management",
    description:
      "Identity Management covers the lifecycle and attributes of digital identities.",
    anchorSource: {
      cite: "IAM Atlas project documentation",
      url: "https://example.invalid/iam-atlas",
    },
    supportingSources: [],
  },
  {
    id: "n-access-management",
    parentId: "n-iam",
    shortLabel: "Access Management",
    fullLabel: "Access Management",
    description:
      "Access Management covers authentication, authorization, and access control concepts.",
    anchorSource: {
      cite: "IAM Atlas project documentation",
      url: "https://example.invalid/iam-atlas",
    },
    supportingSources: [],
  },
] as const satisfies readonly TaxonomyNode[]
