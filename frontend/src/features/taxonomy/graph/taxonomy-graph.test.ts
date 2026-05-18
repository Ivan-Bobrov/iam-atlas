import { describe, expect, it } from "vitest"

import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
  TAXONOMY_NODE_DIMENSIONS,
  TAXONOMY_NODE_TYPE,
  type TaxonomyGraphNode,
} from "./taxonomy-graph"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"

describe("deriveTaxonomyGraph", () => {
  function getGraphNode(nodes: readonly TaxonomyGraphNode[], nodeId: string) {
    const graphNode = nodes.find((node) => node.id === nodeId)

    if (!graphNode) {
      throw new Error(`Expected taxonomy graph node ${nodeId} to be derived.`)
    }

    return graphNode
  }

  function getGraphEdge(
    graph: ReturnType<typeof deriveTaxonomyGraph>,
    id: string
  ) {
    const graphEdge = graph.edges.find((edge) => edge.id === id)

    if (!graphEdge) {
      throw new Error(`Expected taxonomy graph edge ${id} to be derived.`)
    }

    return graphEdge
  }

  it("derives the expanded default IAM demo taxonomy graph", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
    })

    expect(graph.nodes.map((node) => node.id)).toEqual([
      "n-iam",
      "n-access-management",
      "n-identity-management",
      "n-access-control",
      "n-authentication",
      "n-authorization",
      "n-identity-deprovisioning",
      "n-identity-maintenance",
      "n-identity-provisioning",
    ])
    expect(
      graph.edges.map(({ id, source, target }) => ({ id, source, target }))
    ).toEqual([
      {
        id: "n-iam->n-access-management",
        source: "n-iam",
        target: "n-access-management",
      },
      {
        id: "n-iam->n-identity-management",
        source: "n-iam",
        target: "n-identity-management",
      },
      {
        id: "n-access-management->n-access-control",
        source: "n-access-management",
        target: "n-access-control",
      },
      {
        id: "n-access-management->n-authentication",
        source: "n-access-management",
        target: "n-authentication",
      },
      {
        id: "n-access-management->n-authorization",
        source: "n-access-management",
        target: "n-authorization",
      },
      {
        id: "n-identity-management->n-identity-deprovisioning",
        source: "n-identity-management",
        target: "n-identity-deprovisioning",
      },
      {
        id: "n-identity-management->n-identity-maintenance",
        source: "n-identity-management",
        target: "n-identity-maintenance",
      },
      {
        id: "n-identity-management->n-identity-provisioning",
        source: "n-identity-management",
        target: "n-identity-provisioning",
      },
    ])

    expect(graph.nodes).toHaveLength(9)
    expect(graph.edges).toHaveLength(8)
    expect(getGraphNode(graph.nodes, "n-iam")).toMatchObject({
      connectable: false,
      data: {
        fullLabel: "Identity and Access Management",
        hasChildren: true,
        isExpanded: true,
        nodeId: "n-iam",
        shortLabel: "IAM",
        visualState: "default",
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
    expect(getGraphNode(graph.nodes, "n-access-management").position).toEqual({
      x: -720,
      y: 210,
    })
    expect(getGraphNode(graph.nodes, "n-identity-management").position).toEqual(
      {
        x: 720,
        y: 210,
      }
    )
    expect(getGraphNode(graph.nodes, "n-access-control").position).toEqual({
      x: -1080,
      y: 420,
    })
    expect(getGraphNode(graph.nodes, "n-authentication").position).toEqual({
      x: -720,
      y: 420,
    })
    expect(getGraphNode(graph.nodes, "n-authorization").position).toEqual({
      x: -360,
      y: 420,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-deprovisioning").position
    ).toEqual({
      x: 360,
      y: 420,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-maintenance").position
    ).toEqual({
      x: 720,
      y: 420,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-provisioning").position
    ).toEqual({
      x: 1080,
      y: 420,
    })
    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: 9 }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 8 }, () => "default")
    )
  })

  it("emphasizes the selected node, its ancestors, and the connections on that branch", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
      selectedNodeId: "n-authentication",
    })

    expect(getGraphNode(graph.nodes, "n-authentication").data).toMatchObject({
      visualState: "selected",
    })
    expect(getGraphNode(graph.nodes, "n-access-management").data).toMatchObject(
      {
        visualState: "context",
      }
    )
    expect(getGraphNode(graph.nodes, "n-iam").data).toMatchObject({
      visualState: "context",
    })
    expect(getGraphNode(graph.nodes, "n-authorization").data).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-management").data
    ).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphEdge(graph, "n-iam->n-access-management").data
    ).toMatchObject({
      visualState: "active",
    })
    expect(getGraphEdge(graph, "n-iam->n-access-management").style).toEqual(
      expect.objectContaining({
        opacity: 1,
      })
    )
    expect(
      getGraphEdge(graph, "n-access-management->n-authentication").data
    ).toMatchObject({
      visualState: "active",
    })
    expect(
      getGraphEdge(graph, "n-access-management->n-authorization").data
    ).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphEdge(graph, "n-access-management->n-authorization").style
    ).toEqual(
      expect.objectContaining({
        opacity: 0.2,
      })
    )
    expect(
      getGraphEdge(graph, "n-iam->n-identity-management").data
    ).toMatchObject({
      visualState: "dimmed",
    })
  })

  it("dims every connection when the selected node is the root", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
      selectedNodeId: "n-iam",
    })

    expect(getGraphNode(graph.nodes, "n-iam").data).toMatchObject({
      visualState: "selected",
    })
    expect(
      graph.nodes
        .filter((node) => node.id !== "n-iam")
        .map((node) => node.data.visualState)
    ).toEqual(Array.from({ length: 8 }, () => "dimmed"))
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 8 }, () => "dimmed")
    )
    expect(graph.edges.map((edge) => edge.style?.opacity)).toEqual(
      Array.from({ length: 8 }, () => 0.2)
    )
  })

  it("falls back to the default visual state when the selected node is not visible", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: new Set(["n-iam", "n-identity-management"]),
      selectedNodeId: "n-authentication",
    })

    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: 6 }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 5 }, () => "default")
    )
  })

  it("hides only the descendants of a collapsed branch", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: new Set(["n-iam", "n-identity-management"]),
    })

    expect(graph.nodes.map((node) => node.id)).toEqual([
      "n-iam",
      "n-access-management",
      "n-identity-management",
      "n-identity-deprovisioning",
      "n-identity-maintenance",
      "n-identity-provisioning",
    ])
    expect(graph.edges.map((edge) => edge.id)).toEqual([
      "n-iam->n-access-management",
      "n-iam->n-identity-management",
      "n-identity-management->n-identity-deprovisioning",
      "n-identity-management->n-identity-maintenance",
      "n-identity-management->n-identity-provisioning",
    ])
    expect(getGraphNode(graph.nodes, "n-access-management").data).toMatchObject(
      {
        hasChildren: true,
        isExpanded: false,
      }
    )
    expect(
      getGraphNode(graph.nodes, "n-identity-management").data
    ).toMatchObject({
      hasChildren: true,
      isExpanded: true,
    })
  })

  it("keeps the root visible when the root branch is collapsed", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: new Set(),
    })

    expect(graph.edges).toEqual([])
    expect(graph.nodes).toHaveLength(1)
    expect(getGraphNode(graph.nodes, "n-iam")).toMatchObject({
      data: {
        hasChildren: true,
        isExpanded: false,
      },
      position: {
        x: 0,
        y: 0,
      },
    })
  })

  it("returns an empty graph when no root taxonomy node exists", () => {
    expect(deriveTaxonomyGraph([])).toEqual({
      edges: [],
      nodes: [],
    })
  })
})
