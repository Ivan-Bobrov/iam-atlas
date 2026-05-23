import { describe, expect, it } from "vitest"

import { deleteTaxonomyNodeSubtree } from "./taxonomy-node-delete"

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

describe("taxonomy node deletion", () => {
  function createTaxonomyNode({
    id,
    parentId,
    shortLabel,
  }: Pick<TaxonomyNode, "id" | "parentId" | "shortLabel">): TaxonomyNode {
    return {
      id,
      parentId,
      shortLabel,
      fullLabel: shortLabel,
      description: `${shortLabel} description.`,
      anchorSource: {
        cite: `${shortLabel} source`,
        url: `https://example.invalid/${id}`,
      },
      supportingSources: [],
    }
  }

  const taxonomyNodes = [
    createTaxonomyNode({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    }),
    createTaxonomyNode({
      id: "n-access",
      parentId: "n-root",
      shortLabel: "Access",
    }),
    createTaxonomyNode({
      id: "n-authentication",
      parentId: "n-access",
      shortLabel: "Authentication",
    }),
    createTaxonomyNode({
      id: "n-mfa",
      parentId: "n-authentication",
      shortLabel: "MFA",
    }),
    createTaxonomyNode({
      id: "n-identity",
      parentId: "n-root",
      shortLabel: "Identity",
    }),
  ] as const satisfies readonly TaxonomyNode[]

  it("deletes a leaf node while preserving unrelated nodes", () => {
    const result = deleteTaxonomyNodeSubtree({
      nodeId: "n-mfa",
      nodes: taxonomyNodes,
    })

    expect(result).toMatchObject({
      parentNodeId: "n-authentication",
      status: "deleted",
    })

    if (result.status !== "deleted") {
      throw new Error("Expected node deletion to succeed.")
    }

    expect(result.node.id).toBe("n-mfa")
    expect(result.deletedNodeIds).toEqual(["n-mfa"])
    expect(result.nodes.map((node) => node.id)).toEqual([
      "n-root",
      "n-access",
      "n-authentication",
      "n-identity",
    ])
  })

  it("deletes a node together with all descendants", () => {
    const result = deleteTaxonomyNodeSubtree({
      nodeId: "n-access",
      nodes: taxonomyNodes,
    })

    expect(result).toMatchObject({
      parentNodeId: "n-root",
      status: "deleted",
    })

    if (result.status !== "deleted") {
      throw new Error("Expected node deletion to succeed.")
    }

    expect(result.deletedNodeIds).toEqual([
      "n-access",
      "n-authentication",
      "n-mfa",
    ])
    expect(result.nodes.map((node) => node.id)).toEqual([
      "n-root",
      "n-identity",
    ])
  })

  it("terminates when malformed taxonomy data contains a descendant cycle", () => {
    const malformedNodes = [
      createTaxonomyNode({
        id: "n-root",
        parentId: null,
        shortLabel: "Root",
      }),
      createTaxonomyNode({
        id: "n-alpha",
        parentId: "n-beta",
        shortLabel: "Alpha",
      }),
      createTaxonomyNode({
        id: "n-beta",
        parentId: "n-alpha",
        shortLabel: "Beta",
      }),
      createTaxonomyNode({
        id: "n-identity",
        parentId: "n-root",
        shortLabel: "Identity",
      }),
    ] as const satisfies readonly TaxonomyNode[]

    const result = deleteTaxonomyNodeSubtree({
      nodeId: "n-alpha",
      nodes: malformedNodes,
    })

    expect(result).toMatchObject({
      parentNodeId: "n-beta",
      status: "deleted",
    })

    if (result.status !== "deleted") {
      throw new Error("Expected node deletion to succeed.")
    }

    expect(result.deletedNodeIds).toEqual(["n-alpha", "n-beta"])
    expect(result.nodes.map((node) => node.id)).toEqual([
      "n-root",
      "n-identity",
    ])
  })

  it("rejects root node deletion", () => {
    const result = deleteTaxonomyNodeSubtree({
      nodeId: "n-root",
      nodes: taxonomyNodes,
    })

    expect(result).toEqual({
      reason: "root-node",
      status: "invalid",
    })
  })

  it("rejects deletion of an unknown node", () => {
    const result = deleteTaxonomyNodeSubtree({
      nodeId: "n-missing",
      nodes: taxonomyNodes,
    })

    expect(result).toEqual({
      reason: "missing-node",
      status: "invalid",
    })
  })
})
