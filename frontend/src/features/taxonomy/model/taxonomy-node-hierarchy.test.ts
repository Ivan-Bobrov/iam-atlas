import { describe, expect, it } from "vitest"

import {
  deriveTaxonomyNodeBreadcrumbLabels,
  deriveTaxonomyNodePath,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "./taxonomy-node-hierarchy"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

describe("taxonomy node hierarchy helpers", () => {
  it("indexes taxonomy nodes by id", () => {
    const nodesById = indexTaxonomyNodesById(initialTaxonomyNodes)

    expect(nodesById.get("n-authentication")?.fullLabel).toBe("Authentication")
  })

  it("derives a root-to-node path and breadcrumb labels", () => {
    const nodesById = indexTaxonomyNodesById(initialTaxonomyNodes)

    expect(
      deriveTaxonomyNodePath({
        nodeId: "n-authentication",
        nodesById,
      }).map((node) => node.id)
    ).toEqual(["n-iam", "n-access-management", "n-authentication"])
    expect(
      deriveTaxonomyNodeBreadcrumbLabels({
        nodeId: "n-authentication",
        nodesById,
      })
    ).toEqual(["IAM", "Access Management", "AuthN"])
  })

  it("recognizes ancestors without treating a node as its own ancestor", () => {
    const nodesById = indexTaxonomyNodesById(initialTaxonomyNodes)

    expect(
      isTaxonomyNodeAncestor({
        ancestorNodeId: "n-access-management",
        descendantNodeId: "n-authentication",
        nodesById,
      })
    ).toBe(true)
    expect(
      isTaxonomyNodeAncestor({
        ancestorNodeId: "n-authentication",
        descendantNodeId: "n-authentication",
        nodesById,
      })
    ).toBe(false)
    expect(
      isTaxonomyNodeAncestor({
        ancestorNodeId: "n-identity-management",
        descendantNodeId: "n-authentication",
        nodesById,
      })
    ).toBe(false)
  })

  it("falls back to the node label when its parent chain is incomplete", () => {
    const orphanNode = {
      id: "n-orphan",
      parentId: "n-missing-parent",
      shortLabel: "Orphan",
      fullLabel: "Orphan",
      description: "A taxonomy node whose parent is not present.",
      anchorSource: {
        cite: "Example",
        url: "https://example.invalid/orphan",
      },
      supportingSources: [],
    } satisfies TaxonomyNode
    const nodesById = indexTaxonomyNodesById([orphanNode])

    expect(
      deriveTaxonomyNodePath({
        nodeId: orphanNode.id,
        nodesById,
      })
    ).toEqual([])
    expect(
      deriveTaxonomyNodeBreadcrumbLabels({
        nodeId: orphanNode.id,
        nodesById,
      })
    ).toEqual(["Orphan"])
  })
})
