import { useCallback, useEffect, useMemo, useState } from "react"
import { ReactFlowProvider } from "@xyflow/react"

import { TaxonomyCanvas } from "@/features/taxonomy/components/TaxonomyCanvas"
import { TaxonomyCanvasToolbar } from "@/features/taxonomy/components/TaxonomyCanvasToolbar"
import { TaxonomyNodeDetailsSidebar } from "@/features/taxonomy/components/TaxonomyNodeDetailsSidebar"
import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"
import {
  deriveTaxonomyNodeBreadcrumbLabels,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import { indexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import { showOutdatedCanonicalSnapshotAlertOnce } from "@/features/taxonomy/storage/outdated-canonical-snapshot-alert"
import type {
  TaxonomyLoadSnapshotResult,
  TaxonomyStorage,
} from "@/features/taxonomy/storage/taxonomy-storage"

type TaxonomyPageProps = {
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

export function TaxonomyPage({
  storage = indexedDbTaxonomyStorage,
}: TaxonomyPageProps) {
  const [loadState, setLoadState] = useState<TaxonomyPageLoadState>({
    status: "loading",
  })
  const [expandedNodeIds, setExpandedNodeIds] = useState<ReadonlySet<string>>(
    () => new Set()
  )
  const [selectedNodeId, setSelectedNodeId] = useState<null | string>(null)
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
  const handleSelectNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId)
  }, [])
  const handleCloseNodeDetails = useCallback(() => {
    setSelectedNodeId(null)
  }, [])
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
          <div className="absolute bottom-floating-control-offset left-1 z-10 min-[410px]:left-4 sm:left-6">
            <TaxonomyCanvasToolbar />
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
      </ReactFlowProvider>
    </section>
  )
}
