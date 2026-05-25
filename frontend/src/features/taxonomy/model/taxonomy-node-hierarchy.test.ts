import { describe, expect, it } from "vitest"

import {
  deriveExpandedTaxonomyNodeIdsForReveal,
  deriveSortedTaxonomyNodes,
  deriveTaxonomyNodeBreadcrumbLabels,
  deriveTaxonomyNodePath,
  indexTaxonomyChildNodesByParentId,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "./taxonomy-node-hierarchy"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

describe("taxonomy node hierarchy helpers", () => {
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

  it("indexes taxonomy nodes by id", () => {
    const nodesById = indexTaxonomyNodesById(initialTaxonomyNodes)

    expect(nodesById.get("n-authentication")?.fullLabel).toBe("Authentication")
  })

  it("indexes child nodes by parent id with sorted siblings", () => {
    const nodes = [
      createTaxonomyNode({
        id: "n-root",
        parentId: null,
        shortLabel: "Root",
      }),
      createTaxonomyNode({
        id: "n-zulu",
        parentId: "n-root",
        shortLabel: "Zulu",
      }),
      createTaxonomyNode({
        id: "n-alpha",
        parentId: "n-root",
        shortLabel: "Alpha",
      }),
    ]

    const childrenByParentId = indexTaxonomyChildNodesByParentId(nodes)

    expect(childrenByParentId.get("n-root")?.map((node) => node.id)).toEqual([
      "n-alpha",
      "n-zulu",
    ])
    expect(childrenByParentId.has("n-alpha")).toBe(false)
  })

  it("derives root-first sorted traversal before sorted unreachable nodes", () => {
    const nodes = [
      createTaxonomyNode({
        id: "n-zulu",
        parentId: "n-root",
        shortLabel: "Zulu",
      }),
      createTaxonomyNode({
        id: "n-orphan-beta",
        parentId: "n-missing",
        shortLabel: "Beta Orphan",
      }),
      createTaxonomyNode({
        id: "n-root",
        parentId: null,
        shortLabel: "Root",
      }),
      createTaxonomyNode({
        id: "n-alpha",
        parentId: "n-root",
        shortLabel: "Alpha",
      }),
      createTaxonomyNode({
        id: "n-orphan-alpha",
        parentId: "n-missing",
        shortLabel: "Alpha Orphan",
      }),
    ]

    expect(deriveSortedTaxonomyNodes(nodes).map((node) => node.id)).toEqual([
      "n-root",
      "n-alpha",
      "n-zulu",
      "n-orphan-alpha",
      "n-orphan-beta",
    ])
  })

  it("falls back to flat sorted traversal when no root exists", () => {
    const nodes = [
      createTaxonomyNode({
        id: "n-beta",
        parentId: "n-missing",
        shortLabel: "Beta",
      }),
      createTaxonomyNode({
        id: "n-alpha",
        parentId: "n-missing",
        shortLabel: "Alpha",
      }),
    ]

    expect(deriveSortedTaxonomyNodes(nodes).map((node) => node.id)).toEqual([
      "n-alpha",
      "n-beta",
    ])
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

  it("derives expanded ancestor ids needed to reveal a hidden node", () => {
    const nodesById = indexTaxonomyNodesById(initialTaxonomyNodes)

    expect(
      Array.from(
        deriveExpandedTaxonomyNodeIdsForReveal({
          currentExpandedNodeIds: new Set(["n-identity-management"]),
          nodePath: deriveTaxonomyNodePath({
            nodeId: "n-authentication",
            nodesById,
          }),
        })
      ).sort()
    ).toEqual(["n-access-management", "n-iam", "n-identity-management"])
  })

  it("keeps current expansion unchanged when a node cannot be revealed", () => {
    const currentExpandedNodeIds = new Set(["n-iam"])

    expect(
      deriveExpandedTaxonomyNodeIdsForReveal({
        currentExpandedNodeIds,
        nodePath: [],
      })
    ).toBe(currentExpandedNodeIds)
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
