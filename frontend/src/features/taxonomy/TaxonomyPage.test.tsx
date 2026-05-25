import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { TaxonomyPage } from "./TaxonomyPage"

import { canonicalTaxonomyBundle } from "@/features/taxonomy/data/canonical-taxonomy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import { createIndexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import { resetOutdatedCanonicalSnapshotAlertForTests } from "@/features/taxonomy/storage/outdated-canonical-snapshot-alert"
import {
  createTaxonomySnapshotFromCanonicalBundle,
  prepareTaxonomySnapshotForSave,
} from "@/features/taxonomy/storage/taxonomy-snapshot"
import type {
  TaxonomyLoadSnapshotResult,
  TaxonomyStorage,
} from "@/features/taxonomy/storage/taxonomy-storage"
import { assertValidTaxonomyTree } from "@/features/taxonomy/test-data/taxonomy-scenario-fixtures"
import { queryPrimaryNavigation } from "@/test/app-navigation"
import { reactFlowActions } from "@/test/react-flow"
import {
  getTaxonomyCanvasToolbar,
  getTaxonomyCanvasToolbarButtons,
} from "@/test/taxonomy-canvas-toolbar"

vi.mock("@xyflow/react", async () => {
  const { createReactFlowTestModule } = await import("@/test/react-flow")

  return createReactFlowTestModule()
})

