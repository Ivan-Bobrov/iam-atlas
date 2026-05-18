import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

const iamAtlasProjectSource = {
  cite: "IAM Atlas project documentation",
  url: "https://example.invalid/iam-atlas",
} as const

const noSupportingSources = [] as const

export const initialTaxonomyNodes = [
  {
    id: "n-iam",
    parentId: null,
    shortLabel: "IAM",
    fullLabel: "Identity and Access Management",
    description:
      "Identity and Access Management organizes concepts for identifying entities, managing identities, and governing access to resources.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-access-management",
    parentId: "n-iam",
    shortLabel: "Access Management",
    fullLabel: "Access Management",
    description:
      "Access Management covers authentication, authorization, and access control concepts.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-identity-management",
    parentId: "n-iam",
    shortLabel: "Identity Management",
    fullLabel: "Identity Management",
    description:
      "Identity Management covers the lifecycle and attributes of digital identities.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-access-control",
    parentId: "n-access-management",
    shortLabel: "Access Control",
    fullLabel: "Access Control",
    description:
      "Access Control covers models and mechanisms that decide which subjects may access which resources.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-authentication",
    parentId: "n-access-management",
    shortLabel: "AuthN",
    fullLabel: "Authentication",
    description:
      "Authentication covers the verification of an entity's claimed identity.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-authorization",
    parentId: "n-access-management",
    shortLabel: "AuthZ",
    fullLabel: "Authorization",
    description:
      "Authorization covers the granting and evaluation of permissions after identity has been established.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-identity-deprovisioning",
    parentId: "n-identity-management",
    shortLabel: "Identity Deprovisioning",
    fullLabel: "Identity Deprovisioning",
    description:
      "Identity Deprovisioning covers retiring or removing identities and access when they are no longer valid.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-identity-maintenance",
    parentId: "n-identity-management",
    shortLabel: "Identity Maintenance",
    fullLabel: "Identity Maintenance",
    description:
      "Identity Maintenance covers updates to identity attributes, relationships, and lifecycle state.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
  {
    id: "n-identity-provisioning",
    parentId: "n-identity-management",
    shortLabel: "Identity Provisioning",
    fullLabel: "Identity Provisioning",
    description:
      "Identity Provisioning covers creating identities and preparing the attributes and accounts they need.",
    anchorSource: iamAtlasProjectSource,
    supportingSources: noSupportingSources,
  },
] as const satisfies readonly TaxonomyNode[]
