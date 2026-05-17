import { describe, expect, it } from "vitest"

import {
  deriveTaxonomyGraph,
  TAXONOMY_NODE_DIMENSIONS,
  TAXONOMY_NODE_TYPE,
} from "./taxonomy-graph"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"

describe("deriveTaxonomyGraph", () => {
  it("derives a root-only taxonomy graph for the initial IAM canvas", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes)
    const rootGraphNode = graph.nodes[0]

    expect(graph.edges).toEqual([])
    expect(graph.nodes).toHaveLength(1)
    expect(rootGraphNode).toBeDefined()

    if (!rootGraphNode) {
      throw new Error("Expected the IAM root graph node to be derived.")
    }

    expect(rootGraphNode).toMatchObject({
      connectable: false,
      data: {
        fullLabel: "Identity and Access Management",
        hasChildren: false,
        nodeId: "n-iam",
        shortLabel: "IAM",
      },
      deletable: false,
      draggable: false,
      height: TAXONOMY_NODE_DIMENSIONS.height,
      id: "n-iam",
      position: {
        x: 0,
        y: 0,
      },
      selectable: false,
      type: TAXONOMY_NODE_TYPE,
      width: TAXONOMY_NODE_DIMENSIONS.width,
    })
    expect(rootGraphNode.data).not.toHaveProperty("isExpanded")
  })

  it("returns an empty graph when no root taxonomy node exists", () => {
    expect(deriveTaxonomyGraph([])).toEqual({
      edges: [],
      nodes: [],
    })
  })
})
