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

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import {
  createTaxonomyNodeFixture,
  createTaxonomyWorkflowFixture,
} from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"

describe("taxonomy node hierarchy helpers", () => {
  it("indexes taxonomy nodes by id", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const nodesById = indexTaxonomyNodesById(fixture.nodes)

    expect(nodesById.get(fixture.detailsLeafNode.id)?.fullLabel).toBe(
      fixture.detailsLeafNode.fullLabel
    )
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
    const fixture = createTaxonomyWorkflowFixture()
    const nodesById = indexTaxonomyNodesById(fixture.nodes)

    expect(
      deriveTaxonomyNodePath({
        nodeId: fixture.detailsLeafNode.id,
        nodesById,
      }).map((node) => node.id)
    ).toEqual([
      fixture.rootNode.id,
      fixture.primarySectionNode.id,
      fixture.detailsParentNode.id,
      fixture.detailsLeafNode.id,
    ])
    expect(
      deriveTaxonomyNodeBreadcrumbLabels({
        nodeId: fixture.detailsLeafNode.id,
        nodesById,
      })
    ).toEqual([
      fixture.rootNode.shortLabel,
      fixture.primarySectionNode.shortLabel,
      fixture.detailsParentNode.shortLabel,
      fixture.detailsLeafNode.shortLabel,
    ])
  })

  it("derives expanded ancestor ids needed to reveal a hidden node", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const nodesById = indexTaxonomyNodesById(fixture.nodes)

    expect(
      Array.from(
        deriveExpandedTaxonomyNodeIdsForReveal({
          currentExpandedNodeIds: new Set([fixture.rootNode.id]),
          nodePath: deriveTaxonomyNodePath({
            nodeId: fixture.detailsLeafNode.id,
            nodesById,
          }),
        })
      ).sort()
    ).toEqual(
      [
        fixture.detailsParentNode.id,
        fixture.primarySectionNode.id,
        fixture.rootNode.id,
      ].sort()
    )
  })

  it("keeps current expansion unchanged when a node cannot be revealed", () => {
    const currentExpandedNodeIds = new Set(["n-current-root"])

    expect(
      deriveExpandedTaxonomyNodeIdsForReveal({
        currentExpandedNodeIds,
        nodePath: [],
      })
    ).toBe(currentExpandedNodeIds)
  })

  it("recognizes ancestors without treating a node as its own ancestor", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const nodesById = indexTaxonomyNodesById(fixture.nodes)

    expect(
      isTaxonomyNodeAncestor({
        ancestorNodeId: fixture.detailsParentNode.id,
        descendantNodeId: fixture.detailsLeafNode.id,
        nodesById,
      })
    ).toBe(true)
    expect(
      isTaxonomyNodeAncestor({
        ancestorNodeId: fixture.detailsLeafNode.id,
        descendantNodeId: fixture.detailsLeafNode.id,
        nodesById,
      })
    ).toBe(false)
    expect(
      isTaxonomyNodeAncestor({
        ancestorNodeId: fixture.moveTargetParentNode.id,
        descendantNodeId: fixture.detailsLeafNode.id,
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

function createTaxonomyNode({
  id,
  parentId,
  shortLabel,
}: Pick<TaxonomyNode, "id" | "parentId" | "shortLabel">): TaxonomyNode {
  return createTaxonomyNodeFixture({
    id,
    parentId,
    shortLabel,
  })
}
