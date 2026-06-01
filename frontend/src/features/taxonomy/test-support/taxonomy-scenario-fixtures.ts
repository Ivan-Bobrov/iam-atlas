import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"
import {
  createEmptyTaxonomyNodeFormValue,
  type CreateTaxonomyNodeFromFormResult,
  type TaxonomyNodeFormValue,
  type UpdateTaxonomyNodeFromFormResult,
} from "@/features/taxonomy/model/taxonomy-node-create"
import type { DeleteTaxonomyNodeSubtreeResult } from "@/features/taxonomy/model/taxonomy-node-delete"

export type TaxonomyNodeFixtureOptions = {
  anchorSource?: Partial<TaxonomySource>
  description?: string
  fullLabel?: string
  id: string
  notes?: string
  parentId: string | null
  shortLabel: string
  supportingSources?: readonly TaxonomySource[]
}

export type WideTaxonomyFixtureOptions = {
  childCount: number
  childLabelPrefix?: string
  parentId?: string
  parentLabel?: string
  rootId?: string
  rootLabel?: string
}

export type TaxonomyWorkflowFixture = {
  collapsibleBranchChildren: readonly [TaxonomyNode, TaxonomyNode, TaxonomyNode]
  collapsibleBranchNode: TaxonomyNode
  detailsLeafNode: TaxonomyNode
  detailsParentNode: TaxonomyNode
  detailsSiblingNode: TaxonomyNode
  moveTargetParentNode: TaxonomyNode
  nodes: readonly TaxonomyNode[]
  otherSectionNode: TaxonomyNode
  primarySectionNode: TaxonomyNode
  rootNode: TaxonomyNode
}

type CreatedTaxonomyNodeResult = Extract<
  CreateTaxonomyNodeFromFormResult,
  { status: "created" }
>

type UpdatedTaxonomyNodeResult = Extract<
  UpdateTaxonomyNodeFromFormResult,
  { status: "updated" }
>

type DeletedTaxonomyNodeResult = Extract<
  DeleteTaxonomyNodeSubtreeResult,
  { status: "deleted" }
>

export function createTaxonomyNodeFixture({
  anchorSource,
  description,
  fullLabel,
  id,
  notes,
  parentId,
  shortLabel,
  supportingSources = [],
}: TaxonomyNodeFixtureOptions): TaxonomyNode {
  return {
    anchorSource: {
      cite: anchorSource?.cite ?? `${shortLabel} source`,
      url:
        anchorSource?.url ??
        `https://example.invalid/taxonomy/${encodeURIComponent(id)}`,
    },
    description: description ?? `${shortLabel} taxonomy node description.`,
    fullLabel: fullLabel ?? shortLabel,
    id,
    parentId,
    shortLabel,
    supportingSources,
    ...(notes === undefined ? {} : { notes }),
  }
}

export function createWideTaxonomyFixture({
  childCount,
  childLabelPrefix = "Child",
  parentId = "n-wide-parent",
  parentLabel = "Wide Parent",
  rootId = "n-wide-root",
  rootLabel = "Wide Root",
}: WideTaxonomyFixtureOptions) {
  const rootNode = createTaxonomyNodeFixture({
    id: rootId,
    parentId: null,
    shortLabel: rootLabel,
  })
  const parentNode = createTaxonomyNodeFixture({
    id: parentId,
    parentId: rootNode.id,
    shortLabel: parentLabel,
  })
  const childNodes = Array.from({ length: childCount }, (_, index) => {
    const paddedIndex = index.toString().padStart(4, "0")

    return createTaxonomyNodeFixture({
      id: `${parentId}-child-${paddedIndex}`,
      parentId: parentNode.id,
      shortLabel: `${childLabelPrefix} ${paddedIndex}`,
    })
  })

  return {
    childNodes,
    nodes: [rootNode, parentNode, ...childNodes],
    parentNode,
    rootNode,
  }
}

export function createVisibleTreeTaxonomyFixture(visibleNodeCount: number) {
  if (visibleNodeCount < 2) {
    throw new Error("A visible tree fixture needs at least root and parent.")
  }

  return createWideTaxonomyFixture({
    childCount: visibleNodeCount - 2,
    childLabelPrefix: "Visible Node",
    parentId: "n-visible-parent",
    parentLabel: "Visible Parent",
    rootId: "n-visible-root",
    rootLabel: "Visible Root",
  })
}

