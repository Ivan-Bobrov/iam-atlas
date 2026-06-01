import { describe, expect, it } from "vitest"

import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
  TAXONOMY_EDGE_TYPE,
  TAXONOMY_NODE_DIMENSIONS,
  TAXONOMY_NODE_TYPE,
  TAXONOMY_TARGET_HANDLE_ID_LEFT,
  TAXONOMY_TARGET_HANDLE_ID_RIGHT,
  type TaxonomyGraphNode,
  type TaxonomyTargetHandleId,
} from "./taxonomy-graph"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import {
  createTaxonomyNodeFormValueFromNode,
  createTaxonomyNodeFromForm,
  updateTaxonomyNodeFromForm,
} from "@/features/taxonomy/model/taxonomy-node-create"
import { deleteTaxonomyNodeSubtree } from "@/features/taxonomy/model/taxonomy-node-delete"
import { indexTaxonomyChildNodesByParentId } from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import {
  assertCreatedTaxonomyNodeResult,
  assertDeletedTaxonomyNodeResult,
  assertUpdatedTaxonomyNodeResult,
  assertValidTaxonomyTree,
  createDeletionTaxonomyFixture,
  createTaxonomyNodeFixture,
  createTaxonomyWorkflowFixture,
  createValidTaxonomyNodeFormValue,
  createVisibleTreeTaxonomyFixture,
  createWideTaxonomyFixture,
} from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"
import {
  expectOperationWithinBudget,
  measureSyncOperationMs,
} from "@test/vitest/assertions/performance-budget"

