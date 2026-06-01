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
  TaxonomySnapshot,
  TaxonomyStorage,
} from "@/features/taxonomy/storage/taxonomy-storage"
import { assertValidTaxonomyTree } from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"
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
  const rootSelectButtonName = "Select Identity and Access Management (IAM)"
  const leafNodeId = "n-identity-retrieval"
  const leafShortLabel = "Identity Retrieval"
  const leafFullLabel = "Identity Retrieval"
  const leafSelectButtonName = "Select Identity Retrieval"
  const leafSearchResultName = "Select Identity Retrieval search result"
  const leafParentId = "n-identity-maintenance"
  const leafParentLabel = "Identity Maintenance"
  const leafPath =
    "IAM / Identity Management / Identity Maintenance / Identity Retrieval"
  const leafSearchParentPath = "IAM/Identity Management/Identity Maintenance"
  const branchNodeId = "n-operation-approval"
  const branchShortLabel = "Operation Approval"
  const branchSelectButtonName = "Select Operation Approval"
  const branchParentId = "n-identity-maintenance"
  const branchParentPath = "IAM / Identity Management / Identity Maintenance"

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

  function openCreateNodeSidebarUnderIdentityRetrieval() {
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

  async function expectWholeTaxonomyFitViewCall() {
    const fitViewOptions = {
      duration: 180,
      maxZoom: 1,
      padding: 0.45,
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
    rootFullLabel = "Imported Identity and Access Management",
    rootShortLabel = "Imported IAM",
  }: {
    rootFullLabel?: string
    rootShortLabel?: string
  } = {}) {
    return JSON.stringify({
      ...canonicalTaxonomyBundle,
      taxonomy: {
        ...canonicalTaxonomyBundle.taxonomy,
        nodes: canonicalTaxonomyBundle.taxonomy.nodes.map((node) =>
          node.id === "n-iam"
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
    expect(screen.getByText("Access Control")).toBeVisible()
    for (const contentBranchLabel of [
      "By Content",
      "ABAC",
      "NGAC",
      "PBAC",
      "LABAC",
      "SBAC",
      "SCBAC",
      "BlendCAC",
      "FlowNAC",
      "VBAC",
      "VPD",
      "ReBAC",
      "EBAC",
      "CAC",
      "KBAC",
      "By Context",
      "EmBAC",
      "HBAC",
      "RiBAC",
      "AdRiBAC",
      "SeqBAC",
      "PAR-AC",
    ]) {
      expect(screen.getByText(contentBranchLabel)).toBeVisible()
    }
    expect(
      screen.getByText("By Explicit Object-Subject Assignment")
    ).toBeVisible()
    expect(screen.getByText("ACM")).toBeVisible()
    expect(screen.getByText("ACL")).toBeVisible()
    expect(screen.getByText("Authorization Table")).toBeVisible()
    expect(screen.getByText("CapAC")).toBeVisible()
    expect(screen.getByText("COCapBAC")).toBeVisible()
    expect(screen.getByText("FedCAC")).toBeVisible()
    expect(screen.getByText("By Model-Specific Rules")).toBeVisible()
    expect(screen.getByText("BLP")).toBeVisible()
    expect(screen.getByText("Biba")).toBeVisible()
    expect(screen.getByText("Lipner")).toBeVisible()
    expect(screen.getByText("Clark–Wilson")).toBeVisible()
    expect(screen.getByText("CW")).toBeVisible()
    expect(screen.getByText("MLS Database")).toBeVisible()
    expect(screen.getByText("LBAC")).toBeVisible()
    for (const roleBranchLabel of [
      "By Roles",
      "RBAC",
      "ARBAC97",
      "SARBAC",
      "OrBAC",
      "AdOrBAC",
      "Tie-RBAC",
      "TRBAC",
      "GTRBAC",
      "LoT-RBAC",
      "X-GTRBAC",
      "HRBAC",
      "Dynamic RBAC",
      "RB-RBAC",
      "GEO-RBAC",
      "LRBAC",
      "CAAC",
      "RAAC",
      "RelBAC",
      "CAACM",
      "FB-CAAC",
      "CA-RBAC",
      "SA-RBAC",
      "SA-AC",
      "PO-SAAC",
      "TrustAC",
      "FRBAC",
      "GRBAC",
      "SC-RBAC",
      "Task-RBAC",
      "Distributed RBAC",
      "CARBAC",
      "MSAC",
      "IACAC",
      "SDN-RBAC",
    ]) {
      expect(screen.getByText(roleBranchLabel)).toBeVisible()
    }
    expect(screen.getByText("AuthN")).toBeVisible()
    expect(screen.getByText("1FA")).toBeVisible()
    expect(screen.getByText("By Knowledge")).toBeVisible()
    expect(screen.getByText("Passwords")).toBeVisible()
    expect(screen.getByText("Text Passwords")).toBeVisible()
    expect(screen.getByText("Graphical Passwords")).toBeVisible()
    expect(screen.getByText("Cognitive Authentication")).toBeVisible()
    expect(screen.getByText("PIN")).toBeVisible()
    expect(screen.getByText("Questions")).toBeVisible()
    expect(screen.getByText("Cryptographic Keys")).toBeVisible()
    expect(screen.getByText("By Possession")).toBeVisible()
    expect(screen.getByText("ID-Based")).toBeVisible()
    expect(screen.getByText("OTP Tokens")).toBeVisible()
    expect(screen.getByText("Mobile-Based")).toBeVisible()
    expect(screen.getByText("Certificate-Based")).toBeVisible()
    expect(screen.getByText("Hardware-Based")).toBeVisible()
    expect(screen.getByText("By Inherence")).toBeVisible()
    expect(screen.getByText("Physiological Biometrics")).toBeVisible()
    expect(screen.getByText("Face Biometrics")).toBeVisible()
    expect(screen.getByText("Fingerprints")).toBeVisible()
    expect(screen.getByText("Iris Biometrics")).toBeVisible()
    expect(screen.getByText("Palmprint Biometrics")).toBeVisible()
    expect(screen.getByText("Knuckleprint Biometrics")).toBeVisible()
    expect(screen.getByText("Voice Patterns")).toBeVisible()
    expect(screen.getByText("Behavioral Biometrics")).toBeVisible()
    expect(screen.getByText("Keystroke Biometrics")).toBeVisible()
    expect(screen.getByText("Hand Gestures")).toBeVisible()
    expect(screen.getByText("Touchstroke Biometrics")).toBeVisible()
    expect(screen.getByText("Gait Biometrics")).toBeVisible()
    expect(screen.getByText("Bio-signal Biometrics")).toBeVisible()
    expect(screen.getByText("Brainwaves")).toBeVisible()
    expect(screen.getByText("Heartbeats")).toBeVisible()
    expect(screen.getByText("Multi-Modal Biometrics")).toBeVisible()
    expect(screen.getByText("MFA")).toBeVisible()
    expect(screen.getByText("2FA")).toBeVisible()
    expect(screen.getByText("By Knowledge & Possession")).toBeVisible()
    expect(screen.getByText("Text Passwords & ID-Based")).toBeVisible()
    expect(screen.getByText("Text Passwords & Mobile-Based")).toBeVisible()
    expect(screen.getByText("Text Passwords & OTP Tokens")).toBeVisible()
    expect(screen.getByText("By Knowledge & Inherence")).toBeVisible()
    expect(screen.getByText("Text Passwords & Biometrics")).toBeVisible()
    expect(screen.getByText("Graphical Passwords & Biometrics")).toBeVisible()
    expect(screen.getByText("By Possession & Inherence")).toBeVisible()
    expect(screen.getByText("ID-Based & Biometrics")).toBeVisible()
    expect(screen.getByText("OTP Tokens & Biometrics")).toBeVisible()
    expect(screen.getByText("Mobile-Based & Biometrics")).toBeVisible()
    expect(screen.getByText("3FA")).toBeVisible()
    expect(
      screen.getByText("By Knowledge & Possession & Inherence")
    ).toBeVisible()
    expect(
      screen.getByText("Text Passwords & ID-Based & Biometrics")
    ).toBeVisible()
    expect(
      screen.getByText("Text Passwords & OTP Tokens & Biometrics")
    ).toBeVisible()
    expect(
      screen.getByText("Text Passwords & Mobile-Based & Biometrics")
    ).toBeVisible()
    expect(screen.getByText("Dynamic MFA")).toBeVisible()
    expect(screen.getByText("AuthZ")).toBeVisible()
    expect(screen.getByText("DAC")).toBeVisible()
    expect(screen.getByText("Hybrid Authorization")).toBeVisible()
    expect(screen.getByText("Hybrid Access Control")).toBeVisible()
    expect(screen.getByText("ORGCON")).toBeVisible()
    expect(screen.getByText("MAC")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.getByText("Identity Deprovisioning")).toBeVisible()
    expect(screen.getByText("Identity Maintenance")).toBeVisible()
    expect(screen.getByText("Identity Provisioning")).toBeVisible()
    expect(screen.getByText("Identity Registration")).toBeVisible()
    expect(screen.getByText("Identity Retrieval")).toBeVisible()
    expect(screen.getByText("Identity Revocation")).toBeVisible()
    expect(screen.getByText("Identity Storage")).toBeVisible()
    expect(screen.getByText("Identity Update")).toBeVisible()
    expect(screen.getByText("Operation Approval")).toBeVisible()
    expect(screen.getByText("Single-Level Approval")).toBeVisible()
    expect(collapseIamButton).toBeVisible()
    expect(collapseIamButton).toHaveAttribute("aria-expanded", "true")
    expect(collapseIamButton).toHaveAttribute("data-slot", "button")
    expect(collapseIamButton).toHaveAttribute("data-variant", "secondary")
    expect(collapseIamButton).toHaveAttribute("data-size", "icon-xs")
    expect(collapseIamButton).toHaveClass("!pointer-events-auto")
    expect(screen.getAllByTestId("react-flow-handle-target-top")).toHaveLength(
      150
    )
    expect(
      screen.getAllByTestId("react-flow-handle-source-bottom")
    ).toHaveLength(150)
    expect(screen.getByRole("button", { name: "Collapse AuthN" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Collapse AuthZ" })).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Access Control" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Collapse By Explicit Object-Subject Assignment",
      })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse By Model-Specific Rules" })
    ).toBeVisible()
    for (const contentBranchCollapseButtonName of [
      "Collapse By Content",
      "Collapse ABAC",
      "Collapse VBAC",
      "Collapse By Context",
      "Collapse RiBAC",
    ]) {
      expect(
        screen.getByRole("button", {
          name: contentBranchCollapseButtonName,
        })
      ).toBeVisible()
    }
    for (const roleBranchCollapseButtonName of [
      "Collapse By Roles",
      "Collapse RBAC",
      "Collapse CAAC",
      "Collapse OrBAC",
      "Collapse TRBAC",
      "Collapse GTRBAC",
    ]) {
      expect(
        screen.getByRole("button", {
          name: roleBranchCollapseButtonName,
        })
      ).toBeVisible()
    }
    expect(screen.getByRole("button", { name: "Collapse ACM" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Collapse CapAC" })).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Hybrid Authorization" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Hybrid Access Control" })
    ).toBeVisible()
    expect(screen.getByRole("button", { name: "Collapse 1FA" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Collapse MFA" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Collapse 2FA" })).toBeVisible()
    expect(screen.getByRole("button", { name: "Collapse 3FA" })).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Collapse By Knowledge & Possession",
      })
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Collapse By Knowledge & Inherence",
      })
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Collapse By Possession & Inherence",
      })
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Collapse By Knowledge & Possession & Inherence",
      })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse By Inherence" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Collapse Physiological Biometrics",
      })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Behavioral Biometrics" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Bio-signal Biometrics" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse By Knowledge" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse By Possession" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Passwords" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Identity Management" })
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Collapse Operation Approval" })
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
      name: rootSelectButtonName,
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
    const identityRetrievalNode = findSnapshotNode(
      canonicalSnapshot.nodes,
      leafNodeId
    )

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
      screen.getByRole("button", { name: "Select Identity Maintenance" })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", { name: "Select Identity Management" })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", {
        name: rootSelectButtonName,
      })
    ).toHaveAttribute("data-visual-state", "context")
    expect(
      screen.getByRole("button", { name: "Select Identity Storage" })
    ).toHaveAttribute("data-visual-state", "dimmed")
    expectSidebarBreadcrumbPath(leafPath)
    expect(screen.getByText("Full Label")).toBeVisible()
    expect(
      within(sidebar).getAllByText(identityRetrievalNode.fullLabel).length
    ).toBeGreaterThan(0)
    expect(screen.getByText("Description")).toBeVisible()
    expect(screen.getByText(identityRetrievalNode.description)).toBeVisible()
    expect(screen.getByText("Anchor Source")).toBeVisible()
    expect(
      screen.getByText(identityRetrievalNode.anchorSource.cite)
    ).toBeVisible()
    expect(screen.getByText("Supporting Sources (1)")).toBeVisible()
    expect(
      screen.getByText(identityRetrievalNode.supportingSources[0]?.cite ?? "")
    ).toBeVisible()
    expect(screen.queryByText("Notes")).not.toBeInTheDocument()
    expect(
      screen.getByRole("link", {
        name: `View source: ${identityRetrievalNode.anchorSource.cite}`,
      })
    ).toHaveAttribute("href", identityRetrievalNode.anchorSource.url)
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

    fireEvent.click(screen.getByRole("button", { name: leafSelectButtonName }))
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
      screen.getByRole("button", { name: `Go to ${branchParentPath}` })
    )

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Identity Maintenance" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "false")
    expectSidebarBreadcrumbPath(branchParentPath)
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: leafParentId }],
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
    ).not.toHaveTextContent("IAM /")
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

  it("shows a dash for the root node parent when editing IAM", async () => {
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
    await screen.findByText("IAM")

    openEditNodeSidebarForNode(leafSelectButtonName)
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Retrieval Method" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Identity Retrieval Method" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Updated identity retrieval description." },
    })

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(screen.getByText("Updated node Retrieval Method.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(4_000)
      })
      expect(
        screen.queryByText("Updated node Retrieval Method.")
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
      description: "Updated identity retrieval description.",
      fullLabel: "Identity Retrieval Method",
      parentId: leafParentId,
      shortLabel: "Retrieval Method",
    })
    expect(
      within(screen.getByTestId(`react-flow-node-${leafNodeId}`)).getByText(
        "Retrieval Method"
      )
    ).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Identity Retrieval Method" })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expectSidebarBreadcrumbPath(
      "IAM / Identity Management / Identity Maintenance / Retrieval Method"
    )
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: leafNodeId }],
      padding: 0.45,
    })
  })

  it("TAX-FEAT-03-QS-REL-01 persists and restores a modified node with a valid hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-modify-scenario"
    )
    const firstView = render(<TaxonomyPage storage={storage} />)

    await screen.findByText("IAM")

    openEditNodeSidebarForNode(branchSelectButtonName)
    await chooseParentNodeOption(
      "IAM / Identity Management / Identity Provisioning"
    )
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Operation Reviews" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Operation Reviews" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Updated operation approval metadata." },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source Citation"), {
      target: { value: "Scenario source, 2026" },
    })
    fireEvent.change(screen.getByLabelText("Anchor Source URL"), {
      target: { value: "https://example.invalid/operation-reviews" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(
      await screen.findByText("Updated node Operation Reviews.")
    ).toBeVisible()

    firstView.unmount()
    render(<TaxonomyPage storage={storage} />)

    expect(await screen.findByText("Operation Reviews")).toBeVisible()

    const restoredResult = await storage.loadSnapshot()
    const restoredNodes = restoredResult.snapshot.nodes
    const movedNodes = restoredNodes.filter((node) => node.id === branchNodeId)
    const movedNode = findSnapshotNode(restoredNodes, branchNodeId)
    const childNode = findSnapshotNode(restoredNodes, "n-single-level-approval")

    expect(movedNodes).toHaveLength(1)
    expect(movedNode).toMatchObject({
      anchorSource: {
        cite: "Scenario source, 2026",
        url: "https://example.invalid/operation-reviews",
      },
      description: "Updated operation approval metadata.",
      fullLabel: "Operation Reviews",
      parentId: "n-identity-provisioning",
      shortLabel: "Operation Reviews",
    })
    expect(childNode.parentId).toBe(branchNodeId)
    assertValidTaxonomyTree(restoredNodes)
  })

  it("moves a node while keeping its children attached to the moved node", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    openEditNodeSidebarForNode(branchSelectButtonName)
    await chooseParentNodeOption(
      "IAM / Identity Management / Identity Provisioning"
    )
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
      (node) => node.id === "n-single-level-approval"
    )

    expect(movedNode?.parentId).toBe("n-identity-provisioning")
    expect(childNode?.parentId).toBe(branchNodeId)
    expectSidebarBreadcrumbPath(
      "IAM / Identity Management / Identity Provisioning / Operation Approval"
    )
    expect(
      screen.getByRole("button", { name: "Select Single-Level Approval" })
    ).toBeVisible()

    fireEvent.click(
      screen.getByRole("button", { name: "Select Single-Level Approval" })
    )

    expectSidebarBreadcrumbPath(
      "IAM / Identity Management / Identity Provisioning / Operation Approval / Single-Level Approval"
    )
  })

  it("prevents invalid edit-node submissions from saving", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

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

  it("preserves taxonomy state and the edit draft when edit-node persistence fails", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB failed.")
    )

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    openEditNodeSidebarForNode(leafSelectButtonName)
    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Retrieval Draft" },
    })
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }))

    expect(
      await screen.findByText("Node modification could not be saved.")
    ).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveValue("Retrieval Draft")
    expect(
      screen.queryByText("Updated node Retrieval Draft.")
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: leafSelectButtonName })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("opens create mode from node details and returns to parent details when cancelled", async () => {
    await renderLoadedTaxonomyPage()

    const createSidebar = openCreateNodeSidebarUnderIdentityRetrieval()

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
    await screen.findByText("IAM")

    openCreateNodeSidebarUnderIdentityRetrieval()
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(screen.getByText("Short label is required.")).toBeVisible()
    expect(screen.getByText("Full label is required.")).toBeVisible()
    expect(screen.getByText("Description is required.")).toBeVisible()
  })

  it("creates a child node in IndexedDB storage, selects it, and opens its details", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(
      <TaxonomyPage generateNodeId={() => "created-mfa"} storage={storage} />
    )
    await screen.findByText("IAM")

    openCreateNodeSidebarUnderIdentityRetrieval()
    fillValidCreateNodeForm({
      description: "Uses more than one authentication factor.",
      fullLabel: "Created Multi-Factor Authentication",
      shortLabel: "Created MFA",
    })

    vi.useFakeTimers()

    try {
      fireEvent.click(screen.getByRole("button", { name: "Create node" }))

      await act(async () => {
        await Promise.resolve()
      })

      expect(screen.getByText("Created node Created MFA.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(3_999)
      })
      expect(screen.getByText("Created node Created MFA.")).toBeVisible()
      act(() => {
        vi.advanceTimersByTime(1)
      })
      expect(
        screen.queryByText("Created node Created MFA.")
      ).not.toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }

    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

    const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
    const savedNode = savedSnapshot?.nodes.find(
      (node) => node.id === "n-created-mfa"
    )

    expect(savedNode).toMatchObject({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/mfa",
      },
      description: "Uses more than one authentication factor.",
      fullLabel: "Created Multi-Factor Authentication",
      parentId: leafNodeId,
      shortLabel: "Created MFA",
      supportingSources: [],
    })
    expect(
      within(screen.getByTestId("react-flow-node-n-created-mfa")).getByText(
        "Created MFA"
      )
    ).toBeVisible()
    expect(
      screen.getByRole("button", {
        name: "Select Created Multi-Factor Authentication",
      })
    ).toHaveAttribute("aria-pressed", "true")
    expect(
      screen.getByRole("complementary", { name: "Node details" })
    ).toBeVisible()
    expectSidebarBreadcrumbPath(`${leafPath} / Created MFA`)
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      nodes: [{ id: "n-created-mfa" }],
      padding: 0.45,
    })
  })

  it("serializes overlapping create-node saves against the latest committed snapshot", async () => {
    const storage = createResolvedTaxonomyStorage()
    const generatedNodeIds = ["queued-mfa", "passkey"]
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
    await screen.findByText("IAM")

    const createSidebar = openCreateNodeSidebarUnderIdentityRetrieval()
    fillValidCreateNodeForm({
      description: "Queued MFA node persisted through serialized saves.",
      fullLabel: "Queued Multi-Factor Authentication",
      shortLabel: "Queued MFA",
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
      expectedNodesFingerprint: canonicalSnapshot.nodesFingerprint,
    })

    fireEvent.change(screen.getByLabelText("Short Label"), {
      target: { value: "Passkey" },
    })
    fireEvent.change(screen.getByLabelText("Full Label"), {
      target: { value: "Passkey Authentication" },
    })
    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Uses passkeys for authentication." },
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

    expect(secondSavedNodeIds).toContain("n-queued-mfa")
    expect(secondSavedNodeIds).toContain("n-passkey")
    expect(await screen.findByText("Created node Passkey.")).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Select Passkey Authentication" })
    ).toHaveAttribute("aria-pressed", "true")
  })

  it("TAX-FEAT-01-QS-REL-01 persists and restores a created node with a valid hierarchy", async () => {
    const storage = createScenarioIndexedDbTaxonomyStorage(
      "iam-atlas-taxonomy-create-scenario"
    )
    const firstView = render(
      <TaxonomyPage generateNodeId={() => "scenario-mfa"} storage={storage} />
    )

    await screen.findByText("IAM")

    openCreateNodeSidebarUnderIdentityRetrieval()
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
    const createdNodes = restoredNodes.filter(
      (node) => node.id === "n-scenario-mfa"
    )
    const createdNode = findSnapshotNode(restoredNodes, "n-scenario-mfa")

    expect(createdNodes).toHaveLength(1)
    expect(createdNode).toMatchObject({
      anchorSource: {
        cite: "Scenario source, 2026",
        url: "https://example.invalid/scenario-mfa",
      },
      description: "Scenario MFA node persisted through IndexedDB.",
      fullLabel: "Scenario Multi-Factor Authentication",
      parentId: leafNodeId,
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

    render(
      <TaxonomyPage generateNodeId={() => "failed-mfa"} storage={storage} />
    )
    await screen.findByText("IAM")

    openCreateNodeSidebarUnderIdentityRetrieval()
    fillValidCreateNodeForm({
      fullLabel: "Failed Multi-Factor Authentication",
      shortLabel: "Failed MFA",
    })
    fireEvent.click(screen.getByRole("button", { name: "Create node" }))

    expect(
      await screen.findByText("Node creation could not be saved.")
    ).toBeVisible()
    expect(screen.getByLabelText("Short Label")).toHaveValue("Failed MFA")
    expect(
      screen.queryByRole("button", {
        name: "Select Failed Multi-Factor Authentication",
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
    await screen.findByText("IAM")

    fireEvent.click(
      screen.getByRole("button", { name: branchSelectButtonName })
    )
    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      {
        target: { value: "single-level" },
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
        "Delete Operation Approval?\n\n" +
          "This will also delete all descendant nodes. This action cannot be undone."
      )
      expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)

      const savedSnapshot = vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]
      const savedNodeIds = savedSnapshot?.nodes.map((node) => node.id)

      expect(savedNodeIds).not.toContain(branchNodeId)
      expect(savedNodeIds).not.toContain("n-single-level-approval")
      expect(savedNodeIds).not.toContain("n-multi-level-approval")
      expect(savedNodeIds).not.toContain("n-conditional-approval")
      expect(savedNodeIds).not.toContain("n-group-approval")
      expect(savedNodeIds).not.toContain("n-automated-approval")
      expect(savedNodeIds).toContain("n-iam")
      expect(savedNodeIds).toContain("n-identity-management")
      expect(
        screen.queryByRole("button", { name: branchSelectButtonName })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole("button", { name: "Select Single-Level Approval" })
      ).not.toBeInTheDocument()
      expect(
        screen.getByRole("button", {
          name: "Select Identity Maintenance",
        })
      ).toHaveAttribute("aria-pressed", "true")
      expectSidebarBreadcrumbPath(branchParentPath)
      expect(
        screen.queryByRole("search", { name: "Taxonomy search" })
      ).not.toBeInTheDocument()
      expect(screen.getByText("Deleted node Operation Approval.")).toBeVisible()
      expect(reactFlowActions.fitView).toHaveBeenCalledWith({
        duration: 180,
        maxZoom: 1,
        nodes: [{ id: branchParentId }],
        padding: 0.45,
      })

      act(() => {
        vi.advanceTimersByTime(4_000)
      })
      expect(
        screen.queryByText("Deleted node Operation Approval.")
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
        screen.getByRole("button", { name: branchSelectButtonName })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(
        await screen.findByText("Deleted node Operation Approval.")
      ).toBeVisible()

      firstView.unmount()
      render(<TaxonomyPage storage={storage} />)

      expect(await screen.findByText("IAM")).toBeVisible()
      expect(
        screen.queryByRole("button", { name: branchSelectButtonName })
      ).not.toBeInTheDocument()
      expect(
        screen.queryByRole("button", { name: "Select Single-Level Approval" })
      ).not.toBeInTheDocument()

      const restoredResult = await storage.loadSnapshot()
      const restoredNodes = restoredResult.snapshot.nodes
      const restoredNodeIds = restoredNodes.map((node) => node.id)

      expect(restoredNodeIds).not.toContain(branchNodeId)
      expect(restoredNodeIds).not.toContain("n-single-level-approval")
      expect(restoredNodeIds).not.toContain("n-multi-level-approval")
      expect(restoredNodeIds).not.toContain("n-conditional-approval")
      expect(restoredNodeIds).not.toContain("n-group-approval")
      expect(restoredNodeIds).not.toContain("n-automated-approval")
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

      expect(screen.getByText("Deleted node Identity Retrieval.")).toBeVisible()
      expect(
        screen.getByRole("button", { name: "Select Identity Maintenance" })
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
        screen.getByRole("button", { name: leafSelectButtonName })
      )
      fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

      expect(confirm).toHaveBeenCalledWith(
        "Delete Identity Retrieval?\n\n" +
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
        screen.queryByText("Deleted node Identity Retrieval.")
      ).not.toBeInTheDocument()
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
    await screen.findByText("IAM")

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
        screen.queryByText("Deleted node Identity Retrieval.")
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
      ...canonicalSnapshot,
      nodes: canonicalSnapshot.nodes.map((node) =>
        node.id === leafNodeId
          ? {
              ...node,
              anchorSource: {
                cite: "Boe et al., 2022",
                url: "https://doi.org/10.1000/identity-retrieval",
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
      .getByRole("button", { name: leafSearchResultName })
      .closest("li") as HTMLElement

    fireEvent.click(
      within(sourceResult).getByRole("button", {
        name: `Show match details for ${leafShortLabel}`,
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
        "Reviewed through login proofing terminology."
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
      screen.getByRole("button", { name: "Collapse Identity Maintenance" })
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
      padding: 0.45,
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

    const identityRetrievalButton = screen.getByRole("button", {
      name: leafSelectButtonName,
    })
    const identityManagementButton = screen.getByRole("button", {
      name: "Select Identity Management",
    })

    fireEvent.click(identityRetrievalButton)
    fireEvent.click(identityManagementButton)

    expect(identityRetrievalButton).toHaveAttribute("aria-pressed", "false")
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
      screen.getByRole("button", { name: "Collapse Operation Approval" })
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
      screen.getByRole("button", { name: "Collapse Identity Maintenance" })
    )

    expect(screen.queryByText(leafShortLabel)).not.toBeInTheDocument()
    expect(
      screen.queryByRole("complementary", { name: "Node details" })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Select Identity Maintenance" })
    ).toHaveAttribute("data-visual-state", "default")
  })

  it("collapses and expands the root branch while keeping IAM visible", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(screen.getByRole("button", { name: "Collapse IAM" }))

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.queryByText("Identity Management")).not.toBeInTheDocument()

    const expandIamButton = screen.getByRole("button", {
      name: "Expand IAM",
    })

    expect(expandIamButton).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(expandIamButton)

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.getByText("Identity Provisioning")).toBeVisible()
    expect(screen.getByText(leafShortLabel)).toBeVisible()
  })

  it("collapses only the selected branch descendants", async () => {
    await renderLoadedTaxonomyPage()

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Operation Approval" })
    )

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText(branchShortLabel)).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.queryByText("Single-Level Approval")).not.toBeInTheDocument()
    expect(screen.queryByText("Multi-Level Approval")).not.toBeInTheDocument()
    expect(screen.queryByText("Conditional Approval")).not.toBeInTheDocument()
    expect(screen.getByText("Identity Deprovisioning")).toBeVisible()
    expect(screen.getByText("Identity Maintenance")).toBeVisible()
    expect(screen.getByText("Identity Provisioning")).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Expand Operation Approval" })
    ).toHaveAttribute("aria-expanded", "false")
  })

  it("TAX-FEAT-02-QS-REL-01 restores collapsed descendants without saving taxonomy data", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    fireEvent.click(
      screen.getByRole("button", { name: "Collapse Operation Approval" })
    )

    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText(branchShortLabel)).toBeVisible()
    expect(screen.queryByText("Single-Level Approval")).not.toBeInTheDocument()
    expect(screen.queryByText("Multi-Level Approval")).not.toBeInTheDocument()
    expect(screen.queryByText("Conditional Approval")).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", { name: "Expand Operation Approval" })
    )

    expect(screen.getByText("Single-Level Approval")).toBeVisible()
    expect(screen.getByText("Multi-Level Approval")).toBeVisible()
    expect(screen.getByText("Conditional Approval")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    assertValidTaxonomyTree(canonicalSnapshot.nodes)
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
      padding: 0.45,
    })
  })

  it("TAX-FEAT-05-QS-REL-01 exports and reimports canonical JSON with a valid visible hierarchy", async () => {
    const storage = createResolvedTaxonomyStorage()
    const download = mockTaxonomyJsonDownload()

    try {
      render(<TaxonomyPage storage={storage} />)
      await screen.findByText("IAM")

      fireEvent.click(
        screen.getByRole("button", { name: "Export taxonomy JSON" })
      )

      expect(download.anchorClick).toHaveBeenCalledTimes(1)
      expect(download.createObjectURL).toHaveBeenCalledTimes(1)
      expect(download.revokeObjectURL).toHaveBeenCalledWith(
        "blob:taxonomy-json"
      )
      expect(download.createdAnchors[0]).toMatchObject({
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
          rootNodeId: "n-iam",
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
      expect(screen.getByText("IAM")).toBeVisible()
      expect(
        screen.getByRole("button", {
          name: rootSelectButtonName,
        })
      ).toBeVisible()
    } finally {
      download.restore()
    }
  })

  it("shows failure feedback when the active taxonomy cannot be exported", async () => {
    const storage = createResolvedTaxonomyStorage({
      snapshot: prepareTaxonomySnapshotForSave({
        ...canonicalSnapshot,
        nodes: canonicalSnapshot.nodes.filter((node) => node.parentId !== null),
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

  it("imports valid canonical taxonomy JSON and refreshes the workspace state", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    reactFlowActions.fitView.mockClear()
    await chooseTaxonomyJsonFile(createImportedTaxonomyJson())

    expect(await screen.findByText("Imported IAM")).toBeVisible()
    await expectWholeTaxonomyFitViewCall()
    expect(screen.queryByText("IAM")).not.toBeInTheDocument()
    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
    expect(vi.mocked(storage.saveSnapshot).mock.calls[0]?.[0]).toMatchObject({
      baseCanonicalFingerprint: canonicalSnapshot.baseCanonicalFingerprint,
      baseCanonicalRevision: canonicalSnapshot.baseCanonicalRevision,
      nodes: expect.arrayContaining([
        expect.objectContaining({
          fullLabel: "Imported Identity and Access Management",
          id: "n-iam",
          shortLabel: "Imported IAM",
        }),
      ]),
      updatedAt: "2026-05-25T00:00:00.000Z",
    })
    expect(
      screen.getByRole("button", {
        name: "Select Imported Identity and Access Management",
      })
    ).toBeVisible()
    expect(await screen.findByText("Imported taxonomy JSON.")).toBeVisible()
  })

  it("TAX-FEAT-05-QS-REL-02 preserves the active taxonomy after a failed import", async () => {
    const storage = createResolvedTaxonomyStorage()

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    reactFlowActions.fitView.mockClear()
    await chooseTaxonomyJsonFile(JSON.stringify(canonicalSnapshot))

    expect(
      await screen.findByText(
        "Taxonomy JSON import could not be completed. Choose a supported IAM Atlas taxonomy JSON file."
      )
    ).toBeVisible()
    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.queryByText("Imported IAM")).not.toBeInTheDocument()
    expect(storage.saveSnapshot).not.toHaveBeenCalled()
    expect(reactFlowActions.fitView).not.toHaveBeenCalled()
  })

  it("preserves the active taxonomy when imported JSON cannot be saved", async () => {
    const storage = createResolvedTaxonomyStorage()

    vi.mocked(storage.saveSnapshot).mockRejectedValueOnce(
      new Error("IndexedDB write failed.")
    )

    render(<TaxonomyPage storage={storage} />)
    await screen.findByText("IAM")

    reactFlowActions.fitView.mockClear()
    await chooseTaxonomyJsonFile(createImportedTaxonomyJson())

    expect(
      await screen.findByText("Taxonomy JSON import could not be saved.")
    ).toBeVisible()
    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.queryByText("Imported IAM")).not.toBeInTheDocument()
    expect(storage.saveSnapshot).toHaveBeenCalledTimes(1)
    expect(reactFlowActions.fitView).not.toHaveBeenCalled()
  })
})