export function createTaxonomyWorkflowFixture(): TaxonomyWorkflowFixture {
  const rootNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Root Taxonomy",
    id: "n-scenario-root",
    parentId: null,
    shortLabel: "Scenario Root",
  })
  const primarySectionNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Primary Section",
    id: "n-scenario-primary-section",
    parentId: rootNode.id,
    shortLabel: "Scenario Primary",
  })
  const otherSectionNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Other Section",
    id: "n-scenario-other-section",
    parentId: rootNode.id,
    shortLabel: "Scenario Other",
  })
  const detailsParentNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Details Parent",
    id: "n-scenario-details-parent",
    parentId: primarySectionNode.id,
    shortLabel: "Scenario Details",
  })
  const moveTargetParentNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Target Parent",
    id: "n-scenario-target-parent",
    parentId: primarySectionNode.id,
    shortLabel: "Scenario Target",
  })
  const collapsibleBranchNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Collapsible Branch",
    id: "n-scenario-branch",
    parentId: detailsParentNode.id,
    shortLabel: "Scenario Branch",
  })
  const detailsLeafNode = createTaxonomyNodeFixture({
    anchorSource: {
      cite: "Scenario Leaf source",
      url: "https://example.invalid/taxonomy/scenario-leaf-source",
    },
    description: "Scenario leaf taxonomy node description for details.",
    fullLabel: "Scenario Leaf Node",
    id: "n-scenario-leaf",
    parentId: detailsParentNode.id,
    shortLabel: "Scenario Leaf",
    supportingSources: [
      {
        cite: "Scenario Leaf supporting source",
        url: "https://example.invalid/taxonomy/scenario-leaf-supporting-source",
      },
    ],
  })
  const detailsSiblingNode = createTaxonomyNodeFixture({
    fullLabel: "Scenario Sibling Node",
    id: "n-scenario-sibling",
    parentId: detailsParentNode.id,
    shortLabel: "Scenario Sibling",
  })
  const collapsibleBranchChildren = [
    createTaxonomyNodeFixture({
      fullLabel: "Scenario Branch Child Alpha",
      id: "n-scenario-branch-child-alpha",
      parentId: collapsibleBranchNode.id,
      shortLabel: "Scenario Branch Alpha",
    }),
    createTaxonomyNodeFixture({
      fullLabel: "Scenario Branch Child Beta",
      id: "n-scenario-branch-child-beta",
      parentId: collapsibleBranchNode.id,
      shortLabel: "Scenario Branch Beta",
    }),
    createTaxonomyNodeFixture({
      fullLabel: "Scenario Branch Child Gamma",
      id: "n-scenario-branch-child-gamma",
      parentId: collapsibleBranchNode.id,
      shortLabel: "Scenario Branch Gamma",
    }),
  ] as const

  return {
    collapsibleBranchChildren,
    collapsibleBranchNode,
    detailsLeafNode,
    detailsParentNode,
    detailsSiblingNode,
    moveTargetParentNode,
    nodes: [
      rootNode,
      primarySectionNode,
      otherSectionNode,
      detailsParentNode,
      moveTargetParentNode,
      collapsibleBranchNode,
      detailsLeafNode,
      detailsSiblingNode,
      ...collapsibleBranchChildren,
    ],
    otherSectionNode,
    primarySectionNode,
    rootNode,
  }
}

export function createSearchTaxonomyFixture(nodeCount: number) {
  if (nodeCount < 4) {
    throw new Error("A search fixture needs at least four nodes.")
  }

  const rootNode = createTaxonomyNodeFixture({
    id: "n-search-root",
    parentId: null,
    shortLabel: "Search Root",
  })
  const sectionNode = createTaxonomyNodeFixture({
    id: "n-search-section",
    parentId: rootNode.id,
    shortLabel: "Search Section",
  })
  const groupNode = createTaxonomyNodeFixture({
    id: "n-search-group",
    parentId: sectionNode.id,
    shortLabel: "Search Group",
  })
  const childCount = nodeCount - 3
  const matchingNodeIndex = childCount - 1
  const childNodes = Array.from({ length: childCount }, (_, index) => {
    const paddedIndex = index.toString().padStart(4, "0")
    const isMatchingNode = index === matchingNodeIndex

    return createTaxonomyNodeFixture({
      description: isMatchingNode
        ? "Readable scenario needle for taxonomy search navigation."
        : `Searchable fixture node ${paddedIndex}.`,
      fullLabel: isMatchingNode
        ? "Readable Scenario Match"
        : `Search Fixture Node ${paddedIndex}`,
      id: `n-search-node-${paddedIndex}`,
      notes: isMatchingNode ? "Inspect this scenario search result." : "",
      parentId: groupNode.id,
      shortLabel: isMatchingNode
        ? "Scenario Search Match"
        : `Search Node ${paddedIndex}`,
    })
  })
  const matchingNode = childNodes[matchingNodeIndex]

  if (!matchingNode) {
    throw new Error("Expected the search fixture to include a matching node.")
  }

  return {
    ancestorNodeIds: [rootNode.id, sectionNode.id, groupNode.id],
    matchingNode,
    nodes: [rootNode, sectionNode, groupNode, ...childNodes],
  }
}

