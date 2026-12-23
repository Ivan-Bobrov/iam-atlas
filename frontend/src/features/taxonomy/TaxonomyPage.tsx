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

import { CreditLine } from "@/components/CreditLine"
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
  deriveInitialExpandedTaxonomyNodeIds,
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
  listTaxonomyNodeFormErrorMessages,
  updateTaxonomyNodeFromForm,
  type SanitizedTaxonomyNodeFormValue,
  type TaxonomyNodeFormErrors,
} from "@/features/taxonomy/model/taxonomy-node-create"
import { deleteTaxonomyNodeSubtree } from "@/features/taxonomy/model/taxonomy-node-delete"
import { createTaxonomyBreadcrumbItems } from "@/features/taxonomy/model/taxonomy-path"
import { searchTaxonomyNodes } from "@/features/taxonomy/search/taxonomy-search"
import { indexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import { showOutdatedCanonicalSnapshotAlertOnce } from "@/features/taxonomy/storage/outdated-canonical-snapshot-alert"
import {
  TaxonomySnapshotWriteConflictError,
  type TaxonomyLoadSnapshotResult,
  type TaxonomyLoadSnapshotStatus,
  type TaxonomySnapshot,
  type TaxonomyStorage,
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

type TaxonomyMutationKind = "create" | "delete" | "import" | "update"

type TaxonomyMutationCommand = (
  snapshot: TaxonomySnapshot
) => Promise<void> | void

const emptyTaxonomyNodes: readonly TaxonomyNode[] = []
const taxonomyWorkflowStatusTimeoutMs = 4_000
const taxonomyInvalidImportMessage =
  "Taxonomy JSON import could not be completed. Choose a supported IAM Atlas taxonomy JSON file."
const taxonomyMutationFailureMessage = "Taxonomy update could not be completed."
const taxonomyStaleWriteMessage =
  "Taxonomy changed before this update could be saved. Review the latest taxonomy and try again."

function createValidationFailureMessage(
  summary: string,
  errors: TaxonomyNodeFormErrors
) {
  return [summary, ...listTaxonomyNodeFormErrorMessages(errors)].join(" ")
}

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

function isTaxonomySnapshotWriteConflict(error: unknown) {
  return error instanceof TaxonomySnapshotWriteConflictError
}

function saveTaxonomyMutationSnapshot({
  currentSnapshot,
  nextSnapshot,
  storage,
}: {
  currentSnapshot: TaxonomySnapshot
  nextSnapshot: TaxonomySnapshot
  storage: TaxonomyStorage
}) {
  return storage.saveSnapshot(nextSnapshot, {
    expectedNodesFingerprint: currentSnapshot.nodesFingerprint,
  })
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
  const [createNodeSubmitError, setCreateNodeSubmitError] = useState<
    null | string
  >(null)
  const [updateNodeSubmitError, setUpdateNodeSubmitError] = useState<
    null | string
  >(null)
  const [activeTaxonomyMutation, setActiveTaxonomyMutation] =
    useState<null | TaxonomyMutationKind>(null)
  const [importedTaxonomyFitRequestId, setImportedTaxonomyFitRequestId] =
    useState(0)
  const [workflowStatus, setWorkflowStatus] = useState<null | string>(null)
  const taxonomyJsonFileInputRef = useRef<HTMLInputElement>(null)
  const latestSnapshotRef = useRef<null | TaxonomySnapshot>(null)
  const taxonomyMutationQueueRef = useRef<Promise<void>>(Promise.resolve())
  useEffect(() => {
    let isCurrentLoad = true

    latestSnapshotRef.current = null

    storage
      .loadSnapshot()
      .then((result) => {
        if (!isCurrentLoad) {
          return
        }

        latestSnapshotRef.current = result.snapshot
        setExpandedNodeIds(
          deriveInitialExpandedTaxonomyNodeIds(result.snapshot.nodes)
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

        latestSnapshotRef.current = null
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
  const isTaxonomyMutationPending = activeTaxonomyMutation !== null
  const commitTaxonomySnapshot = useCallback(
    ({
      snapshot,
      status,
    }: {
      snapshot: TaxonomySnapshot
      status?: TaxonomyLoadSnapshotStatus
    }) => {
      latestSnapshotRef.current = snapshot
      setLoadState((currentLoadState) =>
        currentLoadState.status === "loaded"
          ? {
              result: {
                ...currentLoadState.result,
                ...(status === undefined ? {} : { status }),
                snapshot,
              },
              status: "loaded",
            }
          : currentLoadState
      )
    },
    []
  )
  const enqueueTaxonomyMutation = useCallback(
    (kind: TaxonomyMutationKind, command: TaxonomyMutationCommand) => {
      const queuedMutation = taxonomyMutationQueueRef.current
        .catch(() => {})
        .then(async () => {
          const currentSnapshot = latestSnapshotRef.current

          if (!currentSnapshot) {
            return
          }

          setActiveTaxonomyMutation(kind)

          try {
            await command(currentSnapshot)
          } catch {
            setWorkflowStatus(taxonomyMutationFailureMessage)
          } finally {
            setActiveTaxonomyMutation(null)
          }
        })

      taxonomyMutationQueueRef.current = queuedMutation.catch(() => {})

      return queuedMutation
    },
    []
  )

  const handleSubmitCreateNode = useCallback(
    async (value: SanitizedTaxonomyNodeFormValue) => {
      if (loadState.status !== "loaded" || sidebarState?.mode !== "create") {
        return
      }

      setCreateNodeSubmitError(null)

      void enqueueTaxonomyMutation("create", async (currentSnapshot) => {
        const creationResult = createTaxonomyNodeFromForm({
          ...(generateNodeId ? { generateNodeId } : {}),
          nodes: currentSnapshot.nodes,
          parentId: sidebarState.parentNodeId,
          value,
        })

        if (creationResult.status === "invalid") {
          setCreateNodeSubmitError(
            createValidationFailureMessage(
              "Node creation could not be completed.",
              creationResult.errors
            )
          )

          return
        }

        try {
          const savedSnapshot = await saveTaxonomyMutationSnapshot({
            currentSnapshot,
            nextSnapshot: {
              ...currentSnapshot,
              nodes: creationResult.nodes,
              updatedAt: new Date().toISOString(),
            },
            storage,
          })

          commitTaxonomySnapshot({ snapshot: savedSnapshot })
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
        } catch (error) {
          if (isTaxonomySnapshotWriteConflict(error)) {
            setWorkflowStatus(taxonomyStaleWriteMessage)

            return
          }

          setCreateNodeSubmitError("Node creation could not be saved.")
        }
      })
    },
    [
      commitTaxonomySnapshot,
      enqueueTaxonomyMutation,
      generateNodeId,
      loadState.status,
      sidebarState,
      storage,
    ]
  )
  const handleSubmitUpdateNode = useCallback(
    async (value: SanitizedTaxonomyNodeFormValue) => {
      if (loadState.status !== "loaded" || sidebarState?.mode !== "edit") {
        return
      }

      setUpdateNodeSubmitError(null)

      void enqueueTaxonomyMutation("update", async (currentSnapshot) => {
        const updateResult = updateTaxonomyNodeFromForm({
          nodeId: sidebarState.nodeId,
          nodes: currentSnapshot.nodes,
          value,
        })

        if (updateResult.status === "invalid") {
          setUpdateNodeSubmitError(
            createValidationFailureMessage(
              "Node modification could not be completed.",
              updateResult.errors
            )
          )

          return
        }

        try {
          const savedSnapshot = await saveTaxonomyMutationSnapshot({
            currentSnapshot,
            nextSnapshot: {
              ...currentSnapshot,
              nodes: updateResult.nodes,
              updatedAt: new Date().toISOString(),
            },
            storage,
          })
          const savedNodesById = indexTaxonomyNodesById(savedSnapshot.nodes)
          const updatedNodePath = deriveTaxonomyNodePath({
            nodeId: updateResult.node.id,
            nodesById: savedNodesById,
          })

          commitTaxonomySnapshot({ snapshot: savedSnapshot })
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
        } catch (error) {
          if (isTaxonomySnapshotWriteConflict(error)) {
            setWorkflowStatus(taxonomyStaleWriteMessage)

            return
          }

          setUpdateNodeSubmitError("Node modification could not be saved.")
        }
      })
    },
    [
      commitTaxonomySnapshot,
      enqueueTaxonomyMutation,
      loadState.status,
      sidebarState,
      storage,
    ]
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

      void enqueueTaxonomyMutation("delete", async (currentSnapshot) => {
        const deletionResult = deleteTaxonomyNodeSubtree({
          nodeId,
          nodes: currentSnapshot.nodes,
        })

        if (deletionResult.status === "invalid") {
          setWorkflowStatus(
            deletionResult.reason === "root-node"
              ? "The root node cannot be deleted."
              : "Node deletion could not be completed."
          )

          return
        }

        try {
          const savedSnapshot = await saveTaxonomyMutationSnapshot({
            currentSnapshot,
            nextSnapshot: {
              ...currentSnapshot,
              nodes: deletionResult.nodes,
              updatedAt: new Date().toISOString(),
            },
            storage,
          })
          const savedNodesById = indexTaxonomyNodesById(savedSnapshot.nodes)
          const parentNode = savedNodesById.get(deletionResult.parentNodeId)

          commitTaxonomySnapshot({ snapshot: savedSnapshot })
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
        } catch (error) {
          setWorkflowStatus(
            isTaxonomySnapshotWriteConflict(error)
              ? taxonomyStaleWriteMessage
              : "Node deletion could not be saved."
          )
        }
      })
    },
    [commitTaxonomySnapshot, enqueueTaxonomyMutation, loadState, storage]
  )
  const handleExportTaxonomyJson = useCallback(() => {
    if (loadState.status !== "loaded" || isTaxonomyMutationPending) {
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
  }, [isTaxonomyMutationPending, loadState])
  const handleStartTaxonomyJsonImport = useCallback(() => {
    if (isTaxonomyMutationPending) {
      return
    }

    taxonomyJsonFileInputRef.current?.click()
  }, [isTaxonomyMutationPending])
  const handleImportTaxonomyJsonFile = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.currentTarget.files?.[0]

      event.currentTarget.value = ""

      if (!file || loadState.status !== "loaded" || isTaxonomyMutationPending) {
        return
      }

      void enqueueTaxonomyMutation("import", async (currentSnapshot) => {
        let importResult: ReturnType<typeof parseCanonicalTaxonomyBundleJson>

        try {
          importResult = parseCanonicalTaxonomyBundleJson(await file.text())
        } catch {
          setWorkflowStatus(taxonomyInvalidImportMessage)

          return
        }

        if (importResult.status === "invalid") {
          setWorkflowStatus(taxonomyInvalidImportMessage)

          return
        }

        const importedSnapshot = createTaxonomySnapshotFromImportedBundle({
          bundle: importResult.bundle,
          currentSnapshot,
        })

        try {
          const savedSnapshot = await saveTaxonomyMutationSnapshot({
            currentSnapshot,
            nextSnapshot: importedSnapshot,
            storage,
          })

          commitTaxonomySnapshot({
            snapshot: savedSnapshot,
            status: "loaded-current",
          })
          setExpandedNodeIds(
            deriveInitialExpandedTaxonomyNodeIds(savedSnapshot.nodes)
          )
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
        } catch (error) {
          setWorkflowStatus(
            isTaxonomySnapshotWriteConflict(error)
              ? taxonomyStaleWriteMessage
              : "Taxonomy JSON import could not be saved."
          )

          return
        }
      })
    },
    [
      commitTaxonomySnapshot,
      enqueueTaxonomyMutation,
      isTaxonomyMutationPending,
      loadState.status,
      storage,
    ]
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
              isImportExportDisabled={isTaxonomyMutationPending}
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
          <CreditLine className="absolute bottom-0.5 left-[var(--taxonomy-floating-inline-offset)] z-10 text-[min(0.6875rem,3.2vw)]/4 whitespace-nowrap" />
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
                selectedNodeDetails.node.parentId !== null &&
                !isTaxonomyMutationPending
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
              isSubmitting={isTaxonomyMutationPending}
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
              isSubmitting={isTaxonomyMutationPending}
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