describe("TaxonomyPage", () => {
  const canonicalSnapshot = createTaxonomySnapshotFromCanonicalBundle(
    canonicalTaxonomyBundle
  )

  function createResolvedTaxonomyStorage(
    result: TaxonomyLoadSnapshotResult = {
      snapshot: canonicalSnapshot,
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
      canonicalTaxonomyBundle,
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
      ...canonicalSnapshot.nodes,
      {
        anchorSource: {
          cite: "IAM Atlas project documentation",
          url: "https://example.invalid/iam-atlas",
        },
        description: "A deeper access review branch for breadcrumb navigation.",
        fullLabel: "Access Review",
        id: "n-access-review",
        parentId: "n-identity-maintenance",
        shortLabel: "Access Review",
        supportingSources: [],
      },
      {
        anchorSource: {
          cite: "IAM Atlas project documentation",
          url: "https://example.invalid/iam-atlas",
        },
        description: "A deep evidence node for breadcrumb navigation.",
        fullLabel: "Evidence",
        id: "n-access-review-evidence",
        parentId: "n-access-review",
        shortLabel: "Evidence",
        supportingSources: [],
      },
    ]

    return createResolvedTaxonomyStorage({
      snapshot: prepareTaxonomySnapshotForSave({
        ...canonicalSnapshot,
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

  async function renderLoadedTaxonomyPage() {
    const view = render(<TaxonomyPage />)

    await screen.findByText("IAM")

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

  function openCreateNodeSidebarUnderAuthentication() {
    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )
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
    anchorSourceUrl = "https://example.invalid/mfa",
    description = "Uses more than one authentication factor.",
    fullLabel = "Multi-Factor Authentication",
    shortLabel = "MFA",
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

  beforeEach(() => {
    resetOutdatedCanonicalSnapshotAlertForTests()
    reactFlowActions.fitView.mockClear()
    reactFlowActions.getZoom.mockReset()
    reactFlowActions.getZoom.mockReturnValue(1)
    reactFlowActions.zoomTo.mockClear()
  })

  it("renders the expanded default taxonomy demo canvas", async () => {
    await renderLoadedTaxonomyPage()

    const collapseIamButton = screen.getByRole("button", {
      name: "Collapse IAM",
    })

    expect(
      screen.getByRole("region", { name: "Taxonomy workspace" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Taxonomy canvas" })
    ).toBeInTheDocument()
    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText("Access Management")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.getByText("Access Control")).toBeVisible()
    expect(screen.getByText("AuthN")).toBeVisible()
    expect(screen.getByText("AuthZ")).toBeVisible()
    expect(screen.getByText("Identity Deprovisioning")).toBeVisible()
    expect(screen.getByText("Identity Maintenance")).toBeVisible()
    expect(screen.getByText("Identity Provisioning")).toBeVisible()
    expect(collapseIamButton).toBeVisible()
    expect(collapseIamButton).toHaveAttribute("aria-expanded", "true")
    expect(collapseIamButton).toHaveAttribute("data-slot", "button")
    expect(collapseIamButton).toHaveAttribute("data-variant", "secondary")
    expect(collapseIamButton).toHaveAttribute("data-size", "icon-xs")
    expect(collapseIamButton).toHaveClass("!pointer-events-auto")
    expect(screen.getAllByTestId("react-flow-handle-target-top")).toHaveLength(
      9
    )
    expect(
      screen.getAllByTestId("react-flow-handle-source-bottom")
    ).toHaveLength(9)
    expect(
      screen.getByRole("button", { name: "Collapse Access Management" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Identity Management" })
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
    const selectIamButton = screen.getByRole("button", {
      name: "Select Identity and Access Management",
    })

    expect(selectIamButton).toHaveAttribute("aria-pressed", "false")
    expect(selectIamButton).toHaveClass("nodrag")
    expect(selectIamButton).toHaveClass("nopan")
    expect(selectIamButton).toHaveClass("nowheel")
    expect(selectIamButton).toHaveClass("!pointer-events-auto")
  })

  it("renders the canvas from storage-loaded nodes", async () => {
    const storageSnapshot = prepareTaxonomySnapshotForSave({
      ...canonicalSnapshot,
      nodes: canonicalSnapshot.nodes.map((node) =>
        node.id === "n-iam"
          ? {
              ...node,
              fullLabel: "Stored Identity and Access Management",
              shortLabel: "Stored IAM",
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

    expect(await screen.findByText("Stored IAM")).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Select Stored Identity and Access Management",
      })
    ).toBeVisible()
    expect(screen.queryByText("IAM")).not.toBeInTheDocument()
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
        snapshot: canonicalSnapshot,
        status: "loaded-current",
      })
      await loadSnapshot
    })

    expect(await screen.findByText("IAM")).toBeVisible()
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
    expect(screen.queryByText("IAM")).not.toBeInTheDocument()
  })

  it("alerts once per app session for an outdated customized snapshot", async () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {})
    const storage = createResolvedTaxonomyStorage({
      snapshot: canonicalSnapshot,
      status: "outdated-customized",
    })
    const firstRender = render(<TaxonomyPage storage={storage} />)

    await screen.findByText("IAM")
    firstRender.unmount()
    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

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
          snapshot: canonicalSnapshot,
          status: "loaded-current",
        })}
      />
    )

    await screen.findByText("IAM")
    currentRender.unmount()
    render(
      <TaxonomyPage
        storage={createResolvedTaxonomyStorage({
          snapshot: canonicalSnapshot,
          status: "upgraded-clean",
        })}
      />
    )
    await screen.findByText("IAM")

    expect(alert).not.toHaveBeenCalled()
  })

  it("selects a visible node, highlights its branch, and opens read-only details", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )

    const sidebar = screen.getByRole("complementary", {
      name: "Node details",
    })

    expect(sidebar).toBeVisible()
    expect(sidebar).toHaveClass(
      "pb-[calc(var(--floating-control-offset)+var(--taxonomy-control-size)+24px)]"
    )
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
    ).toHaveAttribute("data-visual-state", "selected")
    expect(
      screen.getByRole("button", { name: "Select Access Management" })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", {
        name: "Select Identity and Access Management",
      })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", { name: "Select Authorization" })
    ).toHaveAttribute("data-visual-state", "dimmed")
    expectSidebarBreadcrumbPath("IAM / Access Management / AuthN")
    expect(screen.getByText("Full Label")).toBeVisible()
    expect(screen.getByText("Authentication")).toBeVisible()
    expect(screen.getByText("Description")).toBeVisible()
    expect(
      screen.getByText(
        "Authentication covers the verification of an entity's claimed identity."
      )
    ).toBeVisible()
    expect(screen.getByText("Anchor Source")).toBeVisible()
    expect(screen.getByText("IAM Atlas project documentation")).toBeVisible()
    expect(screen.getByText("Supporting Sources (0)")).toBeVisible()
    expect(screen.getByText("No supporting sources.")).toBeVisible()
    expect(screen.queryByText("Notes")).not.toBeInTheDocument()
    expect(
      screen.getByRole("link", {
        name: "View source: IAM Atlas project documentation",
      })
    ).toHaveAttribute("href", "https://example.invalid/iam-atlas")
    expect(screen.getByRole("button", { name: "Edit node" })).toBeEnabled()
    expect(
      screen.getByRole("button", { name: "Create child node" })
    ).toBeEnabled()
    expect(screen.getByRole("button", { name: "Delete node" })).toBeEnabled()
  })

  it("navigates from details breadcrumbs to a visible parent without saving taxonomy data", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )
    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "identity" },
      }
    )

    reactFlowActions.fitView.mockClear()
    fireEvent.click(
      screen.getByRole("button", { name: "Go to IAM / Access Management" })
    )

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Access Management" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
    ).toHaveAttribute("aria-pressed", "false")
    expectSidebarBreadcrumbPath("IAM / Access Management")
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: "n-access-management" }],
      padding: 0.45,
    })
  })

  it("navigates from collapsed breadcrumb ancestors through the ellipsis menu", async () => {
    const storage = createDeepTaxonomyStorage()

    mockBreadcrumbMeasurements({
      containerWidth: 220,
      fullPathWidth: 560,
    })

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    fireEvent.click(screen.getByRole("button", { name: "Select Evidence" }))

    expectSidebarBreadcrumbPath(
      "IAM / Identity Management / Identity Maintenance / Access Review / Evidence"
    )
    expect(
      screen.getByRole("button", { name: "Show 4 ancestor nodes" })
    ).toBeVisible()
    expect(
      screen.queryByRole("button", { name: "Go to IAM" })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", {
        name: "Go to IAM / Identity Management",
      })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", {
        name: "Go to IAM / Identity Management / Identity Maintenance / Access Review",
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
        name: "Go to IAM / Identity Management / Identity Maintenance / Access Review",
      })
    )

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(
      screen.getByRole("button", { name: "Select Access Review" })
    ).toHaveAttribute("aria-pressed", "true")
    expectSidebarBreadcrumbPath(
      "IAM / Identity Management / Identity Maintenance / Access Review"
    )
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: "n-access-review" }],
      padding: 0.45,
    })
  })

  it("opens edit mode from node details and returns to details when cancelled", async () => {
    await renderLoadedTaxonomyPage()

    const editSidebar = openEditNodeSidebarForNode("Select Authentication")

    expect(editSidebar).toBeVisible()
    expect(
      screen.getByRole("heading", { level: 2, name: "Edit Node" })
    ).toBeVisible()
    expect(
      within(editSidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("combobox", { name: /Parent Node/ })
    ).toHaveTextContent("Access Management")
    expect(
      screen.getByRole("combobox", { name: /Parent Node/ })
    ).not.toHaveTextContent("IAM /")
    expect(screen.getByLabelText("Short Label")).toHaveValue("AuthN")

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
    expectSidebarBreadcrumbPath("IAM / Access Management / AuthN")
    expect(screen.queryByText("Changed draft")).not.toBeInTheDocument()
  })

  it("shows a dash for the root node parent when editing IAM", async () => {
    await renderLoadedTaxonomyPage()

    const editSidebar = openEditNodeSidebarForNode(
      "Select Identity and Access Management"
    )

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
    await screen.findByText("IAM")

    openEditNodeSidebarForNode("Select Authentication")
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "AuthN Method" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Authentication Method" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Updated authentication description." },
    })

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(screen.getByText("Updated node AuthN Method.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(4_000)
      })
      expect(
        screen.queryByText("Updated node AuthN Method.")
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const savedNode = savedSnapshot?.nodes.find(
      (node) => node.id === "n-authentication"
    )

    expect(savedNode).toMatchObject({
      description: "Updated authentication description.",
      fullLabel: "Authentication Method",
      parentId: "n-access-management",
      shortLabel: "AuthN Method",
    })
    expect(
      within(screen.getByTestId("react-flow-node-n-authentication")).getByText(
        "AuthN Method"
      )
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Authentication Method" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expectSidebarBreadcrumbPath("IAM / Access Management / AuthN Method")
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: "n-authentication" }],
      padding: 0.45,
    })
  })

  it("TAX-FEAT-03-QS-REL-01 persists and restores a modified node with a valid hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-modify-scenario"
    )
    const firstView = render(<TaxonomyPage storage={storage} />)

    await screen.findByText("IAM")

    openEditNodeSidebarForNode("Select Access Management")
    await chooseParentNodeOption("IAM / Identity Management")
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Access Operations" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Access Operations Management" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Updated access operations metadata." },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source Citation"), {
      target: { value: "Scenario source, 2026" },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: "https://example.invalid/access-operations" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(
      await screen.findByText("Updated node Access Operations.")
    ).toBeVisible()

    firstView.unmount()
    render(<TaxonomyPage storage={storage} />)

    expect(await screen.findByText("Access Operations")).toBeVisible()

    const restoredResult = await storage.loadSnapshot()
    const restoredNodes = restoredResult.snapshot.nodes
    const movedNodes = restoredNodes.filter(
      (node) => node.id === "n-access-management"
    )
    const movedNode = findSnapshotNode(restoredNodes, "n-access-management")
    const childNode = findSnapshotNode(restoredNodes, "n-authentication")

    expect(movedNodes).toHaveLength(1)
    expect(movedNode).toMatchObject({
      anchorSource: {
        cite: "Scenario source, 2026",
        url: "https://example.invalid/access-operations",
      },
      description: "Updated access operations metadata.",
      fullLabel: "Access Operations Management",
      parentId: "n-identity-management",
      shortLabel: "Access Operations",
    })
    expect(childNode.parentId).toBe("n-access-management")
    assertValidTaxonomyTree(restoredNodes)
  })

  it("moves a node while keeping its children attached to the moved node", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    openEditNodeSidebarForNode("Select Access Management")
    await chooseParentNodeOption("IAM / Identity Management")
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    await act(async () => {
      await Promise.resolve()
    })

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const movedNode = savedSnapshot?.nodes.find(
      (node) => node.id === "n-access-management"
    )
    const childNode = savedSnapshot?.nodes.find(
      (node) => node.id === "n-authentication"
    )

    expect(movedNode?.parentId).toBe("n-identity-management")
    expect(childNode?.parentId).toBe("n-access-management")
    expectSidebarBreadcrumbPath("IAM / Identity Management / Access Management")
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
    ).toBeVisible()

    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )

    expectSidebarBreadcrumbPath(
      "IAM / Identity Management / Access Management / AuthN"
    )
  })

  it("prevents invalid edit-node submissions from saving", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    openEditNodeSidebarForNode("Select Authentication")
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

  it("preserves taxonomy state and the edit draft when edit-node persistence fails", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB failed.")
    )

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    openEditNodeSidebarForNode("Select Authentication")
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "AuthN Draft" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(
      await screen.findByText("Node modification could not be saved.")
    ).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveValue("AuthN Draft")
    expect(
      screen.queryByText("Updated node AuthN Draft.")
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("opens create mode from node details and returns to parent details when cancelled", async () => {
    await renderLoadedTaxonomyPage()

    const createSidebar = openCreateNodeSidebarUnderAuthentication()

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
    expect(screen.getByLabelText("Parent Node")).toHaveValue("AuthN")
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
    expectSidebarBreadcrumbPath("IAM / Access Management / AuthN")
  })

  it("prevents invalid create-node submissions from saving", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    openCreateNodeSidebarUnderAuthentication()
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.getByText("Short label is required.")).toBeVisible()
    expect(screen.getByText("Full label is required.")).toBeVisible()
    expect(screen.getByText("Description is required.")).toBeVisible()
  })

  it("creates a child node in IndexedDB storage, selects it, and opens its details", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage generateNodeId={() => "mfa"} storage={storage} />)
    await screen.findByText("IAM")

    openCreateNodeSidebarUnderAuthentication()
    fillValidCreateNodeForm()

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Create node" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(screen.getByText("Created node MFA.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(3_999)
      })
      expect(screen.getByText("Created node MFA.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(screen.queryByText("Created node MFA.")).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const savedNode = savedSnapshot?.nodes.find((node) => node.id === "n-mfa")

    expect(savedNode).toMatchObject({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/mfa",
      },
      description: "Uses more than one authentication factor.",
      fullLabel: "Multi-Factor Authentication",
      parentId: "n-authentication",
      shortLabel: "MFA",
      supportingSources: [],
    })
    expect(
      within(screen.getByTestId("react-flow-node-n-mfa")).getByText("MFA")
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Select Multi-Factor Authentication",
      })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expectSidebarBreadcrumbPath("IAM / Access Management / AuthN / MFA")
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: "n-mfa" }],
      padding: 0.45,
    })
  })

  it("TAX-FEAT-01-QS-REL-01 persists and restores a created node with a valid hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-create-scenario"
    )
    const firstView = render(
      <TaxonomyPage generateNodeId={() => "mfa"} storage={storage} />
    )

    await screen.findByText("IAM")

    openCreateNodeSidebarUnderAuthentication()
    fillValidCreateNodeForm({
      anchorSourceCitation: "Scenario source, 2026",
      anchorSourceUrl: "https://example.invalid/scenario-mfa",
      description: "Scenario MFA node persisted through IndexedDB.",
      fullLabel: "Scenario Multi-Factor Authentication",
      shortLabel: "Scenario MFA",
    })
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(await screen.findByText("Created node Scenario MFA.")).toBeVisible()

    firstView.unmount()
    render(<TaxonomyPage storage={storage} />)

    expect(await screen.findByText("Scenario MFA")).toBeVisible()

    const restoredResult = await storage.loadSnapshot()
    const restoredNodes = restoredResult.snapshot.nodes
    const createdNodes = restoredNodes.filter((node) => node.id === "n-mfa")
    const createdNode = findSnapshotNode(restoredNodes, "n-mfa")

    expect(createdNodes).toHaveLength(1)
    expect(createdNode).toMatchObject({
      anchorSource: {
        cite: "Scenario source, 2026",
        url: "https://example.invalid/scenario-mfa",
      },
      description: "Scenario MFA node persisted through IndexedDB.",
      fullLabel: "Scenario Multi-Factor Authentication",
      parentId: "n-authentication",
      shortLabel: "Scenario MFA",
      supportingSources: [],
    })
    assertValidTaxonomyTree(restoredNodes)
  })

  it("preserves taxonomy state and the create draft when create-node persistence fails", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB failed.")
    )

    render(<TaxonomyPage generateNodeId={() => "mfa"} storage={storage} />)
    await screen.findByText("IAM")

    openCreateNodeSidebarUnderAuthentication()
    fillValidCreateNodeForm()
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(
      await screen.findByText("Node creation could not be saved.")
    ).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveValue("MFA")
    expect(
      screen.queryByRole("button", {
        name: "Select Multi-Factor Authentication",
      })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("deletes a confirmed non-root subtree in IndexedDB storage and focuses its parent", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    fireEvent.click(
      screen.getByRole("button", { name: "Select Access Management" })
    )
    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "authentication" },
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
        "Delete Access Management?\n\n" +
          "This will also delete all descendant nodes. This action cannot be undone."
      )
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

      const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
      const savedNodeIds = savedSnapshot?.nodes.map((node) => node.id)

      expect(savedNodeIds).not.toContain("n-access-management")
      expect(savedNodeIds).not.toContain("n-access-control")
      expect(savedNodeIds).not.toContain("n-authentication")
      expect(savedNodeIds).not.toContain("n-authorization")
      expect(savedNodeIds).toContain("n-iam")
      expect(savedNodeIds).toContain("n-identity-management")
      expect(
        screen.queryByRole("button", { name: "Select Access Management" })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole("button", { name: "Select Authentication" })
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole("button", {
          name: "Select Identity and Access Management",
        })
      ).toHaveAttribute("aria-pressed", "true")
      expectSidebarBreadcrumbPath("IAM")
      expect(
        screen.queryByRole("search", { name: "Taxonomy search" })
      ).not.toBeInTheDocument()
      expect(screen.getByText("Deleted node Access Management.")).toBeVisible()
      expect(reactFlowActions.fitView).toHaveBeenCalledWith({
        duration: 180,
        maxZoom: 1,
        nodes: [{ id: "n-iam" }],
        padding: 0.45,
      })

      act(() => {
        vi.advanceTimersByTime(4_000)
      })
      expect(
        screen.queryByText("Deleted node Access Management.")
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

    await screen.findByText("IAM")

    try {
      fireEvent.click(
        screen.getByRole("button", { name: "Select Access Management" })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(
        await screen.findByText("Deleted node Access Management.")
      ).toBeVisible()

      firstView.unmount()
      render(<TaxonomyPage storage={storage} />)

      expect(await screen.findByText("IAM")).toBeVisible()
      expect(
        screen.queryByRole("button", { name: "Select Access Management" })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole("button", { name: "Select Authentication" })
      ).not.toBeInTheDocument()

      const restoredResult = await storage.loadSnapshot()
      const restoredNodes = restoredResult.snapshot.nodes
      const restoredNodeIds = restoredNodes.map((node) => node.id)

      expect(restoredNodeIds).not.toContain("n-access-management")
      expect(restoredNodeIds).not.toContain("n-access-control")
      expect(restoredNodeIds).not.toContain("n-authentication")
      expect(restoredNodeIds).not.toContain("n-authorization")
      expect(restoredNodeIds).toContain("n-iam")
      expect(restoredNodeIds).toContain("n-identity-management")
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
    await screen.findByText("IAM")

    try {
      fireEvent.click(
        screen.getByRole("button", { name: "Select Authentication" })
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

      expect(screen.getByText("Deleted node AuthN.")).toBeVisible()
      expect(
        screen.getByRole("button", { name: "Select Access Management" })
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
    await screen.findByText("IAM")

    try {
      fireEvent.click(
        screen.getByRole("button", { name: "Select Authentication" })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(confirm).toHaveBeenCalledWith(
        "Delete Authentication?\n\n" +
          "This will also delete all descendant nodes. This action cannot be undone."
      )
      expect(storage.saveSnapshot).not.toHaveBeenCalled()
      expect(
        screen.getByRole("button", { name: "Select Authentication" })
      ).toHaveAttribute("aria-pressed", "true")
      expect(
        screen.getByRole("complementary", { name: "Node details" })
      ).toBeVisible()
      expectSidebarBreadcrumbPath("IAM / Access Management / AuthN")
      expect(screen.queryByText("Deleted node AuthN.")).not.toBeInTheDocument()
    } finally {
      confirm.mockRestore()
    }
  })

  it("keeps the root node protected from deletion", async () => {
    const storage = createResolvedTaxonomyStorage()
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    try {
      fireEvent.click(
        screen.getByRole("button", {
          name: "Select Identity and Access Management",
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
    await screen.findByText("IAM")

    try {
      fireEvent.click(
        screen.getByRole("button", { name: "Select Authentication" })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(
        await screen.findByText("Node deletion could not be saved.")
      ).toBeVisible()
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
      expect(
        screen.getByRole("button", { name: "Select Authentication" })
      ).toHaveAttribute("aria-pressed", "true")
      expect(
        screen.getByRole("complementary", { name: "Node details" })
      ).toBeVisible()
      expectSidebarBreadcrumbPath("IAM / Access Management / AuthN")
      expect(screen.queryByText("Deleted node AuthN.")).not.toBeInTheDocument()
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

    fireEvent.change(searchInput, { target: { value: "Authentication" } })

    const result = screen
      .getByRole("button", { name: "Select AuthN search result" })
      .closest("li") as HTMLElement

    expect(result).toBeVisible()
    expect(within(result).getByText("AuthN")).toBeVisible()
    expect(within(result).getByText("IAM/Access Management")).toBeVisible()
    expect(screen.queryByText("Full Label")).not.toBeInTheDocument()

    fireEvent.click(
      within(result).getByRole("button", {
        name: "Show match details for AuthN",
      })
    )

    expect(within(result).getByText("Full Label")).toBeVisible()
    expect(within(result).getByText("Authentication")).toBeVisible()
    expect(
      screen.getByRole("search", { name: "Taxonomy search" })
    ).toBeVisible()
    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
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
      ...canonicalSnapshot,
      nodes: canonicalSnapshot.nodes.map((node) =>
        node.id === "n-authentication"
          ? {
              ...node,
              anchorSource: {
                cite: "Boe et al., 2022",
                url: "https://doi.org/10.1000/authentication",
              },
              notes: "Reviewed through login proofing terminology.",
              supportingSources: [
                {
                  cite: "NIST SP 800-63",
                  url: "https://doi.org/10.6028/NIST.SP.800-63-3",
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
    await screen.findByText("IAM")

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "Boe et al." },
      }
    )

    const sourceResult = screen
      .getByRole("button", { name: "Select AuthN search result" })
      .closest("li") as HTMLElement

    fireEvent.click(
      within(sourceResult).getByRole("button", {
        name: "Show match details for AuthN",
      })
    )

    expect(within(sourceResult).getByText("Anchor Source")).toBeVisible()
    expect(within(sourceResult).getByText("Boe et al., 2022")).toBeVisible()

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "login proofing" },
      }
    )

    const notesResult = screen
      .getByRole("button", { name: "Select AuthN search result" })
      .closest("li") as HTMLElement

    fireEvent.click(
      within(notesResult).getByRole("button", {
        name: "Show match details for AuthN",
      })
    )

    expect(within(notesResult).getByText("Notes")).toBeVisible()
    expect(
      within(notesResult).getByText(
        "Reviewed through login proofing terminology."
      )
    ).toBeVisible()
  })

  it("preserves taxonomy state when search has no matches", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )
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
      screen.getByRole("button", { name: "Select Authentication" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
  })

  it("selects a search result hidden by a collapsed branch, opens details on the right, and shifts search left", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Access Management" })
    )
    expect(screen.queryByText("AuthN")).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "Authentication" },
      }
    )
    fireEvent.click(
      screen.getByRole("button", { name: "Select AuthN search result" })
    )

    const sidebar = screen.getByRole("complementary", {
      name: "Node details",
    })

    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      within(screen.getByTestId("react-flow-node-n-authentication")).getByText(
        "AuthN"
      )
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Authentication" })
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
      nodes: [{ id: "n-authentication" }],
      padding: 0.45,
    })
  })

  it("updates floating search layout when details are open and search expands", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )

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

    const authenticationButton = screen.getByRole("button", {
      name: "Select Authentication",
    })
    const identityManagementButton = screen.getByRole("button", {
      name: "Select Identity Management",
    })

    fireEvent.click(authenticationButton)
    fireEvent.click(identityManagementButton)

    expect(authenticationButton).toHaveAttribute("aria-pressed", "false")
    expect(identityManagementButton).toHaveAttribute("aria-pressed", "true")
    expectSidebarBreadcrumbPath("IAM / Identity Management")
    expect(
      within(
        screen.getByRole("complementary", { name: "Node details" })
      ).getAllByText("Identity Management")
    ).toHaveLength(2)

    fireEvent.click(screen.getByRole("button", { name: "Close node details" }))

    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(identityManagementButton).toHaveAttribute("aria-pressed", "false")
  })

  it("does not select a node when the user toggles branch expansion", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Access Management" })
    )

    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Access Management" })
    ).toHaveAttribute("aria-pressed", "false")
  })

  it("clears the selected hidden descendant when an ancestor branch collapses", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Select Authentication" })
    )
    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Access Management" })
    )

    expect(screen.queryByText("AuthN")).not.toBeInTheDocument()
    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Access Management" })
    ).toHaveAttribute("data-visual-state", "default")
  })

  it("collapses and expands the root branch while keeping IAM visible", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(screen.getByRole("button", { name: "Collapse IAM" }))

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.queryByText("Access Management")).not.toBeInTheDocument()
    expect(screen.queryByText("Identity Management")).not.toBeInTheDocument()

    const expandIamButton = screen.getByRole("button", {
      name: "Expand IAM",
    })

    expect(expandIamButton).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(expandIamButton)

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText("Access Management")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.getByText("Access Control")).toBeVisible()
    expect(screen.getByText("Identity Provisioning")).toBeVisible()
  })

  it("collapses only the selected branch descendants", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Access Management" })
    )

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText("Access Management")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.queryByText("Access Control")).not.toBeInTheDocument()
    expect(screen.queryByText("AuthN")).not.toBeInTheDocument()
    expect(screen.queryByText("AuthZ")).not.toBeInTheDocument()
    expect(screen.getByText("Identity Deprovisioning")).toBeVisible()
    expect(screen.getByText("Identity Maintenance")).toBeVisible()
    expect(screen.getByText("Identity Provisioning")).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Expand Access Management" })
    ).toHaveAttribute("aria-expanded", "false")
  })

  it("TAX-FEAT-02-QS-REL-01 restores collapsed descendants without saving taxonomy data", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Access Management" })
    )

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText("Access Management")).toBeVisible()
    expect(screen.queryByText("Access Control")).not.toBeInTheDocument()
    expect(screen.queryByText("AuthN")).not.toBeInTheDocument()
    expect(screen.queryByText("AuthZ")).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Expand Access Management" })
    )

    expect(screen.getByText("Access Control")).toBeVisible()
    expect(screen.getByText("AuthN")).toBeVisible()
    expect(screen.getByText("AuthZ")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    assertValidTaxonomyTree(canonicalSnapshot.nodes)
  })

  it("exposes the planned canvas toolbar without owning shell navigation", async () => {
    await renderLoadedTaxonomyPage()

    const toolbar = getTaxonomyCanvasToolbar()
    const toolbarFrame = toolbar.parentElement
    const reactFlowCanvas = screen.getByTestId("react-flow")
    const reactFlowProvider = screen.getByTestId("react-flow-provider")
    const { fitViewButton, zoomInButton, zoomOutButton } =
      getTaxonomyCanvasToolbarButtons(toolbar)

    expect(zoomInButton).toBeVisible()
    expect(zoomOutButton).toBeVisible()
    expect(fitViewButton).toBeVisible()
    expect(zoomInButton.querySelector("svg")).toHaveClass("lucide-plus")
    expect(zoomOutButton.querySelector("svg")).toHaveClass("lucide-minus")
    expect(toolbar).toHaveClass("w-taxonomy-toolbar-width")
    expect(toolbarFrame).toHaveClass("bottom-floating-control-offset")
    expect(toolbarFrame).toHaveClass(
      "left-[var(--taxonomy-floating-inline-offset)]"
    )
    expect(toolbarFrame).not.toHaveClass("bottom-20")
    expect(reactFlowCanvas).not.toContainElement(toolbar)
    expect(reactFlowProvider).toContainElement(toolbar)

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
      padding: 0.45,
    })
  })
})