export function createDeletionTaxonomyFixture(visibleNodeCount: number) {
  if (visibleNodeCount < 4) {
    throw new Error("A deletion fixture needs at least four visible nodes.")
  }

  const rootNode = createTaxonomyNodeFixture({
    id: "n-delete-root",
    parentId: null,
    shortLabel: "Delete Root",
  })
  const parentNode = createTaxonomyNodeFixture({
    id: "n-delete-parent",
    parentId: rootNode.id,
    shortLabel: "Delete Parent",
  })
  const deletedNode = createTaxonomyNodeFixture({
    id: "n-delete-target",
    parentId: parentNode.id,
    shortLabel: "Delete Target",
  })
  const deletedChildNode = createTaxonomyNodeFixture({
    id: "n-delete-target-child",
    parentId: deletedNode.id,
    shortLabel: "Delete Target Child",
  })
  const siblingNodes = Array.from(
    { length: visibleNodeCount - 4 },
    (_, index) => {
      const paddedIndex = index.toString().padStart(4, "0")

      return createTaxonomyNodeFixture({
        id: `n-delete-sibling-${paddedIndex}`,
        parentId: parentNode.id,
        shortLabel: `Delete Sibling ${paddedIndex}`,
      })
    }
  )

  return {
    deletedChildNode,
    deletedNode,
    nodes: [
      rootNode,
      parentNode,
      deletedNode,
      deletedChildNode,
      ...siblingNodes,
    ],
    parentNode,
    rootNode,
    siblingNodes,
  }
}

export function createValidTaxonomyNodeFormValue({
  description,
  fullLabel,
  parentId,
  shortLabel,
}: {
  description?: string
  fullLabel?: string
  parentId: string
  shortLabel: string
}): TaxonomyNodeFormValue {
  return {
    ...createEmptyTaxonomyNodeFormValue(parentId),
    anchorSource: {
      cite: `${shortLabel} source`,
      url: `https://example.invalid/${encodeURIComponent(shortLabel)}`,
    },
    description: description ?? `${shortLabel} scenario description.`,
    fullLabel: fullLabel ?? shortLabel,
    shortLabel,
  }
}

export function assertCreatedTaxonomyNodeResult(
  result: CreateTaxonomyNodeFromFormResult
): CreatedTaxonomyNodeResult {
  if (result.status !== "created") {
    throw new Error("Expected taxonomy node creation to succeed.")
  }

  return result
}

export function assertUpdatedTaxonomyNodeResult(
  result: UpdateTaxonomyNodeFromFormResult
): UpdatedTaxonomyNodeResult {
  if (result.status !== "updated") {
    throw new Error("Expected taxonomy node update to succeed.")
  }

  return result
}

export function assertDeletedTaxonomyNodeResult(
  result: DeleteTaxonomyNodeSubtreeResult
): DeletedTaxonomyNodeResult {
  if (result.status !== "deleted") {
    throw new Error("Expected taxonomy node deletion to succeed.")
  }

  return result
}

export function assertValidTaxonomyTree(nodes: readonly TaxonomyNode[]) {
  const rootNodes = nodes.filter((node) => node.parentId === null)

  if (rootNodes.length !== 1) {
    throw new Error(
      `Expected exactly one root node, found ${rootNodes.length}.`
    )
  }

  const nodesById = new Map<string, TaxonomyNode>()

  for (const node of nodes) {
    if (nodesById.has(node.id)) {
      throw new Error(`Expected unique node IDs, found duplicate ${node.id}.`)
    }

    nodesById.set(node.id, node)
  }

  for (const node of nodes) {
    if (node.parentId !== null && !nodesById.has(node.parentId)) {
      throw new Error(
        `Expected parent ${node.parentId} for node ${node.id} to exist.`
      )
    }
  }

  for (const node of nodes) {
    const visitedNodeIds = new Set<string>()
    let currentNode: TaxonomyNode | undefined = node

    while (currentNode && currentNode.parentId !== null) {
      if (visitedNodeIds.has(currentNode.id)) {
        throw new Error(`Expected no hierarchy cycles, found ${node.id}.`)
      }

      visitedNodeIds.add(currentNode.id)
      currentNode = nodesById.get(currentNode.parentId)
    }
  }
}
