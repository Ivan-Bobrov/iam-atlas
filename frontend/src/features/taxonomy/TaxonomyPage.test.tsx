import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { TaxonomyPage } from "./TaxonomyPage"

import { TAXONOMY_CANVAS_FIT_VIEW_PADDING } from "@/features/taxonomy/components/taxonomy-canvas-viewport"
import {
  canonicalTaxonomyBundle,
  type CanonicalTaxonomyBundle,
} from "@/features/taxonomy/data/canonical-taxonomy"
import {
  TAXONOMY_TARGET_HANDLE_ID_LEFT,
  TAXONOMY_TARGET_HANDLE_ID_RIGHT,
} from "@/features/taxonomy/graph/taxonomy-graph"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import {
  deriveTaxonomyNodePath,
  indexTaxonomyNodesById,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import { createIndexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import { resetOutdatedCanonicalSnapshotAlertForTests } from "@/features/taxonomy/storage/outdated-canonical-snapshot-alert"
import {
  createTaxonomySnapshotFromCanonicalBundle,
  prepareTaxonomySnapshotForSave,
} from "@/features/taxonomy/storage/taxonomy-snapshot"
import type {
  TaxonomyLoadSnapshotResult,
  TaxonomySnapshot,
  TaxonomyStorage,
} from "@/features/taxonomy/storage/taxonomy-storage"
import {
  assertValidTaxonomyTree,
  createTaxonomyNodeFixture,
  createTaxonomyWorkflowFixture,
} from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"
import { reactFlowActions } from "@test/vitest/mocks/react-flow"
import { queryPrimaryNavigation } from "@test/vitest/queries/app-navigation"
import {
  getTaxonomyCanvasToolbar,
  getTaxonomyCanvasToolbarButtons,
} from "@test/vitest/queries/taxonomy-canvas-toolbar"

vi.mock("@xyflow/react", async () => {
  const { createReactFlowTestModule } =
    await import("@test/vitest/mocks/react-flow")

  return createReactFlowTestModule()
})

describe("TaxonomyPage", () => {
  const canonicalSnapshot = createTaxonomySnapshotFromCanonicalBundle(
    canonicalTaxonomyBundle
  )
  const workflowFixture = createTaxonomyWorkflowFixture()
  const [firstBranchChildNode] = workflowFixture.collapsibleBranchChildren

  const workflowTaxonomyBundle = {
    ...canonicalTaxonomyBundle,
    taxonomy: {
      ...canonicalTaxonomyBundle.taxonomy,
      nodes: workflowFixture.nodes,
      revision: "taxonomy-workflow-test",
      rootNodeId: workflowFixture.rootNode.id,
      updatedAt: "2026-05-25T00:00:00.000Z",
    },
  } satisfies CanonicalTaxonomyBundle
  const workflowSnapshot = createTaxonomySnapshotFromCanonicalBundle(
    workflowTaxonomyBundle
  )
  const rootShortLabel = workflowFixture.rootNode.shortLabel
  const rootSelectButtonName = `Select ${workflowFixture.rootNode.fullLabel}`
  const primarySectionLabel = workflowFixture.primarySectionNode.shortLabel
  const otherSectionLabel = workflowFixture.otherSectionNode.shortLabel
  const leafNodeId = workflowFixture.detailsLeafNode.id
  const leafShortLabel = workflowFixture.detailsLeafNode.shortLabel
  const leafFullLabel = workflowFixture.detailsLeafNode.fullLabel
  const leafSelectButtonName = `Select ${leafFullLabel}`
  const leafSearchResultName = `Select ${leafShortLabel} search result`
  const leafParentId = workflowFixture.detailsParentNode.id
  const leafParentLabel = workflowFixture.detailsParentNode.shortLabel
  const branchNodeId = workflowFixture.collapsibleBranchNode.id
  const branchShortLabel = workflowFixture.collapsibleBranchNode.shortLabel
  const branchFullLabel = workflowFixture.collapsibleBranchNode.fullLabel
  const branchSelectButtonName = `Select ${branchFullLabel}`
  const branchParentId = workflowFixture.detailsParentNode.id
  const branchParentPath = `${rootShortLabel} / ${primarySectionLabel} / ${leafParentLabel}`
  const leafPath = `${branchParentPath} / ${leafShortLabel}`
  const leafSearchParentPath = `${rootShortLabel}/${primarySectionLabel}/${leafParentLabel}`
  const moveTargetParentPath =
    `${rootShortLabel} / ${primarySectionLabel} / ` +
    workflowFixture.moveTargetParentNode.shortLabel
  const deepParentNodeId = "n-scenario-deep-parent"
  const deepParentLabel = "Scenario Deep Parent"
  const deepLeafNodeId = "n-scenario-deep-leaf"
  const deepLeafLabel = "Scenario Deep Leaf"
  const deepParentPath = `${branchParentPath} / ${deepParentLabel}`
  const deepLeafPath = `${deepParentPath} / ${deepLeafLabel}`

  function createResolvedTaxonomyStorage(
    result: TaxonomyLoadSnapshotResult = {
      snapshot: workflowSnapshot,
      status: "loaded-current",
    }
  ): TaxonomyStorage {
    return {
      loadSnapshot: vi.fn(() => Promise.resolve(result)),
      saveSnapshot: vi.fn((snapshot) => Promise.resolve(snapshot)),
    }
  }

  function createScenarioIndexedDbTaxonomyStorage(databaseName: string) {
    return createIndexedDbTaxonomyStorage({
      canonicalTaxonomyBundle: workflowTaxonomyBundle,
      databaseName,
    })
  }

  function findSnapshotNode(nodes: readonly TaxonomyNode[], nodeId: string) {
    const node = nodes.find((currentNode) => currentNode.id === nodeId)

    if (!node) {
      throw new Error(`Expected taxonomy snapshot node ${nodeId} to exist.`)
    }

    return node
  }

  function createDeepTaxonomyStorage() {
    const deepNodes: readonly TaxonomyNode[] = [
      ...workflowSnapshot.nodes,
      createTaxonomyNodeFixture({
        description: "A deeper scenario branch for breadcrumb navigation.",
        fullLabel: deepParentLabel,
        id: deepParentNodeId,
        parentId: workflowFixture.detailsParentNode.id,
        shortLabel: deepParentLabel,
      }),
      createTaxonomyNodeFixture({
        description: "A deep scenario leaf node for breadcrumb navigation.",
        fullLabel: deepLeafLabel,
        id: deepLeafNodeId,
        parentId: deepParentNodeId,
        shortLabel: deepLeafLabel,
      }),
    ]

    return createResolvedTaxonomyStorage({
      snapshot: prepareTaxonomySnapshotForSave({
        ...workflowSnapshot,
        nodes: deepNodes,
      }),
      status: "loaded-current",
    })
  }

  function createTestRect(width: number) {
    return {
      bottom: 0,
      height: 0,
      left: 0,
      right: width,
      toJSON: () => ({}),
      top: 0,
      width,
      x: 0,
      y: 0,
    } satisfies DOMRect
  }

  function mockBreadcrumbMeasurements({
    containerWidth,
    fullPathWidth,
  }: {
    containerWidth: number
    fullPathWidth: number
  }) {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function getBoundingClientRect(this: HTMLElement) {
        if (this.dataset.taxonomyBreadcrumbContainer === "true") {
          return createTestRect(containerWidth)
        }

        if (this.dataset.taxonomyBreadcrumbMeasurement === "full") {
          return createTestRect(fullPathWidth)
        }

        return createTestRect(0)
      }
    )
  }

  async function expandLoadedTaxonomy() {
    await screen.findByText(rootShortLabel)

    let [expandButton] = screen.queryAllByRole("button", { name: /^Expand / })

    while (expandButton) {
      fireEvent.click(expandButton)
      ;[expandButton] = screen.queryAllByRole("button", { name: /^Expand / })
    }
  }

  async function renderLoadedTaxonomyPage() {
    const view = render(
      <TaxonomyPage storage={createResolvedTaxonomyStorage()} />
    )

    await expandLoadedTaxonomy()

    return view
  }

  function getTaxonomySearchFrame() {
    const collapsedSearchButton = screen.queryByRole("button", {
      name: "Open taxonomy search",
    })

    if (collapsedSearchButton) {
      return collapsedSearchButton.parentElement as HTMLElement
    }

    return screen.getByRole("search", {
      name: "Taxonomy search",
    }).parentElement?.parentElement as HTMLElement
  }

  function expectTaxonomySearchFrameState({
    detailsState,
    searchState,
    width,
  }: {
    detailsState: "closed" | "open"
    searchState: "collapsed" | "open"
    width: string
  }) {
    const searchFrame = getTaxonomySearchFrame()

    expect(searchFrame).toHaveAttribute(
      "data-details-sidebar-state",
      detailsState
    )
    expect(searchFrame).toHaveAttribute("data-search-state", searchState)
    expect(searchFrame).toHaveClass(
      "right-[var(--taxonomy-search-control-right)]"
    )
    expect(
      searchFrame.style.getPropertyValue("--taxonomy-search-active-width")
    ).toBe(width)

    if (detailsState === "open") {
      expect(searchFrame).toHaveClass(
        "md:right-[var(--taxonomy-floating-inline-offset)]"
      )
    }
  }

  function expectTaxonomyNodeHandles(nodeCount: number) {
    const leftTargetHandles = screen.getAllByTestId(
      "react-flow-handle-target-left"
    )
    const rightTargetHandles = screen.getAllByTestId(
      "react-flow-handle-target-right"
    )

    expect(leftTargetHandles).toHaveLength(nodeCount)
    expect(rightTargetHandles).toHaveLength(nodeCount)
    expect(
      screen.queryByTestId("react-flow-handle-target-top")
    ).not.toBeInTheDocument()
    expect(
      screen.getAllByTestId("react-flow-handle-source-bottom")
    ).toHaveLength(nodeCount)

    for (const handle of leftTargetHandles) {
      expect(handle).toHaveAttribute(
        "data-handle-id",
        TAXONOMY_TARGET_HANDLE_ID_LEFT
      )
    }

    for (const handle of rightTargetHandles) {
      expect(handle).toHaveAttribute(
        "data-handle-id",
        TAXONOMY_TARGET_HANDLE_ID_RIGHT
      )
    }
  }

  function expectFirstTaxonomyView() {
    const nodesById = indexTaxonomyNodesById(workflowFixture.nodes)

    for (const node of workflowFixture.nodes) {
      const depth =
        deriveTaxonomyNodePath({ nodeId: node.id, nodesById }).length - 1

      expect(
        screen.queryAllByRole("button", { name: `Select ${node.fullLabel}` })
      ).toHaveLength(depth <= 2 ? 1 : 0)
    }
  }

  function openCreateNodeSidebarUnderLeafNode() {
    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))
    fireEvent.click(screen.getByRole("button", { name: "Create child node" }))

    return screen.getByRole("complementary", {
      name: "Create node",
    })
  }

  function openEditNodeSidebarForNode(selectButtonName: string) {
    fireEvent.click(screen.getByRole("button", { name: selectButtonName }))
    fireEvent.click(screen.getByRole("button", { name: "Edit node" }))

    return screen.getByRole("complementary", {
      name: "Edit node",
    })
  }

  function fillValidCreateNodeForm({
    anchorSourceCitation = "Doe et al., 2020",
    anchorSourceUrl = "https://example.invalid/scenario-child",
    description = "Scenario child node description.",
    fullLabel = "Scenario Child Node",
    shortLabel = "Scenario Child",
  }: {
    anchorSourceCitation?: string
    anchorSourceUrl?: string
    description?: string
    fullLabel?: string
    shortLabel?: string
  } = {}) {
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: shortLabel },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: fullLabel },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: description },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source Citation"), {
      target: { value: anchorSourceCitation },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: anchorSourceUrl },
    })
  }

  async function chooseParentNodeOption(optionName: string) {
    const parentSelect = screen.getByRole("combobox", {
      name: /Parent Node/,
    })

    expect(parentSelect).toHaveAttribute("data-slot", "select-trigger")

    fireEvent.pointerDown(parentSelect, {
      button: 0,
      ctrlKey: false,
      pointerType: "mouse",
    })
    fireEvent.click(await screen.findByRole("option", { name: optionName }))
  }

  function expectSidebarBreadcrumbPath(path: string) {
    expect(
      screen.getByRole("navigation", { name: /breadcrumb/i })
    ).toHaveAttribute("title", path)
  }

  async function expectWholeTaxonomyFitViewCall() {
    const fitViewOptions = {
      duration: 180,
      maxZoom: 1,
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    }

    await waitFor(() => {
      expect(reactFlowActions.fitView).toHaveBeenCalledWith(fitViewOptions)
    })
    expect(reactFlowActions.fitView).not.toHaveBeenCalledWith(
      expect.objectContaining({
        nodes: expect.any(Array),
      })
    )
  }

  function createImportedTaxonomyJson({
    rootFullLabel = "Imported Scenario Root Taxonomy",
    rootShortLabel = "Imported Scenario Root",
  }: {
    rootFullLabel?: string
    rootShortLabel?: string
  } = {}) {
    return JSON.stringify({
      ...workflowTaxonomyBundle,
      taxonomy: {
        ...workflowTaxonomyBundle.taxonomy,
        nodes: workflowTaxonomyBundle.taxonomy.nodes.map((node) =>
          node.id === workflowFixture.rootNode.id
            ? {
                ...node,
                fullLabel: rootFullLabel,
                shortLabel: rootShortLabel,
              }
            : node
        ),
        revision: "imported-taxonomy-test",
        updatedAt: "2026-05-25T00:00:00.000Z",
      },
    })
  }

  async function chooseTaxonomyJsonFile(json: string) {
    fireEvent.click(
      screen.getByRole("button", { name: "Import taxonomy JSON" })
    )
    fireEvent.change(screen.getByLabelText("Import taxonomy JSON file"), {
      target: {
        files: [
          new File([json], "taxonomy.json", {
            type: "application/json",
          }),
        ],
      },
    })
  }

  function mockTaxonomyJsonDownload() {
    const createdAnchors: HTMLAnchorElement[] = []
    const exportedBlobs: Blob[] = []
    const originalCreateElement = document.createElement.bind(document)
    const originalCreateObjectUrl = URL.createObjectURL
    const originalRevokeObjectUrl = URL.revokeObjectURL
    const createObjectURL = vi.fn((blob: Blob) => {
      exportedBlobs.push(blob)

      return "blob:taxonomy-json"
    })
    const revokeObjectURL = vi.fn()
    const anchorClick = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {})
    const createElement = vi
      .spyOn(document, "createElement")
      .mockImplementation((tagName, options) => {
        const element = originalCreateElement(tagName, options)

        if (tagName === "a") {
          createdAnchors.push(element as HTMLAnchorElement)
        }

        return element
      })

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: createObjectURL,
    })
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: revokeObjectURL,
    })

    return {
      anchorClick,
      createObjectURL,
      createdAnchors,
      exportedBlobs,
      restore: () => {
        anchorClick.mockRestore()
        createElement.mockRestore()
        Object.defineProperty(URL, "createObjectURL", {
          configurable: true,
          value: originalCreateObjectUrl,
        })
        Object.defineProperty(URL, "revokeObjectURL", {
          configurable: true,
          value: originalRevokeObjectUrl,
        })
      },
      revokeObjectURL,
    }
  }

  beforeEach(() => {
    resetOutdatedCanonicalSnapshotAlertForTests()
    reactFlowActions.fitView.mockClear()
    reactFlowActions.getZoom.mockReset()
    reactFlowActions.getZoom.mockReturnValue(1)
    reactFlowActions.zoomTo.mockClear()
  })

  it("TAX-FEAT-02-REQ-21 opens with the root node and the two levels below it", async () => {
    render(<TaxonomyPage storage={createResolvedTaxonomyStorage()} />)

    await screen.findByText(rootShortLabel)

    expectFirstTaxonomyView()
  })

  it("renders the expanded scenario taxonomy canvas", async () => {
    await renderLoadedTaxonomyPage()

    const collapseRootButton = screen.getByRole("button", {
      name: `Collapse ${rootShortLabel}`,
    })

    expect(
      screen.getByRole("region", { name: "Taxonomy workspace" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Taxonomy canvas" })
    ).toBeInTheDocument()
    for (const node of workflowFixture.nodes) {
      expect(screen.getByText(node.shortLabel)).toBeVisible()
    }
    expect(collapseRootButton).toBeVisible()
    expect(collapseRootButton).toHaveAttribute("aria-expanded", "true")
    expect(collapseRootButton).toHaveAttribute("data-slot", "button")
    expect(collapseRootButton).toHaveAttribute("data-variant", "secondary")
    expect(collapseRootButton).toHaveAttribute("data-size", "icon-xs")
    expect(collapseRootButton).toHaveClass("!pointer-events-auto")
    expectTaxonomyNodeHandles(workflowFixture.nodes.length)
    expect(
      screen.getByRole("button", { name: `Collapse ${primarySectionLabel}` })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: `Collapse ${leafParentLabel}` })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: `Collapse ${branchShortLabel}` })
    ).toBeVisible()
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Open taxonomy search" })
    ).toBeVisible()
    expectTaxonomySearchFrameState({
      detailsState: "closed",
      searchState: "collapsed",
      width: "var(--taxonomy-search-collapsed-width)",
    })
    const selectRootButton = screen.getByRole("button", {
      name: rootSelectButtonName,
    })

    expect(selectRootButton).toHaveAttribute("aria-pressed", "false")
    expect(selectRootButton).toHaveClass("nodrag")
    expect(selectRootButton).toHaveClass("nopan")
    expect(selectRootButton).toHaveClass("nowheel")
    expect(selectRootButton).toHaveClass("!pointer-events-auto")
  })

  it("renders the bundled canonical taxonomy through default storage", async () => {
    const canonicalRootNode = findSnapshotNode(
      canonicalSnapshot.nodes,
      canonicalTaxonomyBundle.taxonomy.rootNodeId
    )

    render(<TaxonomyPage />)

    expect(await screen.findByText(canonicalRootNode.shortLabel)).toBeVisible()
    expect(
      screen.getByRole("region", { name: "Taxonomy workspace" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Taxonomy canvas" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Open taxonomy search" })
    ).toBeVisible()
  })

  it("renders the canvas from storage-loaded nodes", async () => {
    const storageSnapshot = prepareTaxonomySnapshotForSave({
      ...workflowSnapshot,
      nodes: workflowSnapshot.nodes.map((node) =>
        node.id === workflowFixture.rootNode.id
          ? {
              ...node,
              fullLabel: "Stored Scenario Root Taxonomy",
              shortLabel: "Stored Scenario Root",
            }
          : node
      ),
    })

    render(
      <TaxonomyPage
        storage={createResolvedTaxonomyStorage({
          snapshot: storageSnapshot,
          status: "loaded-current",
        })}
      />
    )

    expect(await screen.findByText("Stored Scenario Root")).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Select Stored Scenario Root Taxonomy",
      })
    ).toBeVisible()
    expect(screen.queryByText(rootShortLabel)).not.toBeInTheDocument()
  })

  it("shows a loading gate while the taxonomy snapshot is pending", async () => {
    let resolveSnapshot!: (result: TaxonomyLoadSnapshotResult) => void
    const loadSnapshot = new Promise<TaxonomyLoadSnapshotResult>((resolve) => {
      resolveSnapshot = resolve
    })
    const storage: TaxonomyStorage = {
      loadSnapshot: vi.fn(() => loadSnapshot),
      saveSnapshot: vi.fn((snapshot) => Promise.resolve(snapshot)),
    }

    render(<TaxonomyPage storage={storage} />)

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading taxonomy data..."
    )

    await act(async () => {
      resolveSnapshot({
        snapshot: workflowSnapshot,
        status: "loaded-current",
      })
      await loadSnapshot
    })

    expect(await screen.findByText(rootShortLabel)).toBeVisible()
  })

  it("shows an error state when taxonomy storage fails", async () => {
    const storage: TaxonomyStorage = {
      loadSnapshot: vi.fn(() =>
        Promise.reject(new Error("IndexedDB unavailable."))
      ),
      saveSnapshot: vi.fn((snapshot) => Promise.resolve(snapshot)),
    }

    render(<TaxonomyPage storage={storage} />)

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Taxonomy data could not be loaded."
    )
    expect(screen.queryByText(rootShortLabel)).not.toBeInTheDocument()
  })

  it("alerts once per app session for an outdated customized snapshot", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {})
    const storage = createResolvedTaxonomyStorage({
      snapshot: workflowSnapshot,
      status: "outdated-customized",
    })
    const firstRender = render(<TaxonomyPage storage={storage} />)

    await expandLoadedTaxonomy()
    firstRender.unmount()
    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    expect(alert).toHaveBeenCalledTimes(1)
    expect(alert).toHaveBeenCalledWith(
      "Your local IAM taxonomy is based on an older bundled canonical taxonomy. " +
        "IAM Atlas is preserving your local changes."
    )
  })

  it("does not alert for current or auto-upgraded snapshots", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {})
    const currentRender = render(
      <TaxonomyPage
        storage={createResolvedTaxonomyStorage({
          snapshot: workflowSnapshot,
          status: "loaded-current",
        })}
      />
    )

    await expandLoadedTaxonomy()
    currentRender.unmount()
    render(
      <TaxonomyPage
        storage={createResolvedTaxonomyStorage({
          snapshot: workflowSnapshot,
          status: "upgraded-clean",
        })}
      />
    )
    await expandLoadedTaxonomy()

    expect(alert).not.toHaveBeenCalled()
  })

  it("selects a visible node, highlights its branch, and opens read-only details", async () => {
    const detailsLeafNode = findSnapshotNode(workflowSnapshot.nodes, leafNodeId)

    await renderLoadedTaxonomyPage()

    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))

    const sidebar = screen.getByRole("complementary", {
      name: "Node details",
    })

    expect(sidebar).toBeVisible()
    expect(sidebar).toHaveClass(
      "pb-[calc(var(--floating-control-offset)+var(--taxonomy-control-size)+24px)]"
    )
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("data-visual-state", "selected")
    expect(
      screen.getByRole("button", {
        name: `Select ${workflowFixture.detailsParentNode.fullLabel}`,
      })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", {
        name: `Select ${workflowFixture.primarySectionNode.fullLabel}`,
      })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", {
        name: rootSelectButtonName,
      })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", {
        name: `Select ${workflowFixture.detailsSiblingNode.fullLabel}`,
      })
    ).toHaveAttribute("data-visual-state", "dimmed")
    expectSidebarBreadcrumbPath(leafPath)
    expect(screen.getByText("Full Label")).toBeVisible()
    expect(
      within(sidebar).getAllByText(detailsLeafNode.fullLabel).length
    ).toBeGreaterThan(0)
    expect(screen.getByText("Description")).toBeVisible()
    expect(screen.getByText(detailsLeafNode.description)).toBeVisible()
    expect(screen.getByText("Anchor Source")).toBeVisible()
    expect(screen.getByText(detailsLeafNode.anchorSource.cite)).toBeVisible()
    expect(screen.getByText("Supporting Sources (1)")).toBeVisible()
    expect(
      screen.getByText(detailsLeafNode.supportingSources[0]?.cite ?? "")
    ).toBeVisible()
    expect(screen.queryByText("Notes")).not.toBeInTheDocument()
    expect(
      screen.getByRole("link", {
        name: `View source: ${detailsLeafNode.anchorSource.cite}`,
      })
    ).toHaveAttribute("href", detailsLeafNode.anchorSource.url)
    expect(screen.getByRole("button", { name: "Edit node" })).toBeEnabled()
    expect(
      screen.getByRole("button", { name: "Create child node" })
    ).toBeEnabled()
    expect(screen.getByRole("button", { name: "Delete node" })).toBeEnabled()
  })

  it("navigates from details breadcrumbs to a visible parent without saving taxonomy data", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))
    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "scenario" },
      }
    )

    reactFlowActions.fitView.mockClear()
    fireEvent.click(
      screen.getByRole("button", { name: `Go to ${branchParentPath}` })
    )

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", {
        name: `Select ${workflowFixture.detailsParentNode.fullLabel}`,
      })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "false")
    expectSidebarBreadcrumbPath(branchParentPath)
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: leafParentId }],
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    })
  })

  it("navigates from collapsed breadcrumb ancestors through the ellipsis menu", async () => {
    const storage = createDeepTaxonomyStorage()

    mockBreadcrumbMeasurements({
      containerWidth: 220,
      fullPathWidth: 560,
    })

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    fireEvent.click(
      screen.getByRole("button", { name: `Select ${deepLeafLabel}` })
    )

    expectSidebarBreadcrumbPath(deepLeafPath)
    expect(
      screen.getByRole("button", { name: "Show 4 ancestor nodes" })
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: `Go to ${rootShortLabel}` })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", {
        name: `Go to ${rootShortLabel} / ${primarySectionLabel}`,
      })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", {
        name: `Go to ${deepParentPath}`,
      })
    ).not.toBeInTheDocument()

    reactFlowActions.fitView.mockClear()
    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Show 4 ancestor nodes" }),
      {
        button: 0,
        ctrlKey: false,
        pointerType: "mouse",
      }
    )
    fireEvent.click(
      await screen.findByRole("menuitem", {
        name: `Go to ${deepParentPath}`,
      })
    )

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(
      screen.getByRole("button", { name: `Select ${deepParentLabel}` })
    ).toHaveAttribute("aria-pressed", "true")
    expectSidebarBreadcrumbPath(deepParentPath)
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: deepParentNodeId }],
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    })
  })

  it("opens edit mode from node details and returns to details when cancelled", async () => {
    await renderLoadedTaxonomyPage()

    const editSidebar = openEditNodeSidebarForNode(leafSelectButtonName)

    expect(editSidebar).toBeVisible()
    expect(
      screen.getByRole("heading", { level: 2, name: "Edit Node" })
    ).toBeVisible()
    expect(
      within(editSidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("combobox", { name: /Parent Node/ })
    ).toHaveTextContent(leafParentLabel)
    expect(
      screen.getByRole("combobox", { name: /Parent Node/ })
    ).not.toHaveTextContent(`${rootShortLabel} /`)
    expect(screen.getByLabelText("Short Label")).toHaveValue(leafShortLabel)

    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Changed draft" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))

    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expect(
      screen.queryByRole("complementary", { name: "Edit node" })
    ).not.toBeInTheDocument()
    expectSidebarBreadcrumbPath(leafPath)
    expect(screen.queryByText("Changed draft")).not.toBeInTheDocument()
  })

  it("shows a dash for the root node parent when editing the root", async () => {
    await renderLoadedTaxonomyPage()

    const editSidebar = openEditNodeSidebarForNode(rootSelectButtonName)

    expect(
      within(editSidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText("Parent Node")).toHaveValue("-")
    expect(screen.getByLabelText("Parent Node")).toHaveAttribute("readonly")
    expect(
      screen.queryByRole("combobox", { name: /Parent Node/ })
    ).not.toBeInTheDocument()
  })

  it("updates a node in IndexedDB storage, selects it, and opens updated details", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openEditNodeSidebarForNode(leafSelectButtonName)
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Scenario Method" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Scenario Leaf Method" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Updated scenario leaf description." },
    })

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(screen.getByText("Updated node Scenario Method.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(4_000)
      })
      expect(
        screen.queryByText("Updated node Scenario Method.")
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const savedNode = savedSnapshot?.nodes.find(
      (node) => node.id === leafNodeId
    )

    expect(savedNode).toMatchObject({
      description: "Updated scenario leaf description.",
      fullLabel: "Scenario Leaf Method",
      parentId: leafParentId,
      shortLabel: "Scenario Method",
    })
    expect(
      within(screen.getByTestId(`react-flow-node-${leafNodeId}`)).getByText(
        "Scenario Method"
      )
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Scenario Leaf Method" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expectSidebarBreadcrumbPath(`${branchParentPath} / Scenario Method`)
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: leafNodeId }],
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    })
  })

  it("TAX-FEAT-03-QS-REL-01 persists and restores a modified node with a valid hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-modify-scenario"
    )
    const firstView = render(<TaxonomyPage storage={storage} />)

    await expandLoadedTaxonomy()

    openEditNodeSidebarForNode(branchSelectButtonName)
    await chooseParentNodeOption(moveTargetParentPath)
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Scenario Reviews" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Scenario Reviews" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Updated scenario branch metadata." },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source Citation"), {
      target: { value: "Scenario source, 2026" },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: "https://example.invalid/operation-reviews" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(
      await screen.findByText("Updated node Scenario Reviews.")
    ).toBeVisible()

    firstView.unmount()
    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    expect(screen.getByText("Scenario Reviews")).toBeVisible()

    const restoredResult = await storage.loadSnapshot()
    const restoredNodes = restoredResult.snapshot.nodes
    const movedNodes = restoredNodes.filter((node) => node.id === branchNodeId)
    const movedNode = findSnapshotNode(restoredNodes, branchNodeId)
    const childNode = findSnapshotNode(restoredNodes, firstBranchChildNode.id)

    expect(movedNodes).toHaveLength(1)
    expect(movedNode).toMatchObject({
      anchorSource: {
        cite: "Scenario source, 2026",
        url: "https://example.invalid/operation-reviews",
      },
      description: "Updated scenario branch metadata.",
      fullLabel: "Scenario Reviews",
      parentId: workflowFixture.moveTargetParentNode.id,
      shortLabel: "Scenario Reviews",
    })
    expect(childNode.parentId).toBe(branchNodeId)
    assertValidTaxonomyTree(restoredNodes)
  })

  it("moves a node while keeping its children attached to the moved node", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openEditNodeSidebarForNode(branchSelectButtonName)
    await chooseParentNodeOption(moveTargetParentPath)
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    await act(async () => {
      await Promise.resolve()
    })

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const movedNode = savedSnapshot?.nodes.find(
      (node) => node.id === branchNodeId
    )
    const childNode = savedSnapshot?.nodes.find(
      (node) => node.id === firstBranchChildNode.id
    )

    expect(movedNode?.parentId).toBe(workflowFixture.moveTargetParentNode.id)
    expect(childNode?.parentId).toBe(branchNodeId)
    expectSidebarBreadcrumbPath(`${moveTargetParentPath} / ${branchShortLabel}`)
    expect(
      screen.getByRole("button", {
        name: `Select ${firstBranchChildNode.fullLabel}`,
      })
    ).toBeVisible()

    fireEvent.click(
      screen.getByRole("button", {
        name: `Select ${firstBranchChildNode.fullLabel}`,
      })
    )

    expectSidebarBreadcrumbPath(
      `${moveTargetParentPath} / ${branchShortLabel} / ${firstBranchChildNode.shortLabel}`
    )
  })

  it("prevents invalid edit-node submissions from saving", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openEditNodeSidebarForNode(leafSelectButtonName)
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.getByText("Short label is required.")).toBeVisible()
    expect(
      screen.getByRole("complementary", { name: "Edit node" })
    ).toBeVisible()
  })

  it("names the broken rule when an edited label already exists", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openEditNodeSidebarForNode(leafSelectButtonName)
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: branchFullLabel },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Node modification could not be completed. Full label must be unique."
    )
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
  })

  it("preserves taxonomy state and the edit draft when edit-node persistence fails", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB failed.")
    )

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openEditNodeSidebarForNode(leafSelectButtonName)
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Scenario Draft" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(
      await screen.findByText("Node modification could not be saved.")
    ).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveValue("Scenario Draft")
    expect(
      screen.queryByText("Updated node Scenario Draft.")
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("opens create mode from node details and returns to parent details when cancelled", async () => {
    await renderLoadedTaxonomyPage()

    const createSidebar = openCreateNodeSidebarUnderLeafNode()

    expect(createSidebar).toBeVisible()
    expect(createSidebar).toHaveClass(
      "pb-[calc(var(--floating-control-offset)+var(--taxonomy-control-size)+24px)]"
    )
    expect(
      screen.getByRole("heading", { level: 2, name: "Create Node" })
    ).toBeVisible()
    expect(
      within(createSidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(screen.getByLabelText("Parent Node")).toHaveValue(leafShortLabel)
    expectTaxonomySearchFrameState({
      detailsState: "open",
      searchState: "collapsed",
      width: "var(--taxonomy-search-collapsed-width)",
    })

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }))

    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expect(
      screen.queryByRole("complementary", { name: "Create node" })
    ).not.toBeInTheDocument()
    expectSidebarBreadcrumbPath(leafPath)
  })

  it("prevents invalid create-node submissions from saving", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openCreateNodeSidebarUnderLeafNode()
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.getByText("Short label is required.")).toBeVisible()
    expect(screen.getByText("Full label is required.")).toBeVisible()
    expect(screen.getByText("Description is required.")).toBeVisible()
  })

  it("names the broken rules when the labels of a new node already exist", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    openCreateNodeSidebarUnderLeafNode()
    fillValidCreateNodeForm({
      fullLabel: branchFullLabel,
      shortLabel: branchShortLabel,
    })
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Node creation could not be completed. Short label must be unique. Full label must be unique."
    )
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
  })

  it("creates a child node in IndexedDB storage, selects it, and opens its details", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(
      <TaxonomyPage
        generateNodeId={() => "scenario-addition"}
        storage={storage}
      />
    )
    await expandLoadedTaxonomy()

    openCreateNodeSidebarUnderLeafNode()
    fillValidCreateNodeForm({
      description: "Scenario addition node description.",
      fullLabel: "Scenario Addition Node",
      shortLabel: "Scenario Addition",
    })

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Create node" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(screen.getByText("Created node Scenario Addition.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(3_999)
      })
      expect(screen.getByText("Created node Scenario Addition.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(
        screen.queryByText("Created node Scenario Addition.")
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const savedNode = savedSnapshot?.nodes.find(
      (node) => node.id === "n-scenario-addition"
    )

    expect(savedNode).toMatchObject({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/scenario-child",
      },
      description: "Scenario addition node description.",
      fullLabel: "Scenario Addition Node",
      parentId: leafNodeId,
      shortLabel: "Scenario Addition",
      supportingSources: [],
    })
    expect(
      within(
        screen.getByTestId("react-flow-node-n-scenario-addition")
      ).getByText("Scenario Addition")
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Scenario Addition Node" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expectSidebarBreadcrumbPath(`${leafPath} / Scenario Addition`)
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: "n-scenario-addition" }],
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    })
  })

  it("serializes overlapping create-node saves against the latest committed snapshot", async () => {
    const storage = createResolvedTaxonomyStorage()
    const generatedNodeIds = ["queued-scenario-node", "second-scenario-node"]
    const savedSnapshots: TaxonomySnapshot[] = []
    let resolveFirstSave: (() => void) | undefined

    vi.mocked(storage.saveSnapshot).mockImplementation((snapshot) => {
      const savedSnapshot = prepareTaxonomySnapshotForSave(snapshot)

      savedSnapshots.push(savedSnapshot)

      if (savedSnapshots.length === 1) {
        return new Promise((resolve) => {
          resolveFirstSave = () => {
            resolve(savedSnapshot)
          }
        })
      }

      return Promise.resolve(savedSnapshot)
    })

    render(
      <TaxonomyPage
        generateNodeId={() => generatedNodeIds.shift() ?? "extra-node"}
        storage={storage}
      />
    )
    await expandLoadedTaxonomy()

    const createSidebar = openCreateNodeSidebarUnderLeafNode()
    fillValidCreateNodeForm({
      description: "Queued scenario node persisted through serialized saves.",
      fullLabel: "Queued Scenario Node",
      shortLabel: "Queued Scenario",
    })

    const createForm = createSidebar.querySelector("#taxonomy-node-form")

    if (!(createForm instanceof HTMLFormElement)) {
      throw new Error("Expected create-node form to be rendered.")
    }

    fireEvent.submit(createForm)

    await waitFor(() => {
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
    })
    expect(vi.mocked(storage.saveSnapshot).mock.calls[0]?.[1]).toEqual({
      expectedNodesFingerprint: workflowSnapshot.nodesFingerprint,
    })

    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Scenario Follow-Up" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Scenario Follow-Up Node" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Second scenario node description." },
    })
    fireEvent.submit(createForm)

    await act(async () => {
      await Promise.resolve()
    })

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveFirstSave?.()
      await Promise.resolve()
    })

    await waitFor(() => {
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(2)
    })
    expect(vi.mocked(storage.saveSnapshot).mock.calls[1]?.[1]).toEqual({
      expectedNodesFingerprint: savedSnapshots[0]?.nodesFingerprint,
    })

    const secondSavedSnapshot = vi.mocked(storage.saveSnapshot).mock
      .calls[1]?.[0]
    const secondSavedNodeIds = secondSavedSnapshot?.nodes.map((node) => node.id)

    expect(secondSavedNodeIds).toContain("n-queued-scenario-node")
    expect(secondSavedNodeIds).toContain("n-second-scenario-node")
    expect(
      await screen.findByText("Created node Scenario Follow-Up.")
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Scenario Follow-Up Node" })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("TAX-FEAT-01-QS-REL-01 persists and restores a created node with a valid hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-create-scenario"
    )
    const firstView = render(
      <TaxonomyPage
        generateNodeId={() => "scenario-extension"}
        storage={storage}
      />
    )

    await expandLoadedTaxonomy()

    openCreateNodeSidebarUnderLeafNode()
    fillValidCreateNodeForm({
      anchorSourceCitation: "Scenario source, 2026",
      anchorSourceUrl: "https://example.invalid/scenario-extension",
      description: "Scenario extension node persisted through IndexedDB.",
      fullLabel: "Scenario Extension Node",
      shortLabel: "Scenario Extension",
    })
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(
      await screen.findByText("Created node Scenario Extension.")
    ).toBeVisible()

    firstView.unmount()
    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    expect(screen.getByText("Scenario Extension")).toBeVisible()

    const restoredResult = await storage.loadSnapshot()
    const restoredNodes = restoredResult.snapshot.nodes
    const createdNodes = restoredNodes.filter(
      (node) => node.id === "n-scenario-extension"
    )
    const createdNode = findSnapshotNode(restoredNodes, "n-scenario-extension")

    expect(createdNodes).toHaveLength(1)
    expect(createdNode).toMatchObject({
      anchorSource: {
        cite: "Scenario source, 2026",
        url: "https://example.invalid/scenario-extension",
      },
      description: "Scenario extension node persisted through IndexedDB.",
      fullLabel: "Scenario Extension Node",
      parentId: leafNodeId,
      shortLabel: "Scenario Extension",
      supportingSources: [],
    })
    assertValidTaxonomyTree(restoredNodes)
  })

  it("preserves taxonomy state and the create draft when create-node persistence fails", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB failed.")
    )

    render(
      <TaxonomyPage
        generateNodeId={() => "failed-scenario-node"}
        storage={storage}
      />
    )
    await expandLoadedTaxonomy()

    openCreateNodeSidebarUnderLeafNode()
    fillValidCreateNodeForm({
      fullLabel: "Failed Scenario Node",
      shortLabel: "Failed Scenario",
    })
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(
      await screen.findByText("Node creation could not be saved.")
    ).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveValue("Failed Scenario")
    expect(
      screen.queryByRole("button", {
        name: "Select Failed Scenario Node",
      })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("deletes a confirmed non-root subtree in IndexedDB storage and focuses its parent", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    fireEvent.click(
      screen.getByRole("button", { name: branchSelectButtonName })
    )
    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: firstBranchChildNode.shortLabel },
      }
    )

    expect(
      screen.getByRole("search", { name: "Taxonomy search" })
    ).toBeVisible()

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(confirm).toHaveBeenCalledWith(
        `Delete ${branchFullLabel}?\n\n` +
          "This will also delete all descendant nodes. This action cannot be undone."
      )
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

      const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
      const savedNodeIds = savedSnapshot?.nodes.map((node) => node.id)

      expect(savedNodeIds).not.toContain(branchNodeId)
      for (const branchChildNode of workflowFixture.collapsibleBranchChildren) {
        expect(savedNodeIds).not.toContain(branchChildNode.id)
      }
      expect(savedNodeIds).toContain(workflowFixture.rootNode.id)
      expect(savedNodeIds).toContain(workflowFixture.primarySectionNode.id)
      expect(
        screen.queryByRole("button", { name: branchSelectButtonName })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole("button", {
          name: `Select ${firstBranchChildNode.fullLabel}`,
        })
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole("button", {
          name: `Select ${workflowFixture.detailsParentNode.fullLabel}`,
        })
      ).toHaveAttribute("aria-pressed", "true")
      expectSidebarBreadcrumbPath(branchParentPath)
      expect(
        screen.queryByRole("search", { name: "Taxonomy search" })
      ).not.toBeInTheDocument()
      expect(
        screen.getByText(`Deleted node ${branchShortLabel}.`)
      ).toBeVisible()
      expect(reactFlowActions.fitView).toHaveBeenCalledWith({
        duration: 180,
        maxZoom: 1,
        nodes: [{ id: branchParentId }],
        padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
      })

      act(() => {
        vi.advanceTimersByTime(4_000)
      })
      expect(
        screen.queryByText(`Deleted node ${branchShortLabel}.`)
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
      confirm.mockRestore()
    }
  })

  it("TAX-FEAT-04-QS-REL-01 persists and restores a deletion with a valid remaining hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-delete-scenario"
    )
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)
    const firstView = render(<TaxonomyPage storage={storage} />)

    await expandLoadedTaxonomy()

    try {
      fireEvent.click(
        screen.getByRole("button", { name: branchSelectButtonName })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(
        await screen.findByText(`Deleted node ${branchShortLabel}.`)
      ).toBeVisible()

      firstView.unmount()
      render(<TaxonomyPage storage={storage} />)
      await expandLoadedTaxonomy()

      expect(screen.getByText(rootShortLabel)).toBeVisible()
      expect(
        screen.queryByRole("button", { name: branchSelectButtonName })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole("button", {
          name: `Select ${firstBranchChildNode.fullLabel}`,
        })
      ).not.toBeInTheDocument()

      const restoredResult = await storage.loadSnapshot()
      const restoredNodes = restoredResult.snapshot.nodes
      const restoredNodeIds = restoredNodes.map((node) => node.id)

      expect(restoredNodeIds).not.toContain(branchNodeId)
      for (const branchChildNode of workflowFixture.collapsibleBranchChildren) {
        expect(restoredNodeIds).not.toContain(branchChildNode.id)
      }
      expect(restoredNodeIds).toContain(workflowFixture.rootNode.id)
      expect(restoredNodeIds).toContain(workflowFixture.primarySectionNode.id)
      assertValidTaxonomyTree(restoredNodes)
    } finally {
      confirm.mockRestore()
    }
  })

  it("disables node deletion while deletion persistence is pending", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)
    let resolveSaveSnapshot: (() => void) | undefined

    vi.mocked(storage.saveSnapshot).mockImplementationOnce(
      (snapshot) =>
        new Promise((resolve) => {
          resolveSaveSnapshot = () => {
            resolve(snapshot)
          }
        })
    )

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    try {
      fireEvent.click(
        screen.getByRole("button", { name: leafSelectButtonName })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
      expect(screen.getByRole("button", { name: "Delete node" })).toBeDisabled()

      await act(async () => {
        resolveSaveSnapshot?.()
        await Promise.resolve()
      })

      expect(screen.getByText(`Deleted node ${leafShortLabel}.`)).toBeVisible()
      expect(
        screen.getByRole("button", {
          name: `Select ${workflowFixture.detailsParentNode.fullLabel}`,
        })
      ).toHaveAttribute("aria-pressed", "true")
      expect(screen.getByRole("button", { name: "Delete node" })).toBeEnabled()
    } finally {
      confirm.mockRestore()
    }
  })

  it("preserves taxonomy state when node deletion is cancelled", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false)

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    try {
      fireEvent.click(
        screen.getByRole("button", { name: leafSelectButtonName })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(confirm).toHaveBeenCalledWith(
        `Delete ${leafFullLabel}?\n\n` +
          "This will also delete all descendant nodes. This action cannot be undone."
      )
      expect(storage.saveSnapshot).not.toHaveBeenCalled()
      expect(
        screen.getByRole("button", { name: leafSelectButtonName })
      ).toHaveAttribute("aria-pressed", "true")
      expect(
        screen.getByRole("complementary", { name: "Node details" })
      ).toBeVisible()
      expectSidebarBreadcrumbPath(leafPath)
      expect(
        screen.queryByText(`Deleted node ${leafShortLabel}.`)
      ).not.toBeInTheDocument()
    } finally {
      confirm.mockRestore()
    }
  })

  it("keeps the root node protected from deletion", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    try {
      fireEvent.click(
        screen.getByRole("button", {
          name: rootSelectButtonName,
        })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(screen.getByRole("button", { name: "Delete node" })).toBeDisabled()
      expect(confirm).not.toHaveBeenCalled()
      expect(storage.saveSnapshot).not.toHaveBeenCalled()
    } finally {
      confirm.mockRestore()
    }
  })

  it("preserves taxonomy state when node deletion persistence fails", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB failed.")
    )

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    try {
      fireEvent.click(
        screen.getByRole("button", { name: leafSelectButtonName })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(
        await screen.findByText("Node deletion could not be saved.")
      ).toBeVisible()
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
      expect(
        screen.getByRole("button", { name: leafSelectButtonName })
      ).toHaveAttribute("aria-pressed", "true")
      expect(
        screen.getByRole("complementary", { name: "Node details" })
      ).toBeVisible()
      expectSidebarBreadcrumbPath(leafPath)
      expect(
        screen.queryByText(`Deleted node ${leafShortLabel}.`)
      ).not.toBeInTheDocument()
    } finally {
      confirm.mockRestore()
    }
  })

  it("opens taxonomy search, focuses the input, and expands result match details without selecting", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )

    const searchInput = screen.getByRole("searchbox", {
      name: "Search taxonomy",
    })

    expect(
      screen.getByRole("search", { name: "Taxonomy search" })
    ).toBeVisible()
    expect(searchInput).toHaveFocus()
    expect(searchInput).toHaveAttribute("placeholder", "Search nodes")
    expectTaxonomySearchFrameState({
      detailsState: "closed",
      searchState: "open",
      width: "var(--taxonomy-search-width)",
    })
    expect(
      screen.queryByRole("list", { name: "Taxonomy search results" })
    ).not.toBeInTheDocument()

    fireEvent.change(searchInput, { target: { value: leafFullLabel } })

    const result = screen
      .getByRole("button", { name: leafSearchResultName })
      .closest("li") as HTMLElement

    expect(result).toBeVisible()
    expect(within(result).getByText(leafShortLabel)).toBeVisible()
    expect(within(result).getByText(leafSearchParentPath)).toBeVisible()
    expect(screen.queryByText("Full Label")).not.toBeInTheDocument()

    fireEvent.click(
      within(result).getByRole("button", {
        name: `Show match details for ${leafShortLabel}`,
      })
    )

    expect(within(result).getByText("Full Label")).toBeVisible()
    expect(within(result).getAllByText(leafFullLabel).length).toBeGreaterThan(0)
    expect(
      screen.getByRole("search", { name: "Taxonomy search" })
    ).toBeVisible()
    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "false")
  })

  it("collapses expanded taxonomy search when the user clicks or focuses outside it", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )

    const searchInput = screen.getByRole("searchbox", {
      name: "Search taxonomy",
    })

    fireEvent.pointerDown(searchInput)

    expect(
      screen.getByRole("search", { name: "Taxonomy search" })
    ).toBeVisible()

    fireEvent.pointerDown(
      screen.getByRole("region", { name: "Taxonomy canvas" })
    )

    expect(screen.queryByRole("search")).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.pointerDown(screen.getByRole("button", { name: "Zoom in" }))

    expect(screen.queryByRole("search")).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.focusIn(screen.getByRole("button", { name: "Zoom out" }))

    expect(screen.queryByRole("search")).not.toBeInTheDocument()
  })

  it("searches source citations and notes as typed match details", async () => {
    const storageSnapshot = prepareTaxonomySnapshotForSave({
      ...workflowSnapshot,
      nodes: workflowSnapshot.nodes.map((node) =>
        node.id === leafNodeId
          ? {
              ...node,
              anchorSource: {
                cite: "Scenario Source, 2026",
                url: "https://example.invalid/scenario-leaf-anchor",
              },
              notes: "Reviewed through scenario-note terminology.",
              supportingSources: [
                {
                  cite: "Scenario Supporting Source",
                  url: "https://example.invalid/scenario-leaf-support",
                },
              ],
            }
          : node
      ),
    })

    render(
      <TaxonomyPage
        storage={createResolvedTaxonomyStorage({
          snapshot: storageSnapshot,
          status: "loaded-current",
        })}
      />
    )
    await expandLoadedTaxonomy()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "Scenario Source" },
      }
    )

    const sourceResult = screen
      .getByRole("button", { name: leafSearchResultName })
      .closest("li") as HTMLElement

    fireEvent.click(
      within(sourceResult).getByRole("button", {
        name: `Show match details for ${leafShortLabel}`,
      })
    )

    expect(within(sourceResult).getByText("Anchor Source")).toBeVisible()
    expect(
      within(sourceResult).getByText("Scenario Source, 2026")
    ).toBeVisible()

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "scenario-note" },
      }
    )

    const notesResult = screen
      .getByRole("button", { name: leafSearchResultName })
      .closest("li") as HTMLElement

    fireEvent.click(
      within(notesResult).getByRole("button", {
        name: `Show match details for ${leafShortLabel}`,
      })
    )

    expect(within(notesResult).getByText("Notes")).toBeVisible()
    expect(
      within(notesResult).getByText(
        "Reviewed through scenario-note terminology."
      )
    ).toBeVisible()
  })

  it("preserves taxonomy state when search has no matches", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))
    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "no matching taxonomy node" },
      }
    )

    expect(screen.getByRole("status")).toHaveTextContent(
      "No matching node was found."
    )
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
  })

  it("selects a search result hidden by a collapsed branch, opens details on the right, and shifts search left", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: `Collapse ${leafParentLabel}` })
    )
    expect(screen.queryByText(leafShortLabel)).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: leafFullLabel },
      }
    )
    fireEvent.click(screen.getByRole("button", { name: leafSearchResultName }))

    const sidebar = screen.getByRole("complementary", {
      name: "Node details",
    })

    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      within(screen.getByTestId(`react-flow-node-${leafNodeId}`)).getByText(
        leafShortLabel
      )
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "true")
    expect(sidebar).toBeVisible()
    expect(sidebar.parentElement).toHaveClass("right-0")
    expect(sidebar.parentElement).toHaveClass("h-svh", "max-h-svh", "min-h-0")
    expect(sidebar.parentElement).not.toHaveClass("left-0")
    expect(sidebar).toHaveClass("border-l")
    expect(sidebar).not.toHaveClass("border-r")
    expectTaxonomySearchFrameState({
      detailsState: "open",
      searchState: "collapsed",
      width: "var(--taxonomy-search-collapsed-width)",
    })
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: leafNodeId }],
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    })
  })

  it("updates floating search layout when details are open and search expands", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))

    expectTaxonomySearchFrameState({
      detailsState: "open",
      searchState: "collapsed",
      width: "var(--taxonomy-search-collapsed-width)",
    })

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )

    expect(
      screen.getByRole("searchbox", { name: "Search taxonomy" })
    ).toHaveAttribute("placeholder", "Search nodes")
    expectTaxonomySearchFrameState({
      detailsState: "open",
      searchState: "open",
      width: "var(--taxonomy-search-width)",
    })
  })

  it("keeps only one selected node and lets the user close the details sidebar", async () => {
    await renderLoadedTaxonomyPage()

    const leafButton = screen.getByRole("button", {
      name: leafSelectButtonName,
    })
    const primarySectionButton = screen.getByRole("button", {
      name: `Select ${workflowFixture.primarySectionNode.fullLabel}`,
    })

    fireEvent.click(leafButton)
    fireEvent.click(primarySectionButton)

    expect(leafButton).toHaveAttribute("aria-pressed", "false")
    expect(primarySectionButton).toHaveAttribute("aria-pressed", "true")
    expectSidebarBreadcrumbPath(`${rootShortLabel} / ${primarySectionLabel}`)
    expect(
      within(
        screen.getByRole("complementary", { name: "Node details" })
      ).getAllByText(workflowFixture.primarySectionNode.fullLabel).length
    ).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole("button", { name: "Close node details" }))

    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(primarySectionButton).toHaveAttribute("aria-pressed", "false")
  })

  it("does not select a node when the user toggles branch expansion", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: `Collapse ${branchShortLabel}` })
    )

    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: branchSelectButtonName })
    ).toHaveAttribute("aria-pressed", "false")
  })

  it("clears the selected hidden descendant when an ancestor branch collapses", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))
    fireEvent.click(
      screen.getByRole("button", { name: `Collapse ${leafParentLabel}` })
    )

    expect(screen.queryByText(leafShortLabel)).not.toBeInTheDocument()
    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", {
        name: `Select ${workflowFixture.detailsParentNode.fullLabel}`,
      })
    ).toHaveAttribute("data-visual-state", "default")
  })

  it("collapses and expands the root branch while keeping the root visible", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: `Collapse ${rootShortLabel}` })
    )

    expect(screen.getByText(rootShortLabel)).toBeVisible()
    expect(screen.queryByText(primarySectionLabel)).not.toBeInTheDocument()

    const expandRootButton = screen.getByRole("button", {
      name: `Expand ${rootShortLabel}`,
    })

    expect(expandRootButton).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(expandRootButton)

    expect(screen.getByText(rootShortLabel)).toBeVisible()
    expect(screen.getByText(primarySectionLabel)).toBeVisible()
    expect(
      screen.getByText(workflowFixture.moveTargetParentNode.shortLabel)
    ).toBeVisible()
    expect(screen.getByText(leafShortLabel)).toBeVisible()
  })

  it("collapses only the selected branch descendants", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: `Collapse ${branchShortLabel}` })
    )

    expect(screen.getByText(rootShortLabel)).toBeVisible()
    expect(screen.getByText(branchShortLabel)).toBeVisible()
    expect(screen.getByText(primarySectionLabel)).toBeVisible()
    for (const branchChildNode of workflowFixture.collapsibleBranchChildren) {
      expect(
        screen.queryByText(branchChildNode.shortLabel)
      ).not.toBeInTheDocument()
    }
    expect(screen.getByText(otherSectionLabel)).toBeVisible()
    expect(screen.getByText(leafParentLabel)).toBeVisible()
    expect(
      screen.getByText(workflowFixture.moveTargetParentNode.shortLabel)
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: `Expand ${branchShortLabel}` })
    ).toHaveAttribute("aria-expanded", "false")
  })

  it("TAX-FEAT-02-QS-REL-01 restores collapsed descendants without saving taxonomy data", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    fireEvent.click(
      screen.getByRole("button", { name: `Collapse ${branchShortLabel}` })
    )

    expect(screen.getByText(rootShortLabel)).toBeVisible()
    expect(screen.getByText(branchShortLabel)).toBeVisible()
    for (const branchChildNode of workflowFixture.collapsibleBranchChildren) {
      expect(
        screen.queryByText(branchChildNode.shortLabel)
      ).not.toBeInTheDocument()
    }

    fireEvent.click(
      screen.getByRole("button", { name: `Expand ${branchShortLabel}` })
    )

    for (const branchChildNode of workflowFixture.collapsibleBranchChildren) {
      expect(screen.getByText(branchChildNode.shortLabel)).toBeVisible()
    }
    expect(screen.getByText(primarySectionLabel)).toBeVisible()
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    assertValidTaxonomyTree(workflowSnapshot.nodes)
  })

  it("exposes the taxonomy workspace toolbar without owning shell navigation", async () => {
    await renderLoadedTaxonomyPage()

    const toolbar = getTaxonomyCanvasToolbar()
    const toolbarFrame = toolbar.parentElement
    const reactFlowCanvas = screen.getByTestId("react-flow")
    const reactFlowProvider = screen.getByTestId("react-flow-provider")
    const {
      exportJsonButton,
      fitViewButton,
      importJsonButton,
      zoomInButton,
      zoomOutButton,
    } = getTaxonomyCanvasToolbarButtons(toolbar)

    expect(zoomInButton).toBeVisible()
    expect(zoomOutButton).toBeVisible()
    expect(fitViewButton).toBeVisible()
    expect(exportJsonButton).toBeVisible()
    expect(importJsonButton).toBeVisible()
    expect(zoomInButton.querySelector("svg")).toHaveClass("lucide-plus")
    expect(zoomOutButton.querySelector("svg")).toHaveClass("lucide-minus")
    expect(fitViewButton.querySelector("svg")).toHaveClass("lucide-maximize-2")
    expect(exportJsonButton.querySelector("svg")).toHaveClass("lucide-download")
    expect(importJsonButton.querySelector("svg")).toHaveClass("lucide-upload")
    expect(toolbar).toHaveClass("w-taxonomy-toolbar-width")
    expect(toolbarFrame).toHaveClass("bottom-floating-control-offset")
    expect(toolbarFrame).toHaveClass(
      "left-[var(--taxonomy-floating-inline-offset)]"
    )
    expect(toolbarFrame).not.toHaveClass("bottom-20")
    expect(reactFlowCanvas).not.toContainElement(toolbar)
    expect(reactFlowProvider).toContainElement(toolbar)
    expect(screen.getByLabelText("Import taxonomy JSON file")).toHaveAttribute(
      "accept",
      "application/json,.json"
    )

    expect(queryPrimaryNavigation()).not.toBeInTheDocument()
  })

  it("connects canvas toolbar buttons to React Flow viewport actions", async () => {
    await renderLoadedTaxonomyPage()

    const toolbar = getTaxonomyCanvasToolbar()
    const { fitViewButton, zoomInButton, zoomOutButton } =
      getTaxonomyCanvasToolbarButtons(toolbar)

    reactFlowActions.getZoom.mockReturnValueOnce(1).mockReturnValueOnce(1.2)

    fireEvent.click(zoomInButton)
    fireEvent.click(zoomOutButton)
    fireEvent.click(fitViewButton)

    expect(reactFlowActions.zoomTo).toHaveBeenNthCalledWith(1, 1.2, {
      duration: 180,
    })
    expect(reactFlowActions.zoomTo).toHaveBeenNthCalledWith(2, 1, {
      duration: 180,
    })
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      padding: TAXONOMY_CANVAS_FIT_VIEW_PADDING,
    })
  })

  it("TAX-FEAT-05-QS-REL-01 exports and reimports active taxonomy JSON with a valid visible hierarchy", async () => {
    const storage = createResolvedTaxonomyStorage()
    const download = mockTaxonomyJsonDownload()

    try {
      render(<TaxonomyPage storage={storage} />)
      await expandLoadedTaxonomy()

      fireEvent.click(
        screen.getByRole("button", { name: "Export taxonomy JSON" })
      )

      expect(download.anchorClick).toHaveBeenCalledTimes(1)
      expect(download.createObjectURL).toHaveBeenCalledTimes(1)
      expect(download.revokeObjectURL).toHaveBeenCalledWith(
        "blob:taxonomy-json"
      )
      expect(download.createdAnchors.at(-1)).toMatchObject({
        download: expect.stringMatching(/^iam-atlas-taxonomy-.+\.json$/),
        href: "blob:taxonomy-json",
      })
      expect(storage.saveSnapshot).not.toHaveBeenCalled()

      const exportedBlob = download.exportedBlobs[0]

      if (!exportedBlob) {
        throw new Error("Expected taxonomy JSON export to create a blob.")
      }

      const exportedJsonText = await exportedBlob.text()
      const exportedJson = JSON.parse(exportedJsonText)
      const exportedNodes = exportedJson.taxonomy.nodes as TaxonomyNode[]

      expect(exportedJson).toMatchObject({
        format: "iam-atlas-canonical-taxonomy",
        formatVersion: 1,
        taxonomy: {
          rootNodeId: workflowFixture.rootNode.id,
          schemaVersion: 1,
        },
      })
      expect(JSON.stringify(exportedJson)).not.toContain("nodesFingerprint")
      assertValidTaxonomyTree(exportedNodes)
      expect(await screen.findByText("Exported taxonomy JSON.")).toBeVisible()

      reactFlowActions.fitView.mockClear()
      await chooseTaxonomyJsonFile(exportedJsonText)

      expect(await screen.findByText("Imported taxonomy JSON.")).toBeVisible()
      await expectWholeTaxonomyFitViewCall()
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

      const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]

      if (!savedSnapshot) {
        throw new Error("Expected taxonomy JSON import to save a snapshot.")
      }

      expect(savedSnapshot.nodes).toEqual(exportedNodes)
      assertValidTaxonomyTree(savedSnapshot.nodes)
      expectFirstTaxonomyView()
    } finally {
      download.restore()
    }
  })

  it("shows failure feedback when the active taxonomy cannot be exported", async () => {
    const storage = createResolvedTaxonomyStorage({
      snapshot: prepareTaxonomySnapshotForSave({
        ...workflowSnapshot,
        nodes: workflowSnapshot.nodes.filter((node) => node.parentId !== null),
      }),
      status: "loaded-current",
    })
    const download = mockTaxonomyJsonDownload()

    try {
      render(<TaxonomyPage storage={storage} />)
      await screen.findByRole("toolbar", {
        name: "Taxonomy workspace controls",
      })

      fireEvent.click(
        screen.getByRole("button", { name: "Export taxonomy JSON" })
      )

      expect(
        await screen.findByText("Taxonomy JSON export could not be completed.")
      ).toBeVisible()
      expect(download.anchorClick).not.toHaveBeenCalled()
      expect(download.createObjectURL).not.toHaveBeenCalled()
      expect(download.exportedBlobs).toHaveLength(0)
      expect(storage.saveSnapshot).not.toHaveBeenCalled()
    } finally {
      download.restore()
    }
  })

  it("imports valid taxonomy JSON and refreshes the workspace state", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    reactFlowActions.fitView.mockClear()
    await chooseTaxonomyJsonFile(createImportedTaxonomyJson())

    expect(await screen.findByText("Imported Scenario Root")).toBeVisible()
    await expectWholeTaxonomyFitViewCall()
    expect(screen.queryByText(rootShortLabel)).not.toBeInTheDocument()
    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
    expect(vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]).toMatchObject({
      baseCanonicalFingerprint: workflowSnapshot.baseCanonicalFingerprint,
      baseCanonicalRevision: workflowSnapshot.baseCanonicalRevision,
      nodes: expect.arrayContaining([
        expect.objectContaining({
          fullLabel: "Imported Scenario Root Taxonomy",
          id: workflowFixture.rootNode.id,
          shortLabel: "Imported Scenario Root",
        }),
      ]),
      updatedAt: "2026-05-25T00:00:00.000Z",
    })
    expect(
      screen.getByRole("button", {
        name: "Select Imported Scenario Root Taxonomy",
      })
    ).toBeVisible()
    expect(await screen.findByText("Imported taxonomy JSON.")).toBeVisible()
  })

  it("TAX-FEAT-05-QS-REL-02 preserves the active taxonomy after a failed import", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    reactFlowActions.fitView.mockClear()
    await chooseTaxonomyJsonFile(JSON.stringify(workflowSnapshot))

    expect(
      await screen.findByText(
        "Taxonomy JSON import could not be completed. Choose a supported IAM Atlas taxonomy JSON file."
      )
    ).toBeVisible()
    expect(screen.getByText(rootShortLabel)).toBeVisible()
    expect(screen.queryByText("Imported Scenario Root")).not.toBeInTheDocument()
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(reactFlowActions.fitView).not.toHaveBeenCalled()
  })

  it("preserves the active taxonomy when imported JSON cannot be saved", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB write failed.")
    )

    render(<TaxonomyPage storage={storage} />)
    await expandLoadedTaxonomy()

    reactFlowActions.fitView.mockClear()
    await chooseTaxonomyJsonFile(createImportedTaxonomyJson())

    expect(
      await screen.findByText("Taxonomy JSON import could not be saved.")
    ).toBeVisible()
    expect(screen.getByText(rootShortLabel)).toBeVisible()
    expect(screen.queryByText("Imported Scenario Root")).not.toBeInTheDocument()
    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
    expect(reactFlowActions.fitView).not.toHaveBeenCalled()
  })
})
