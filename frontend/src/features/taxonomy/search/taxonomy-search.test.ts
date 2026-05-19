import { describe, expect, it } from "vitest"

import { searchTaxonomyNodes } from "./taxonomy-search"

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

const taxonomyNodes = [
  {
    id: "n-root",
    parentId: null,
    shortLabel: "Root",
    fullLabel: "Root Concept",
    description: "The top of the taxonomy.",
    anchorSource: {
      cite: "Root source",
      url: "https://example.invalid/root",
    },
    supportingSources: [],
  },
  {
    id: "n-access",
    parentId: "n-root",
    shortLabel: "Access",
    fullLabel: "Access Management",
    description: "Access covers authentication and authorization.",
    anchorSource: {
      cite: "Boe et al., 2022",
      url: "https://doi.org/10.1000/access",
    },
    notes: "Reviewed as a canonical branch.",
    supportingSources: [
      {
        cite: "Access source catalogue",
        url: "https://doi.org/10.1000/supporting-access",
      },
    ],
  },
  {
    id: "n-authentication",
    parentId: "n-access",
    shortLabel: "AuthN",
    fullLabel: "Authentication",
    description: "Verification of a claimed identity before access.",
    anchorSource: {
      cite: "Identity assurance handbook",
      url: "https://example.invalid/identity-assurance",
    },
    notes: "Alias: login proofing.",
    supportingSources: [
      {
        cite: "NIST SP 800-63",
        url: "https://doi.org/10.6028/NIST.SP.800-63-3",
      },
    ],
  },
  {
    id: "n-authorization",
    parentId: "n-access",
    shortLabel: "AuthZ",
    fullLabel: "Authorization",
    description: "Permission evaluation after authentication.",
    anchorSource: {
      cite: "Permission source",
      url: "https://example.invalid/permission",
    },
    supportingSources: [],
  },
  {
    id: "n-identity",
    parentId: "n-root",
    shortLabel: "Identity",
    fullLabel: "Identity Management",
    description: "Identity lifecycle work.",
    anchorSource: {
      cite: "Identity source",
      url: "https://example.invalid/identity",
    },
    supportingSources: [],
  },
] as const satisfies readonly TaxonomyNode[]

describe("searchTaxonomyNodes", () => {
  it("returns no results for an empty or whitespace query", () => {
    expect(searchTaxonomyNodes(taxonomyNodes, "")).toEqual([])
    expect(searchTaxonomyNodes(taxonomyNodes, "   ")).toEqual([])
  })

  it("matches readable node fields case-insensitively and partially", () => {
    expect(
      searchTaxonomyNodes(taxonomyNodes, "auth").map(({ nodeId }) => nodeId)
    ).toEqual(["n-access", "n-authentication", "n-authorization"])
    expect(
      searchTaxonomyNodes(taxonomyNodes, "CLAIMED").map(({ nodeId }) => nodeId)
    ).toEqual(["n-authentication"])
  })

  it("matches labels, description, notes, source citations, and source URLs", () => {
    expect(searchTaxonomyNodes(taxonomyNodes, "AuthN")[0]).toMatchObject({
      matches: [{ type: "Short Label", value: "AuthN" }],
      nodeId: "n-authentication",
    })
    expect(
      searchTaxonomyNodes(taxonomyNodes, "Authentication").find(
        (result) => result.nodeId === "n-authentication"
      )
    ).toMatchObject({
      matches: expect.arrayContaining([
        { type: "Full Label", value: "Authentication" },
      ]),
      nodeId: "n-authentication",
    })
    expect(searchTaxonomyNodes(taxonomyNodes, "permission")[0]).toMatchObject({
      matches: expect.arrayContaining([
        {
          type: "Description",
          value: "Permission evaluation after authentication.",
        },
        { type: "Anchor Source", value: "Permission source" },
        {
          type: "Anchor Source URL",
          value: "https://example.invalid/permission",
        },
      ]),
      nodeId: "n-authorization",
    })
    expect(
      searchTaxonomyNodes(taxonomyNodes, "login proofing")[0]
    ).toMatchObject({
      matches: [{ type: "Notes", value: "Alias: login proofing." }],
      nodeId: "n-authentication",
    })
    expect(searchTaxonomyNodes(taxonomyNodes, "Boe et al.")[0]).toMatchObject({
      matches: [{ type: "Anchor Source", value: "Boe et al., 2022" }],
      nodeId: "n-access",
    })
    expect(
      searchTaxonomyNodes(taxonomyNodes, "supporting-access")[0]
    ).toMatchObject({
      matches: [
        {
          type: "Supporting Source URL",
          value: "https://doi.org/10.1000/supporting-access",
        },
      ],
      nodeId: "n-access",
    })
    expect(searchTaxonomyNodes(taxonomyNodes, "NIST SP")[0]).toMatchObject({
      matches: [{ type: "Supporting Source", value: "NIST SP 800-63" }],
      nodeId: "n-authentication",
    })
  })

  it("does not match structural ids, parent ids, or derived breadcrumb text", () => {
    expect(searchTaxonomyNodes(taxonomyNodes, "n-authentication")).toEqual([])
    expect(searchTaxonomyNodes(taxonomyNodes, "n-access")).toEqual([])
    expect(searchTaxonomyNodes(taxonomyNodes, "Root/Access/AuthN")).toEqual([])
  })

  it("groups multiple matching fields inside one node result", () => {
    const [result] = searchTaxonomyNodes(taxonomyNodes, "identity")

    expect(result).toMatchObject({
      hierarchyContext: "Root/Access",
      matches: expect.arrayContaining([
        {
          type: "Description",
          value: "Verification of a claimed identity before access.",
        },
        {
          type: "Anchor Source",
          value: "Identity assurance handbook",
        },
        {
          type: "Anchor Source URL",
          value: "https://example.invalid/identity-assurance",
        },
      ]),
      nodeId: "n-authentication",
      shortLabel: "AuthN",
    })
  })

  it("orders results by sorted taxonomy hierarchy traversal", () => {
    expect(
      searchTaxonomyNodes(taxonomyNodes, "source").map(({ nodeId }) => nodeId)
    ).toEqual(["n-root", "n-access", "n-authorization", "n-identity"])
  })
})