const visualUpdateBudgetMs = 200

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

  function expectGraphEdgeTargetHandle(
    graph: ReturnType<typeof deriveTaxonomyGraph>,
    edgeId: string,
    targetHandleId: TaxonomyTargetHandleId
  ) {
    expect(getGraphEdge(graph, edgeId).targetHandle).toBe(targetHandleId)
  }

  it("derives a fully expanded scenario taxonomy graph", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(fixture.nodes),
    })
    const [firstBranchChild, secondBranchChild, thirdBranchChild] =
      fixture.collapsibleBranchChildren

    expect(graph.nodes.map((node) => node.id)).toEqual([
      fixture.rootNode.id,
      fixture.otherSectionNode.id,
      fixture.primarySectionNode.id,
      fixture.detailsParentNode.id,
      fixture.moveTargetParentNode.id,
      fixture.collapsibleBranchNode.id,
      fixture.detailsLeafNode.id,
      fixture.detailsSiblingNode.id,
      firstBranchChild.id,
      secondBranchChild.id,
      thirdBranchChild.id,
    ])
    expect(
      graph.edges.map(({ id, source, target }) => ({ id, source, target }))
    ).toEqual([
      {
        id: `${fixture.rootNode.id}->${fixture.otherSectionNode.id}`,
        source: fixture.rootNode.id,
        target: fixture.otherSectionNode.id,
      },
      {
        id: `${fixture.rootNode.id}->${fixture.primarySectionNode.id}`,
        source: fixture.rootNode.id,
        target: fixture.primarySectionNode.id,
      },
      {
        id: `${fixture.primarySectionNode.id}->${fixture.detailsParentNode.id}`,
        source: fixture.primarySectionNode.id,
        target: fixture.detailsParentNode.id,
      },
      {
        id: `${fixture.primarySectionNode.id}->${fixture.moveTargetParentNode.id}`,
        source: fixture.primarySectionNode.id,
        target: fixture.moveTargetParentNode.id,
      },
      {
        id: `${fixture.detailsParentNode.id}->${fixture.collapsibleBranchNode.id}`,
        source: fixture.detailsParentNode.id,
        target: fixture.collapsibleBranchNode.id,
      },
      {
        id: `${fixture.detailsParentNode.id}->${fixture.detailsLeafNode.id}`,
        source: fixture.detailsParentNode.id,
        target: fixture.detailsLeafNode.id,
      },
      {
        id: `${fixture.detailsParentNode.id}->${fixture.detailsSiblingNode.id}`,
        source: fixture.detailsParentNode.id,
        target: fixture.detailsSiblingNode.id,
      },
      {
        id: `${fixture.collapsibleBranchNode.id}->${firstBranchChild.id}`,
        source: fixture.collapsibleBranchNode.id,
        target: firstBranchChild.id,
      },
      {
        id: `${fixture.collapsibleBranchNode.id}->${secondBranchChild.id}`,
        source: fixture.collapsibleBranchNode.id,
        target: secondBranchChild.id,
      },
      {
        id: `${fixture.collapsibleBranchNode.id}->${thirdBranchChild.id}`,
        source: fixture.collapsibleBranchNode.id,
        target: thirdBranchChild.id,
      },
    ])
    expect(graph.edges.map((edge) => edge.type)).toEqual(
      Array.from({ length: fixture.nodes.length - 1 }, () => TAXONOMY_EDGE_TYPE)
    )
    expect(TAXONOMY_NODE_DIMENSIONS).toEqual({
      height: 80,
      width: 220,
    })
    expect(getGraphNode(graph.nodes, fixture.rootNode.id)).toMatchObject({
      connectable: false,
      data: {
        fullLabel: fixture.rootNode.fullLabel,
        hasChildren: true,
        isExpanded: true,
        nodeId: fixture.rootNode.id,
        shortLabel: fixture.rootNode.shortLabel,
        visualState: "default",
      },
      deletable: false,
      draggable: false,
      height: TAXONOMY_NODE_DIMENSIONS.height,
      id: fixture.rootNode.id,
      position: {
        x: 0,
        y: 0,
      },
      selectable: false,
      type: TAXONOMY_NODE_TYPE,
      width: TAXONOMY_NODE_DIMENSIONS.width,
    })
    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: fixture.nodes.length }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: fixture.nodes.length - 1 }, () => "default")
    )
  })

  it("places sorted root branches in a mirrored vertical outline", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(fixture.nodes),
    })
    const rootNode = getGraphNode(graph.nodes, fixture.rootNode.id)
    const sortedFirstRootChildNode = getGraphNode(
      graph.nodes,
      fixture.otherSectionNode.id
    )
    const sortedSecondRootChildNode = getGraphNode(
      graph.nodes,
      fixture.primarySectionNode.id
    )
    const secondBranchChildNode = getGraphNode(
      graph.nodes,
      fixture.detailsParentNode.id
    )

    expect(rootNode.position).toEqual({
      x: 0,
      y: 0,
    })
    expect(sortedFirstRootChildNode.position.x).toBeLessThan(
      rootNode.position.x
    )
    expect(sortedSecondRootChildNode.position.x).toBeGreaterThan(
      rootNode.position.x
    )
    expect(sortedFirstRootChildNode.position.y).toBe(
      sortedSecondRootChildNode.position.y
    )
    expect(sortedFirstRootChildNode.position.y).toBeGreaterThan(
      rootNode.position.y
    )
    expect(secondBranchChildNode.position.x).toBeGreaterThan(
      sortedSecondRootChildNode.position.x
    )
    expect(secondBranchChildNode.position.y).toBeGreaterThan(
      sortedSecondRootChildNode.position.y
    )
  })

  it("derives invariant graph state for the bundled canonical taxonomy", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
    })
    const canonicalRootNode = initialTaxonomyNodes.find(
      (node) => node.parentId === null
    )

    if (!canonicalRootNode) {
      throw new Error("Expected the canonical taxonomy to include a root node.")
    }

    expect(graph.nodes).toHaveLength(initialTaxonomyNodes.length)
    expect(graph.edges).toHaveLength(initialTaxonomyNodes.length - 1)
    expect(new Set(graph.nodes.map((node) => node.id))).toEqual(
      new Set(initialTaxonomyNodes.map((node) => node.id))
    )
    expect(getGraphNode(graph.nodes, canonicalRootNode.id)).toMatchObject({
      data: {
        fullLabel: canonicalRootNode.fullLabel,
        hasChildren: true,
        isExpanded: true,
        nodeId: canonicalRootNode.id,
        shortLabel: canonicalRootNode.shortLabel,
        visualState: "default",
      },
      height: TAXONOMY_NODE_DIMENSIONS.height,
      position: {
        x: 0,
        y: 0,
      },
      type: TAXONOMY_NODE_TYPE,
      width: TAXONOMY_NODE_DIMENSIONS.width,
    })
    for (const graphNode of graph.nodes) {
      expect(Number.isFinite(graphNode.position.x)).toBe(true)
      expect(Number.isFinite(graphNode.position.y)).toBe(true)
      expect(graphNode.type).toBe(TAXONOMY_NODE_TYPE)
      expect(graphNode.width).toBe(TAXONOMY_NODE_DIMENSIONS.width)
      expect(graphNode.height).toBe(TAXONOMY_NODE_DIMENSIONS.height)
    }

    const accessManagementNode = getGraphNode(
      graph.nodes,
      "n-access-management"
    )
    const identityManagementNode = getGraphNode(
      graph.nodes,
      "n-identity-management"
    )
    const accessControlNode = getGraphNode(graph.nodes, "n-access-control")
    const authnNode = getGraphNode(graph.nodes, "n-authn")
    const authzNode = getGraphNode(graph.nodes, "n-authz")
    const byKnowledgeNode = getGraphNode(graph.nodes, "n-by-knowledge")
    const identityDeprovisioningNode = getGraphNode(
      graph.nodes,
      "n-identity-deprovisioning"
    )
    const identityMaintenanceNode = getGraphNode(
      graph.nodes,
      "n-identity-maintenance"
    )
    const identityProvisioningNode = getGraphNode(
      graph.nodes,
      "n-identity-provisioning"
    )
    const identityRegistrationNode = getGraphNode(
      graph.nodes,
      "n-identity-registration"
    )

    expect(accessManagementNode.position.x).toBeLessThan(0)
    expect(identityManagementNode.position.x).toBeGreaterThan(0)
    expect(accessManagementNode.position.y).toBe(
      identityManagementNode.position.y
    )
    expect(accessControlNode.position.x).toBeLessThan(
      accessManagementNode.position.x
    )
    expect(byKnowledgeNode.position.x).toBeLessThan(authnNode.position.x)
    expect(identityProvisioningNode.position.x).toBeGreaterThan(
      identityManagementNode.position.x
    )
    expect(identityRegistrationNode.position.x).toBeGreaterThan(
      identityProvisioningNode.position.x
    )
    expect(accessControlNode.position.y).toBeLessThan(authnNode.position.y)
    expect(authnNode.position.y).toBeLessThan(authzNode.position.y)
    expect(identityDeprovisioningNode.position.y).toBeLessThan(
      identityMaintenanceNode.position.y
    )
    expect(identityMaintenanceNode.position.y).toBeLessThan(
      identityProvisioningNode.position.y
    )
    expectGraphEdgeTargetHandle(
      graph,
      "n-iam->n-access-management",
      TAXONOMY_TARGET_HANDLE_ID_RIGHT
    )
    expectGraphEdgeTargetHandle(
      graph,
      "n-iam->n-identity-management",
      TAXONOMY_TARGET_HANDLE_ID_LEFT
    )
    expectGraphEdgeTargetHandle(
      graph,
      "n-access-management->n-access-control",
      TAXONOMY_TARGET_HANDLE_ID_RIGHT
    )
    expectGraphEdgeTargetHandle(
      graph,
      "n-1fa->n-by-knowledge",
      TAXONOMY_TARGET_HANDLE_ID_RIGHT
    )
    expectGraphEdgeTargetHandle(
      graph,
      "n-identity-management->n-identity-provisioning",
      TAXONOMY_TARGET_HANDLE_ID_LEFT
    )
    expectGraphEdgeTargetHandle(
      graph,
      "n-identity-provisioning->n-identity-registration",
      TAXONOMY_TARGET_HANDLE_ID_LEFT
    )
  })

  it("splits more than two sorted root branches evenly across both sides", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-half-split-root",
      parentId: null,
      shortLabel: "Half Split Root",
    })
    const alphaNode = createTaxonomyNodeFixture({
      id: "n-half-split-alpha",
      parentId: rootNode.id,
      shortLabel: "Alpha",
    })
    const betaNode = createTaxonomyNodeFixture({
      id: "n-half-split-beta",
      parentId: rootNode.id,
      shortLabel: "Beta",
    })
    const deltaNode = createTaxonomyNodeFixture({
      id: "n-half-split-delta",
      parentId: rootNode.id,
      shortLabel: "Delta",
    })
    const gammaNode = createTaxonomyNodeFixture({
      id: "n-half-split-gamma",
      parentId: rootNode.id,
      shortLabel: "Gamma",
    })
    const graph = deriveTaxonomyGraph([
      rootNode,
      gammaNode,
      betaNode,
      alphaNode,
      deltaNode,
    ])
    const alphaGraphNode = getGraphNode(graph.nodes, alphaNode.id)
    const betaGraphNode = getGraphNode(graph.nodes, betaNode.id)
    const deltaGraphNode = getGraphNode(graph.nodes, deltaNode.id)
    const gammaGraphNode = getGraphNode(graph.nodes, gammaNode.id)

    expect(alphaGraphNode.position.x).toBeLessThan(0)
    expect(betaGraphNode.position.x).toBeLessThan(0)
    expect(deltaGraphNode.position.x).toBeGreaterThan(0)
    expect(gammaGraphNode.position.x).toBeGreaterThan(0)
    expect(alphaGraphNode.position.y).toBeLessThan(betaGraphNode.position.y)
    expect(deltaGraphNode.position.y).toBeLessThan(gammaGraphNode.position.y)
    expect(alphaGraphNode.position.y).toBe(deltaGraphNode.position.y)
    expect(betaGraphNode.position.y).toBe(gammaGraphNode.position.y)
  })

  it("emphasizes the selected node, its ancestors, and the connections on that branch", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(fixture.nodes),
      selectedNodeId: fixture.detailsLeafNode.id,
    })

    expect(
      getGraphNode(graph.nodes, fixture.detailsLeafNode.id).data
    ).toMatchObject({
      visualState: "selected",
    })
    expect(
      getGraphNode(graph.nodes, fixture.detailsParentNode.id).data
    ).toMatchObject({
      visualState: "context",
    })
    expect(
      getGraphNode(graph.nodes, fixture.primarySectionNode.id).data
    ).toMatchObject({
      visualState: "context",
    })
    expect(getGraphNode(graph.nodes, fixture.rootNode.id).data).toMatchObject({
      visualState: "context",
    })
    expect(
      getGraphNode(graph.nodes, fixture.detailsSiblingNode.id).data
    ).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphEdge(
        graph,
        `${fixture.rootNode.id}->${fixture.primarySectionNode.id}`
      ).data
    ).toMatchObject({
      visualState: "active",
    })
    expect(
      getGraphEdge(
        graph,
        `${fixture.rootNode.id}->${fixture.primarySectionNode.id}`
      ).style
    ).toEqual(
      expect.objectContaining({
        opacity: 1,
      })
    )
    expect(
      getGraphEdge(
        graph,
        `${fixture.detailsParentNode.id}->${fixture.detailsLeafNode.id}`
      ).data
    ).toMatchObject({
      visualState: "active",
    })
    expect(
      getGraphEdge(
        graph,
        `${fixture.detailsParentNode.id}->${fixture.detailsSiblingNode.id}`
      ).data
    ).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphEdge(
        graph,
        `${fixture.detailsParentNode.id}->${fixture.detailsSiblingNode.id}`
      ).style
    ).toEqual(
      expect.objectContaining({
        opacity: 0.2,
      })
    )
    expect(
      getGraphEdge(
        graph,
        `${fixture.primarySectionNode.id}->${fixture.moveTargetParentNode.id}`
      ).data
    ).toMatchObject({
      visualState: "dimmed",
    })
  })

  it("dims every connection when the selected node is the root", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(fixture.nodes),
      selectedNodeId: fixture.rootNode.id,
    })

    expect(getGraphNode(graph.nodes, fixture.rootNode.id).data).toMatchObject({
      visualState: "selected",
    })
    expect(
      graph.nodes
        .filter((node) => node.id !== fixture.rootNode.id)
        .map((node) => node.data.visualState)
    ).toEqual(Array.from({ length: fixture.nodes.length - 1 }, () => "dimmed"))
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: fixture.nodes.length - 1 }, () => "dimmed")
    )
    expect(graph.edges.map((edge) => edge.style?.opacity)).toEqual(
      Array.from({ length: fixture.nodes.length - 1 }, () => 0.2)
    )
  })

  it("falls back to the default visual state when the selected node is not visible", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: new Set([
        fixture.rootNode.id,
        fixture.primarySectionNode.id,
      ]),
      selectedNodeId: fixture.detailsLeafNode.id,
    })

    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: 5 }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 4 }, () => "default")
    )
  })

  it("hides only the descendants of a collapsed branch", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: new Set([
        fixture.rootNode.id,
        fixture.primarySectionNode.id,
        fixture.detailsParentNode.id,
      ]),
    })

    expect(graph.nodes.map((node) => node.id)).toEqual([
      fixture.rootNode.id,
      fixture.otherSectionNode.id,
      fixture.primarySectionNode.id,
      fixture.detailsParentNode.id,
      fixture.moveTargetParentNode.id,
      fixture.collapsibleBranchNode.id,
      fixture.detailsLeafNode.id,
      fixture.detailsSiblingNode.id,
    ])
    expect(graph.edges.map((edge) => edge.id)).toEqual([
      `${fixture.rootNode.id}->${fixture.otherSectionNode.id}`,
      `${fixture.rootNode.id}->${fixture.primarySectionNode.id}`,
      `${fixture.primarySectionNode.id}->${fixture.detailsParentNode.id}`,
      `${fixture.primarySectionNode.id}->${fixture.moveTargetParentNode.id}`,
      `${fixture.detailsParentNode.id}->${fixture.collapsibleBranchNode.id}`,
      `${fixture.detailsParentNode.id}->${fixture.detailsLeafNode.id}`,
      `${fixture.detailsParentNode.id}->${fixture.detailsSiblingNode.id}`,
    ])
    expect(
      getGraphNode(graph.nodes, fixture.collapsibleBranchNode.id).data
    ).toMatchObject({
      hasChildren: true,
      isExpanded: false,
    })
    expect(
      getGraphNode(graph.nodes, fixture.detailsParentNode.id).data
    ).toMatchObject({
      hasChildren: true,
      isExpanded: true,
    })
  })

  it("keeps the root visible when the root branch is collapsed", () => {
    const fixture = createTaxonomyWorkflowFixture()
    const graph = deriveTaxonomyGraph(fixture.nodes, {
      expandedNodeIds: new Set(),
    })

    expect(graph.edges).toEqual([])
    expect(graph.nodes).toHaveLength(1)
    expect(getGraphNode(graph.nodes, fixture.rootNode.id)).toMatchObject({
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

  it("TAX-FEAT-01-QS-PER-02 derives first-child placement for a created node under 1,000 siblings within 200 ms", () => {
    const fixture = createWideTaxonomyFixture({
      childCount: 1_000,
      parentId: "n-create-visual-parent",
      parentLabel: "Create Visual Parent",
      rootId: "n-create-visual-root",
      rootLabel: "Create Visual Root",
    })

    function createAndDeriveGraph() {
      const creationResult = assertCreatedTaxonomyNodeResult(
        createTaxonomyNodeFromForm({
          generateNodeId: () => "created-first-child",
          nodes: fixture.nodes,
          parentId: fixture.parentNode.id,
          value: createValidTaxonomyNodeFormValue({
            parentId: fixture.parentNode.id,
            shortLabel: "AAA Created First Child",
          }),
        })
      )
      const graph = deriveTaxonomyGraph(creationResult.nodes, {
        expandedNodeIds: deriveExpandableTaxonomyNodeIds(creationResult.nodes),
      })

      return {
        creationResult,
        graph,
      }
    }

    createAndDeriveGraph()

    const { durationMs, result } = measureSyncOperationMs(createAndDeriveGraph)
    const parentGraphNodeIndex = result.graph.nodes.findIndex(
      (node) => node.id === fixture.parentNode.id
    )
    const firstVisibleChildNode = result.graph.nodes[parentGraphNodeIndex + 1]
    const sortedChildNodeIds = indexTaxonomyChildNodesByParentId(
      result.creationResult.nodes
    )
      .get(fixture.parentNode.id)
      ?.map((node) => node.id)

    expectOperationWithinBudget(durationMs, visualUpdateBudgetMs)
    expect(firstVisibleChildNode?.id).toBe("n-created-first-child")
    expect(sortedChildNodeIds?.slice(0, 3)).toEqual([
      "n-created-first-child",
      "n-create-visual-parent-child-0000",
      "n-create-visual-parent-child-0001",
    ])
  })

  it("TAX-FEAT-02-QS-PER-01 derives expanded and collapsed graph states for 1,000 visible nodes within 200 ms each", () => {
    const fixture = createVisibleTreeTaxonomyFixture(1_000)
    const expandedNodeIds = deriveExpandableTaxonomyNodeIds(fixture.nodes)
    const collapsedNodeIds = new Set([fixture.rootNode.id])

    deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds })
    deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds: collapsedNodeIds })

    const expandedMeasurement = measureSyncOperationMs(() =>
      deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds })
    )
    const collapsedMeasurement = measureSyncOperationMs(() =>
      deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds: collapsedNodeIds })
    )

    expectOperationWithinBudget(
      expandedMeasurement.durationMs,
      visualUpdateBudgetMs
    )
    expectOperationWithinBudget(
      collapsedMeasurement.durationMs,
      visualUpdateBudgetMs
    )
    expect(expandedMeasurement.result.nodes).toHaveLength(1_000)
    expect(collapsedMeasurement.result.nodes.map((node) => node.id)).toEqual([
      fixture.rootNode.id,
      fixture.parentNode.id,
    ])
  })

  it("TAX-FEAT-03-QS-PER-02 derives first-child placement for a moved node under 1,000 siblings within 200 ms", () => {
    const fixture = createWideTaxonomyFixture({
      childCount: 1_000,
      childLabelPrefix: "Existing Child",
      parentId: "n-move-new-parent",
      parentLabel: "Move New Parent",
      rootId: "n-move-root",
      rootLabel: "Move Root",
    })
    const oldParentNode = createTaxonomyNodeFixture({
      id: "n-move-old-parent",
      parentId: fixture.rootNode.id,
      shortLabel: "Move Old Parent",
    })
    const movedNode = createTaxonomyNodeFixture({
      id: "n-moved-node",
      parentId: oldParentNode.id,
      shortLabel: "AAA Moved Node",
    })
    const movedChildNode = createTaxonomyNodeFixture({
      id: "n-moved-node-child",
      parentId: movedNode.id,
      shortLabel: "Moved Node Child",
    })
    const nodes = [...fixture.nodes, oldParentNode, movedNode, movedChildNode]

    function moveAndDeriveGraph() {
      const updateResult = assertUpdatedTaxonomyNodeResult(
        updateTaxonomyNodeFromForm({
          nodeId: movedNode.id,
          nodes,
          value: {
            ...createTaxonomyNodeFormValueFromNode(movedNode),
            parentId: fixture.parentNode.id,
          },
        })
      )
      const graph = deriveTaxonomyGraph(updateResult.nodes, {
        expandedNodeIds: deriveExpandableTaxonomyNodeIds(updateResult.nodes),
      })

      return {
        graph,
        updateResult,
      }
    }

    moveAndDeriveGraph()

    const { durationMs, result } = measureSyncOperationMs(moveAndDeriveGraph)
    const hasMovedNodeEdge = result.graph.edges.some(
      (edge) =>
        edge.source === fixture.parentNode.id && edge.target === movedNode.id
    )
    const sortedChildNodeIds = indexTaxonomyChildNodesByParentId(
      result.updateResult.nodes
    )
      .get(fixture.parentNode.id)
      ?.map((node) => node.id)

    expectOperationWithinBudget(durationMs, visualUpdateBudgetMs)
    expect(hasMovedNodeEdge).toBe(true)
    expect(sortedChildNodeIds?.slice(0, 3)).toEqual([
      movedNode.id,
      "n-move-new-parent-child-0000",
      "n-move-new-parent-child-0001",
    ])
    expect(
      result.updateResult.nodes.find((node) => node.id === movedChildNode.id)
        ?.parentId
    ).toBe(movedNode.id)
  })

  it("TAX-FEAT-04-QS-PER-02 derives the visible graph after deleting a non-root subtree from 1,000 visible nodes within 200 ms", () => {
    const fixture = createDeletionTaxonomyFixture(1_000)

    function deleteAndDeriveGraph() {
      const deletionResult = assertDeletedTaxonomyNodeResult(
        deleteTaxonomyNodeSubtree({
          nodeId: fixture.deletedNode.id,
          nodes: fixture.nodes,
        })
      )
      const graph = deriveTaxonomyGraph(deletionResult.nodes, {
        expandedNodeIds: deriveExpandableTaxonomyNodeIds(deletionResult.nodes),
      })

      return {
        deletionResult,
        graph,
      }
    }

    deleteAndDeriveGraph()

    const { durationMs, result } = measureSyncOperationMs(deleteAndDeriveGraph)
    const graphNodeIds = result.graph.nodes.map((node) => node.id)

    expectOperationWithinBudget(durationMs, visualUpdateBudgetMs)
    expect(graphNodeIds).not.toContain(fixture.deletedNode.id)
    expect(graphNodeIds).not.toContain(fixture.deletedChildNode.id)
    expect(result.graph.nodes).toHaveLength(998)
    assertValidTaxonomyTree(result.deletionResult.nodes)
  })

  it("returns an empty graph when no root taxonomy node exists", () => {
    expect(deriveTaxonomyGraph([])).toEqual({
      edges: [],
      nodes: [],
    })
  })
})
