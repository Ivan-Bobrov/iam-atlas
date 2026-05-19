import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react"
import { ReactFlowProvider, useReactFlow } from "@xyflow/react"

import { TaxonomyCanvas } from "@/features/taxonomy/components/TaxonomyCanvas"
import { TaxonomyCanvasToolbar } from "@/features/taxonomy/components/TaxonomyCanvasToolbar"
import { TaxonomyNodeDetailsSidebar } from "@/features/taxonomy/components/TaxonomyNodeDetailsSidebar"
import { TaxonomySearchControl } from "@/features/taxonomy/components/TaxonomySearchControl"
import { taxonomyFitViewOptions } from "@/features/taxonomy/components/taxonomy-canvas-viewport"
import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"
import {
  deriveTaxonomyNodeBreadcrumbLabels,
  deriveTaxonomyNodePath,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import { searchTaxonomyNodes } from "@/features/taxonomy/search/taxonomy-search"
import { indexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import { showOutdatedCanonicalSnapshotAlertOnce } from "@/features/taxonomy/storage/outdated-canonical-snapshot-alert"
import type {
  TaxonomyLoadSnapshotResult,
  TaxonomyStorage,
} from "@/features/taxonomy/storage/taxonomy-storage"
import { cn } from "@/lib/utils"

type TaxonomyPageProps = {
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

const emptyTaxonomyNodes: readonly TaxonomyNode[] = []

function getTaxonomySearchControlStyle({
  isDetailsSidebarOpen,
  isSearchOpen,
}: {
  isDetailsSidebarOpen: boolean
  isSearchOpen: boolean
}) {
  return {
    "--taxonomy-search-active-width": isSearchOpen
      ? "var(--taxonomy-search-width)"
      : "var(--taxonomy-search-collapsed-width)",
    "--taxonomy-search-sidebar-offset": isDetailsSidebarOpen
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

export function TaxonomyPage({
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
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedSearchResultNodeId, setExpandedSearchResultNodeId] = useState<
    null | string
  >(null)
  const [focusedSearchResultNodeId, setFocusedSearchResultNodeId] = useState<
    null | string
  >(null)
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
  }, [])
  const handleCloseNodeDetails = useCallback(() => {
    setSelectedNodeId(null)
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
  const handleSearchResultViewportFocused = useCallback(() => {
    setFocusedSearchResultNodeId(null)
  }, [])
  const handleSelectSearchResult = useCallback(
    (nodeId: string) => {
      const nodePath = deriveTaxonomyNodePath({ nodeId, nodesById })

      setExpandedNodeIds((currentExpandedNodeIds) => {
        const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

        for (const ancestorNode of nodePath.slice(0, -1)) {
          nextExpandedNodeIds.add(ancestorNode.id)
        }

        return nextExpandedNodeIds
      })
      setSelectedNodeId(nodeId)
      setFocusedSearchResultNodeId(nodeId)
      setIsSearchOpen(false)
      setSearchQuery("")
      setExpandedSearchResultNodeId(null)
    },
    [nodesById]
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

      if (isCollapsing) {
        setSelectedNodeId((currentSelectedNodeId) => {
          if (
            currentSelectedNodeId &&
            currentSelectedNodeId !== nodeId &&
            isTaxonomyNodeAncestor({
              ancestorNodeId: nodeId,
              descendantNodeId: currentSelectedNodeId,
              nodesById,
            })
          ) {
            return null
          }

          return currentSelectedNodeId
        })
      }
    },
    [expandedNodeIds, nodesById]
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
    if (!selectedNodeId) {
      return null
    }

    const selectedNode = nodesById.get(selectedNodeId)

    if (
      !selectedNode ||
      !taxonomyGraph.nodes.some((graphNode) => graphNode.id === selectedNodeId)
    ) {
      return null
    }

    return {
      breadcrumbLabels: deriveTaxonomyNodeBreadcrumbLabels({
        nodeId: selectedNode.id,
        nodesById,
      }),
      node: selectedNode,
    }
  }, [nodesById, selectedNodeId, taxonomyGraph.nodes])
  const isDetailsSidebarOpen = selectedNodeDetails !== null

  useEffect(() => {
    onDetailsSidebarOpenChange?.(isDetailsSidebarOpen)
  }, [isDetailsSidebarOpen, onDetailsSidebarOpenChange])
  useEffect(() => {
    onSearchOpenChange?.(isSearchOpen)
  }, [isSearchOpen, onSearchOpenChange])
  const searchControlStyle = useMemo(
    () =>
      getTaxonomySearchControlStyle({
        isDetailsSidebarOpen,
        isSearchOpen,
      }),
    [isDetailsSidebarOpen, isSearchOpen]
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
            <TaxonomyCanvasToolbar />
          </div>
          <div
            className={cn(
              "absolute right-[var(--taxonomy-search-control-right)] bottom-floating-control-offset z-20 transition-[right] duration-[250ms] ease-out motion-reduce:transition-none",
              isDetailsSidebarOpen &&
                "md:right-[var(--taxonomy-floating-inline-offset)]"
            )}
            data-details-sidebar-state={
              isDetailsSidebarOpen ? "open" : "closed"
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
          <div className="absolute inset-y-0 right-0 z-30 w-full max-w-taxonomy-sidebar-width bg-background shadow-navigation md:relative md:z-auto md:w-taxonomy-sidebar-width md:max-w-none md:shadow-none">
            <TaxonomyNodeDetailsSidebar
              breadcrumbLabels={selectedNodeDetails.breadcrumbLabels}
              node={selectedNodeDetails.node}
              onClose={handleCloseNodeDetails}
            />
          </div>
        ) : null}

        <TaxonomyFocusedNodeViewport
          nodeId={focusedSearchResultNodeId}
          onFocusComplete={handleSearchResultViewportFocused}
        />
      </ReactFlowProvider>
    </section>
  )
}
