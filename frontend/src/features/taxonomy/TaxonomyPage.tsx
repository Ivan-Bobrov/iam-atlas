import { useCallback, useMemo, useState } from "react"
import { ReactFlowProvider } from "@xyflow/react"

import { TaxonomyCanvas } from "@/features/taxonomy/components/TaxonomyCanvas"
import { TaxonomyCanvasToolbar } from "@/features/taxonomy/components/TaxonomyCanvasToolbar"
import { TaxonomyNodeDetailsSidebar } from "@/features/taxonomy/components/TaxonomyNodeDetailsSidebar"
import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"
import {
  deriveTaxonomyNodeBreadcrumbLabels,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"

export function TaxonomyPage() {
  const [expandedNodeIds, setExpandedNodeIds] = useState<ReadonlySet<string>>(
    () => deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes)
  )
  const [selectedNodeId, setSelectedNodeId] = useState<null | string>(null)
  const nodesById = useMemo(
    () => indexTaxonomyNodesById(initialTaxonomyNodes),
    []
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
      deriveTaxonomyGraph(initialTaxonomyNodes, {
        expandedNodeIds,
        onSelectNode: handleSelectNode,
        onToggleExpanded: handleToggleExpanded,
        selectedNodeId,
      }),
    [expandedNodeIds, handleSelectNode, handleToggleExpanded, selectedNodeId]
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
