import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type ReactNode,
} from "react"
import { ReactFlowProvider, useReactFlow } from "@xyflow/react"

import { TaxonomyCanvas } from "@/features/taxonomy/components/TaxonomyCanvas"
import { TaxonomyCanvasToolbar } from "@/features/taxonomy/components/TaxonomyCanvasToolbar"
import { TaxonomyNodeDetailsSidebar } from "@/features/taxonomy/components/TaxonomyNodeDetailsSidebar"
import { TaxonomyNodeFormSidebar } from "@/features/taxonomy/components/TaxonomyNodeFormSidebar"
import { TaxonomySearchControl } from "@/features/taxonomy/components/TaxonomySearchControl"
import { taxonomyFitViewOptions } from "@/features/taxonomy/components/taxonomy-canvas-viewport"
import {
  createCanonicalTaxonomyBundleFromSnapshot,
  createTaxonomyJsonExportFilename,
  createTaxonomySnapshotFromImportedBundle,
  parseCanonicalTaxonomyBundleJson,
  stringifyCanonicalTaxonomyBundle,
} from "@/features/taxonomy/data/taxonomy-json-exchange"
import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"
import {
  deriveExpandedTaxonomyNodeIdsForReveal,
  deriveTaxonomyNodePath,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import {
  createEmptyTaxonomyNodeFormValue,
  createTaxonomyNodeFromForm,
  createTaxonomyNodeFormValueFromNode,
  deriveTaxonomyNodeParentOptions,
  updateTaxonomyNodeFromForm,
  type SanitizedTaxonomyNodeFormValue,
} from "@/features/taxonomy/model/taxonomy-node-create"
import { deleteTaxonomyNodeSubtree } from "@/features/taxonomy/model/taxonomy-node-delete"
import { createTaxonomyBreadcrumbItems } from "@/features/taxonomy/model/taxonomy-path"
import { searchTaxonomyNodes } from "@/features/taxonomy/search/taxonomy-search"
import { indexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import { showOutdatedCanonicalSnapshotAlertOnce } from "@/features/taxonomy/storage/outdated-canonical-snapshot-alert"
import type {
  TaxonomyLoadSnapshotResult,
  TaxonomySnapshot,
  TaxonomyStorage,
} from "@/features/taxonomy/storage/taxonomy-storage"
import { cn } from "@/lib/utils"

type TaxonomyPageProps = {
  generateNodeId?: () => string
  onDetailsSidebarOpenChange?: (isOpen: boolean) => void
  onSearchOpenChange?: (isOpen: boolean) => void
  storage?: TaxonomyStorage
}

type TaxonomyPageLoadState =
  | {
      status: "error"
    }
  | {
      result: TaxonomyLoadSnapshotResult
      status: "loaded"
    }
  | {
      status: "loading"
    }

type TaxonomySidebarState =
  | {
      mode: "create"
      parentNodeId: string
    }
  | {
      mode: "details"
      nodeId: string
    }
  | {
      mode: "edit"
      nodeId: string
    }
  | null

const emptyTaxonomyNodes: readonly TaxonomyNode[] = []
const taxonomyWorkflowStatusTimeoutMs = 4_000

function getTaxonomySearchControlStyle({
  isTaxonomySidebarOpen,
  isSearchOpen,
}: {
  isTaxonomySidebarOpen: boolean
  isSearchOpen: boolean
}) {
  return {
    "--taxonomy-search-active-width": isSearchOpen
      ? "var(--taxonomy-search-width)"
      : "var(--taxonomy-search-collapsed-width)",
    "--taxonomy-search-sidebar-offset": isTaxonomySidebarOpen
      ? "var(--taxonomy-sidebar-width)"
      : "0px",
    "--taxonomy-search-control-right": [
      "clamp(var(--taxonomy-floating-inline-offset),",
      "calc(var(--taxonomy-search-sidebar-offset) + var(--taxonomy-floating-inline-offset)),",
      "calc(100vw - var(--taxonomy-search-active-width) - var(--taxonomy-floating-inline-offset)))",
    ].join(" "),
  } as CSSProperties
}

function TaxonomyWorkspaceStatus({
  children,
  role,
}: {
  children: string
  role: "alert" | "status"
}) {
  return (
    <section
      aria-label="Taxonomy workspace"
      className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-background px-6 text-center text-sm text-muted-foreground"
    >
      <h1 className="sr-only">Taxonomy</h1>
      <p role={role}>{children}</p>
    </section>
  )
}

function TaxonomySidebarFrame({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-y-0 right-0 z-30 h-svh max-h-svh min-h-0 w-full max-w-taxonomy-sidebar-width bg-background shadow-navigation md:relative md:z-auto md:w-taxonomy-sidebar-width md:max-w-none md:shadow-none">
      {children}
    </div>
  )
}

function TaxonomyFocusedNodeViewport({
  nodeId,
  onFocusComplete,
}: {
  nodeId: null | string
  onFocusComplete: () => void
}) {
  const { fitView, viewportInitialized } = useReactFlow()

  useEffect(() => {
    if (!nodeId || !viewportInitialized) {
      return
    }

    void fitView({
      ...taxonomyFitViewOptions,
      nodes: [{ id: nodeId }],
    })
    onFocusComplete()
  }, [fitView, nodeId, onFocusComplete, viewportInitialized])

  return null
}

function TaxonomyImportedSnapshotViewportFit({
  requestId,
}: {
  requestId: number
}) {
  const { fitView, viewportInitialized } = useReactFlow()
  const handledRequestIdRef = useRef(0)

  useEffect(() => {
    if (
      requestId === 0 ||
      requestId === handledRequestIdRef.current ||
      !viewportInitialized
    ) {
      return
    }

    handledRequestIdRef.current = requestId
    void fitView(taxonomyFitViewOptions)
  }, [fitView, requestId, viewportInitialized])

  return null
}

function createTaxonomyNodeDeleteConfirmationMessage(node: TaxonomyNode) {
  return (
    `Delete ${node.fullLabel}?\n\n` +
    "This will also delete all descendant nodes. This action cannot be undone."
  )
}

function startTaxonomyJsonDownload({
  filename,
  json,
}: {
  filename: string
  json: string
}) {
  const blob = new Blob([json], { type: "application/json" })
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement("a")

  anchor.href = objectUrl
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(objectUrl)
}

export function TaxonomyPage({
  generateNodeId,
  onDetailsSidebarOpenChange,
  onSearchOpenChange,
  storage = indexedDbTaxonomyStorage,
}: TaxonomyPageProps) {
  const [loadState, setLoadState] = useState<TaxonomyPageLoadState>({
    status: "loading",
  })
  const [expandedNodeIds, setExpandedNodeIds] = useState<ReadonlySet<string>>(
    () => new Set()
  )
  const [selectedNodeId, setSelectedNodeId] = useState<null | string>(null)
  const [sidebarState, setSidebarState] = useState<TaxonomySidebarState>(null)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedSearchResultNodeId, setExpandedSearchResultNodeId] = useState<
    null | string
  >(null)
  const [focusedNodeId, setFocusedNodeId] = useState<null | string>(null)
  const [isCreatingNode, setIsCreatingNode] = useState(false)
  const [createNodeSubmitError, setCreateNodeSubmitError] = useState<
    null | string
  >(null)
  const [isUpdatingNode, setIsUpdatingNode] = useState(false)
  const [updateNodeSubmitError, setUpdateNodeSubmitError] = useState<
    null | string
  >(null)
  const [isDeletingNode, setIsDeletingNode] = useState(false)
  const [isImportingTaxonomyJson, setIsImportingTaxonomyJson] = useState(false)
  const [importedTaxonomyFitRequestId, setImportedTaxonomyFitRequestId] =
    useState(0)
  const [workflowStatus, setWorkflowStatus] = useState<null | string>(null)
  const taxonomyJsonFileInputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    let isCurrentLoad = true

    storage
      .loadSnapshot()
      .then((result) => {
        if (!isCurrentLoad) {
          return
        }

        setExpandedNodeIds(
          deriveExpandableTaxonomyNodeIds(result.snapshot.nodes)
        )
        setLoadState({
          result,
          status: "loaded",
        })
        showOutdatedCanonicalSnapshotAlertOnce(result)
      })
      .catch(() => {
        if (!isCurrentLoad) {
          return
        }

        setLoadState({ status: "error" })
      })

    return () => {
      isCurrentLoad = false
    }
  }, [storage])

  const taxonomyNodes =
    loadState.status === "loaded"
      ? loadState.result.snapshot.nodes
      : emptyTaxonomyNodes
  const nodesById = useMemo(
    () => indexTaxonomyNodesById(taxonomyNodes),
    [taxonomyNodes]
  )
  const searchResults = useMemo(
    () => searchTaxonomyNodes(taxonomyNodes, searchQuery),
    [searchQuery, taxonomyNodes]
  )
  const handleSelectNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId)
    setSidebarState({
      mode: "details",
      nodeId,
    })
    setCreateNodeSubmitError(null)
    setUpdateNodeSubmitError(null)
    setWorkflowStatus(null)
  }, [])
  const handleCloseTaxonomySidebar = useCallback(() => {
    setSelectedNodeId(null)
    setSidebarState(null)
    setCreateNodeSubmitError(null)
    setUpdateNodeSubmitError(null)
  }, [])
  const handleOpenCreateChildNode = useCallback((parentNodeId: string) => {
    setSelectedNodeId(parentNodeId)
    setSidebarState({
      mode: "create",
      parentNodeId,
    })
    setCreateNodeSubmitError(null)
    setUpdateNodeSubmitError(null)
    setWorkflowStatus(null)
  }, [])
  const handleOpenEditNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId)
    setSidebarState({
      mode: "edit",
      nodeId,
    })
    setCreateNodeSubmitError(null)
    setUpdateNodeSubmitError(null)
    setWorkflowStatus(null)
  }, [])
  const handleCancelCreateNode = useCallback(() => {
    setSidebarState((currentSidebarState) =>
      currentSidebarState?.mode === "create"
        ? {
            mode: "details",
            nodeId: currentSidebarState.parentNodeId,
          }
        : currentSidebarState
    )
    setCreateNodeSubmitError(null)
  }, [])
  const handleCancelEditNode = useCallback(() => {
    setSidebarState((currentSidebarState) =>
      currentSidebarState?.mode === "edit"
        ? {
            mode: "details",
            nodeId: currentSidebarState.nodeId,
          }
        : currentSidebarState
    )
    setUpdateNodeSubmitError(null)
  }, [])
  const handleOpenTaxonomySearch = useCallback(() => {
    setIsSearchOpen(true)
  }, [])
  const handleCloseTaxonomySearch = useCallback(() => {
    setIsSearchOpen(false)
    setSearchQuery("")
    setExpandedSearchResultNodeId(null)
  }, [])
  const handleSearchQueryChange = useCallback((query: string) => {
    setSearchQuery(query)
    setExpandedSearchResultNodeId(null)
  }, [])
  const handleToggleSearchResultDetails = useCallback((nodeId: string) => {
    setExpandedSearchResultNodeId((currentNodeId) =>
      currentNodeId === nodeId ? null : nodeId
    )
  }, [])
  const handleFocusedNodeViewportComplete = useCallback(() => {
    setFocusedNodeId(null)
  }, [])
  const handleRevealNodeDetails = useCallback(
    (nodeId: string) => {
      const nodePath = deriveTaxonomyNodePath({ nodeId, nodesById })

      if (nodePath.length === 0) {
        return
      }

      setExpandedNodeIds((currentExpandedNodeIds) =>
        deriveExpandedTaxonomyNodeIdsForReveal({
          currentExpandedNodeIds,
          nodePath,
        })
      )
      setSelectedNodeId(nodeId)
      setSidebarState({
        mode: "details",
        nodeId,
      })
      setFocusedNodeId(nodeId)
      setIsSearchOpen(false)
      setSearchQuery("")
      setExpandedSearchResultNodeId(null)
      setCreateNodeSubmitError(null)
      setUpdateNodeSubmitError(null)
      setWorkflowStatus(null)
    },
    [nodesById]
  )
  const handleSelectSearchResult = useCallback(
    (nodeId: string) => {
      handleRevealNodeDetails(nodeId)
    },
    [handleRevealNodeDetails]
  )
  const handleToggleExpanded = useCallback(
    (nodeId: string) => {
      const isCollapsing = expandedNodeIds.has(nodeId)

      setExpandedNodeIds((currentExpandedNodeIds) => {
        const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

        if (nextExpandedNodeIds.has(nodeId)) {
          nextExpandedNodeIds.delete(nodeId)
        } else {
          nextExpandedNodeIds.add(nodeId)
        }

        return nextExpandedNodeIds
      })

      if (
        isCollapsing &&
        selectedNodeId &&
        selectedNodeId !== nodeId &&
        isTaxonomyNodeAncestor({
          ancestorNodeId: nodeId,
          descendantNodeId: selectedNodeId,
          nodesById,
        })
      ) {
        setSelectedNodeId(null)
        setSidebarState(null)
      }
    },
    [expandedNodeIds, nodesById, selectedNodeId]
  )
  const taxonomyGraph = useMemo(
    () =>
      deriveTaxonomyGraph(taxonomyNodes, {
        expandedNodeIds,
        onSelectNode: handleSelectNode,
        onToggleExpanded: handleToggleExpanded,
        selectedNodeId,
      }),
    [
      expandedNodeIds,
      handleSelectNode,
      handleToggleExpanded,
      selectedNodeId,
      taxonomyNodes,
    ]
  )
  const selectedNodeDetails = useMemo(() => {
    if (sidebarState?.mode !== "details") {
      return null
    }

    const selectedNode = nodesById.get(sidebarState.nodeId)

    if (
      !selectedNode ||
      !taxonomyGraph.nodes.some(
        (graphNode) => graphNode.id === sidebarState.nodeId
      )
    ) {
      return null
    }

    const selectedNodePath = deriveTaxonomyNodePath({
      nodeId: selectedNode.id,
      nodesById,
    })

    return {
      breadcrumbItems: createTaxonomyBreadcrumbItems(selectedNodePath),
      node: selectedNode,
    }
  }, [nodesById, sidebarState, taxonomyGraph.nodes])
  const createNodeDetails = useMemo(() => {
    if (sidebarState?.mode !== "create") {
      return null
    }

    const parentNode = nodesById.get(sidebarState.parentNodeId)

    if (
      !parentNode ||
      !taxonomyGraph.nodes.some(
        (graphNode) => graphNode.id === sidebarState.parentNodeId
      )
    ) {
      return null
    }

    return {
      initialValue: createEmptyTaxonomyNodeFormValue(parentNode.id),
      parentNode,
    }
  }, [nodesById, sidebarState, taxonomyGraph.nodes])
  const editNodeDetails = useMemo(() => {
    if (sidebarState?.mode !== "edit") {
      return null
    }

    const node = nodesById.get(sidebarState.nodeId)

    if (
      !node ||
      !taxonomyGraph.nodes.some((graphNode) => graphNode.id === node.id)
    ) {
      return null
    }

    return {
      initialValue: createTaxonomyNodeFormValueFromNode(node),
      node,
      parentLabel: node.parentId
        ? (nodesById.get(node.parentId)?.shortLabel ?? "")
        : "Root node",
      parentOptions: deriveTaxonomyNodeParentOptions({
        nodeId: node.id,
        nodes: taxonomyNodes,
      }),
    }
  }, [nodesById, sidebarState, taxonomyGraph.nodes, taxonomyNodes])
  const isTaxonomySidebarOpen =
    selectedNodeDetails !== null ||
    createNodeDetails !== null ||
    editNodeDetails !== null

  const handleSubmitCreateNode = useCallback(
    async (value: SanitizedTaxonomyNodeFormValue) => {
      if (loadState.status !== "loaded" || sidebarState?.mode !== "create") {
        return
      }

      setIsCreatingNode(true)
      setCreateNodeSubmitError(null)

      const creationResult = createTaxonomyNodeFromForm({
        ...(generateNodeId ? { generateNodeId } : {}),
        nodes: loadState.result.snapshot.nodes,
        parentId: sidebarState.parentNodeId,
        value,
      })

      if (creationResult.status === "invalid") {
        setCreateNodeSubmitError("Node creation could not be completed.")
        setIsCreatingNode(false)

        return
      }

      try {
        const savedSnapshot = await storage.saveSnapshot({
          ...loadState.result.snapshot,
          nodes: creationResult.nodes,
          updatedAt: new Date().toISOString(),
        })

        setLoadState((currentLoadState) =>
          currentLoadState.status === "loaded"
            ? {
                result: {
                  ...currentLoadState.result,
                  snapshot: savedSnapshot,
                },
                status: "loaded",
              }
            : currentLoadState
        )
        setExpandedNodeIds((currentExpandedNodeIds) => {
          const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

          if (creationResult.node.parentId) {
            nextExpandedNodeIds.add(creationResult.node.parentId)
          }

          return nextExpandedNodeIds
        })
        setSelectedNodeId(creationResult.node.id)
        setSidebarState({
          mode: "details",
          nodeId: creationResult.node.id,
        })
        setFocusedNodeId(creationResult.node.id)
        setWorkflowStatus(`Created node ${creationResult.node.shortLabel}.`)
      } catch {
        setCreateNodeSubmitError("Node creation could not be saved.")
      } finally {
        setIsCreatingNode(false)
      }
    },
    [generateNodeId, loadState, sidebarState, storage]
  )
  const handleSubmitUpdateNode = useCallback(
    async (value: SanitizedTaxonomyNodeFormValue) => {
      if (loadState.status !== "loaded" || sidebarState?.mode !== "edit") {
        return
      }

      setIsUpdatingNode(true)
      setUpdateNodeSubmitError(null)

      const updateResult = updateTaxonomyNodeFromForm({
        nodeId: sidebarState.nodeId,
        nodes: loadState.result.snapshot.nodes,
        value,
      })

      if (updateResult.status === "invalid") {
        setUpdateNodeSubmitError("Node modification could not be completed.")
        setIsUpdatingNode(false)

        return
      }

      try {
        const savedSnapshot = await storage.saveSnapshot({
          ...loadState.result.snapshot,
          nodes: updateResult.nodes,
          updatedAt: new Date().toISOString(),
        })
        const updatedNodesById = indexTaxonomyNodesById(updateResult.nodes)
        const updatedNodePath = deriveTaxonomyNodePath({
          nodeId: updateResult.node.id,
          nodesById: updatedNodesById,
        })

        setLoadState((currentLoadState) =>
          currentLoadState.status === "loaded"
            ? {
                result: {
                  ...currentLoadState.result,
                  snapshot: savedSnapshot,
                },
                status: "loaded",
              }
            : currentLoadState
        )
        setExpandedNodeIds((currentExpandedNodeIds) => {
          const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

          for (const pathNode of updatedNodePath) {
            nextExpandedNodeIds.add(pathNode.id)
          }

          return nextExpandedNodeIds
        })
        setSelectedNodeId(updateResult.node.id)
        setSidebarState({
          mode: "details",
          nodeId: updateResult.node.id,
        })
        setFocusedNodeId(updateResult.node.id)
        setWorkflowStatus(`Updated node ${updateResult.node.shortLabel}.`)
      } catch {
        setUpdateNodeSubmitError("Node modification could not be saved.")
      } finally {
        setIsUpdatingNode(false)
      }
    },
    [loadState, sidebarState, storage]
  )
  const handleDeleteNode = useCallback(
    async (nodeId: string) => {
      if (loadState.status !== "loaded") {
        return
      }

      const node = loadState.result.snapshot.nodes.find(
        (currentNode) => currentNode.id === nodeId
      )

      if (!node) {
        setWorkflowStatus("Node deletion could not be completed.")

        return
      }

      if (node.parentId === null) {
        setWorkflowStatus("The root node cannot be deleted.")

        return
      }

      if (!window.confirm(createTaxonomyNodeDeleteConfirmationMessage(node))) {
        return
      }

      const deletionResult = deleteTaxonomyNodeSubtree({
        nodeId,
        nodes: loadState.result.snapshot.nodes,
      })

      if (deletionResult.status === "invalid") {
        setWorkflowStatus(
          deletionResult.reason === "root-node"
            ? "The root node cannot be deleted."
            : "Node deletion could not be completed."
        )

        return
      }

      setIsDeletingNode(true)

      try {
        const savedSnapshot = await storage.saveSnapshot({
          ...loadState.result.snapshot,
          nodes: deletionResult.nodes,
          updatedAt: new Date().toISOString(),
        })
        const savedNodesById = indexTaxonomyNodesById(savedSnapshot.nodes)
        const parentNode = savedNodesById.get(deletionResult.parentNodeId)

        setLoadState((currentLoadState) =>
          currentLoadState.status === "loaded"
            ? {
                result: {
                  ...currentLoadState.result,
                  snapshot: savedSnapshot,
                },
                status: "loaded",
              }
            : currentLoadState
        )
        setExpandedNodeIds((currentExpandedNodeIds) => {
          const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

          for (const deletedNodeId of deletionResult.deletedNodeIds) {
            nextExpandedNodeIds.delete(deletedNodeId)
          }

          if (parentNode) {
            nextExpandedNodeIds.add(parentNode.id)
          }

          return nextExpandedNodeIds
        })

        if (parentNode) {
          setSelectedNodeId(parentNode.id)
          setSidebarState({
            mode: "details",
            nodeId: parentNode.id,
          })
          setFocusedNodeId(parentNode.id)
        } else {
          setSelectedNodeId(null)
          setSidebarState(null)
          setFocusedNodeId(null)
        }

        setIsSearchOpen(false)
        setSearchQuery("")
        setExpandedSearchResultNodeId(null)
        setCreateNodeSubmitError(null)
        setUpdateNodeSubmitError(null)
        setWorkflowStatus(`Deleted node ${deletionResult.node.shortLabel}.`)
      } catch {
        setWorkflowStatus("Node deletion could not be saved.")
      } finally {
        setIsDeletingNode(false)
      }
    },
    [loadState, storage]
  )
  const handleExportTaxonomyJson = useCallback(() => {
    if (loadState.status !== "loaded") {
      return
    }

    try {
      const bundle = createCanonicalTaxonomyBundleFromSnapshot(
        loadState.result.snapshot
      )

      startTaxonomyJsonDownload({
        filename: createTaxonomyJsonExportFilename(),
        json: stringifyCanonicalTaxonomyBundle(bundle),
      })
      setWorkflowStatus("Exported taxonomy JSON.")
    } catch {
      setWorkflowStatus("Taxonomy JSON export could not be completed.")
    }
  }, [loadState])
  const handleStartTaxonomyJsonImport = useCallback(() => {
    taxonomyJsonFileInputRef.current?.click()
  }, [])
  const handleImportTaxonomyJsonFile = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.currentTarget.files?.[0]

      event.currentTarget.value = ""

      if (!file || loadState.status !== "loaded") {
        return
      }

      setIsImportingTaxonomyJson(true)

      try {
        const importResult = parseCanonicalTaxonomyBundleJson(await file.text())

        if (importResult.status === "invalid") {
          setWorkflowStatus(
            "Taxonomy JSON import could not be completed. Choose a supported IAM Atlas taxonomy JSON file."
          )

          return
        }

        const importedSnapshot = createTaxonomySnapshotFromImportedBundle({
          bundle: importResult.bundle,
          currentSnapshot: loadState.result.snapshot,
        })
        let savedSnapshot: TaxonomySnapshot

        try {
          savedSnapshot = await storage.saveSnapshot(importedSnapshot)
        } catch {
          setWorkflowStatus("Taxonomy JSON import could not be saved.")

          return
        }

        setLoadState({
          result: {
            snapshot: savedSnapshot,
            status: "loaded-current",
          },
          status: "loaded",
        })
        setExpandedNodeIds(deriveExpandableTaxonomyNodeIds(savedSnapshot.nodes))
        setSelectedNodeId(null)
        setSidebarState(null)
        setFocusedNodeId(null)
        setIsSearchOpen(false)
        setSearchQuery("")
        setExpandedSearchResultNodeId(null)
        setCreateNodeSubmitError(null)
        setUpdateNodeSubmitError(null)
        setImportedTaxonomyFitRequestId(
          (currentRequestId) => currentRequestId + 1
        )
        setWorkflowStatus("Imported taxonomy JSON.")
      } catch {
        setWorkflowStatus(
          "Taxonomy JSON import could not be completed. Choose a supported IAM Atlas taxonomy JSON file."
        )
      } finally {
        setIsImportingTaxonomyJson(false)
      }
    },
    [loadState, storage]
  )

  useEffect(() => {
    onDetailsSidebarOpenChange?.(isTaxonomySidebarOpen)
  }, [isTaxonomySidebarOpen, onDetailsSidebarOpenChange])
  useEffect(() => {
    onSearchOpenChange?.(isSearchOpen)
  }, [isSearchOpen, onSearchOpenChange])
  useEffect(() => {
    if (!workflowStatus) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setWorkflowStatus(null)
    }, taxonomyWorkflowStatusTimeoutMs)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [workflowStatus])
  const searchControlStyle = useMemo(
    () =>
      getTaxonomySearchControlStyle({
        isTaxonomySidebarOpen,
        isSearchOpen,
      }),
    [isSearchOpen, isTaxonomySidebarOpen]
  )

  if (loadState.status === "loading") {
    return (
      <TaxonomyWorkspaceStatus role="status">
        Loading taxonomy data...
      </TaxonomyWorkspaceStatus>
    )
  }

  if (loadState.status === "error") {
    return (
      <TaxonomyWorkspaceStatus role="alert">
        Taxonomy data could not be loaded.
      </TaxonomyWorkspaceStatus>
    )
  }

  return (
    <section
      aria-label="Taxonomy workspace"
      className="relative flex min-h-svh w-full overflow-hidden bg-background text-foreground"
    >
      <h1 className="sr-only">Taxonomy</h1>

      <ReactFlowProvider>
        <div className="relative min-w-0 flex-1">
          <TaxonomyCanvas graph={taxonomyGraph} />
          <div className="absolute bottom-floating-control-offset left-[var(--taxonomy-floating-inline-offset)] z-10">
            <TaxonomyCanvasToolbar
              isImportExportDisabled={isImportingTaxonomyJson}
              onExportTaxonomyJson={handleExportTaxonomyJson}
              onImportTaxonomyJson={handleStartTaxonomyJsonImport}
            />
            <input
              ref={taxonomyJsonFileInputRef}
              accept="application/json,.json"
              aria-label="Import taxonomy JSON file"
              className="sr-only"
              onChange={handleImportTaxonomyJsonFile}
              tabIndex={-1}
              type="file"
            />
          </div>
          <div
            className={cn(
              "absolute right-[var(--taxonomy-search-control-right)] bottom-floating-control-offset z-20 transition-[right] duration-[250ms] ease-out motion-reduce:transition-none",
              isTaxonomySidebarOpen &&
                "md:right-[var(--taxonomy-floating-inline-offset)]"
            )}
            data-details-sidebar-state={
              isTaxonomySidebarOpen ? "open" : "closed"
            }
            data-search-state={isSearchOpen ? "open" : "collapsed"}
            style={searchControlStyle}
          >
            <TaxonomySearchControl
              expandedResultNodeId={expandedSearchResultNodeId}
              isOpen={isSearchOpen}
              onClose={handleCloseTaxonomySearch}
              onOpen={handleOpenTaxonomySearch}
              onQueryChange={handleSearchQueryChange}
              onSelectResult={handleSelectSearchResult}
              onToggleResultDetails={handleToggleSearchResultDetails}
              query={searchQuery}
              results={searchResults}
            />
          </div>
        </div>

        {selectedNodeDetails ? (
          <TaxonomySidebarFrame>
            <TaxonomyNodeDetailsSidebar
              breadcrumbItems={selectedNodeDetails.breadcrumbItems}
              canDeleteNode={
                selectedNodeDetails.node.parentId !== null && !isDeletingNode
              }
              node={selectedNodeDetails.node}
              onClose={handleCloseTaxonomySidebar}
              onCreateChildNode={handleOpenCreateChildNode}
              onDeleteNode={handleDeleteNode}
              onEditNode={handleOpenEditNode}
              onSelectBreadcrumbNode={handleRevealNodeDetails}
            />
          </TaxonomySidebarFrame>
        ) : null}

        {createNodeDetails ? (
          <TaxonomySidebarFrame>
            <TaxonomyNodeFormSidebar
              initialValue={createNodeDetails.initialValue}
              isSubmitting={isCreatingNode}
              key={createNodeDetails.parentNode.id}
              mode="create"
              onCancel={handleCancelCreateNode}
              onClose={handleCancelCreateNode}
              onSubmit={handleSubmitCreateNode}
              parentLabel={createNodeDetails.parentNode.shortLabel}
              submitError={createNodeSubmitError ?? undefined}
            />
          </TaxonomySidebarFrame>
        ) : null}

        {editNodeDetails ? (
          <TaxonomySidebarFrame>
            <TaxonomyNodeFormSidebar
              initialValue={editNodeDetails.initialValue}
              isSubmitting={isUpdatingNode}
              key={editNodeDetails.node.id}
              mode="edit"
              onCancel={handleCancelEditNode}
              onClose={handleCancelEditNode}
              onSubmit={handleSubmitUpdateNode}
              parentLabel={editNodeDetails.parentLabel}
              parentOptions={editNodeDetails.parentOptions}
              submitError={updateNodeSubmitError ?? undefined}
            />
          </TaxonomySidebarFrame>
        ) : null}

        {workflowStatus ? (
          <div
            className="absolute top-4 left-1/2 z-40 -translate-x-1/2 rounded-sm border border-border bg-popover px-4 py-2 text-sm text-popover-foreground shadow-floating-control"
            role="status"
          >
            {workflowStatus}
          </div>
        ) : null}

        <TaxonomyFocusedNodeViewport
          nodeId={focusedNodeId}
          onFocusComplete={handleFocusedNodeViewportComplete}
        />
        <TaxonomyImportedSnapshotViewportFit
          requestId={importedTaxonomyFitRequestId}
        />
      </ReactFlowProvider>
    </section>
  )
}
