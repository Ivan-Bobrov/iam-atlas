import { useCallback, useMemo, useState } from "react"
import { ReactFlowProvider } from "@xyflow/react"

import { TaxonomyCanvas } from "@/features/taxonomy/components/TaxonomyCanvas"
import { TaxonomyCanvasToolbar } from "@/features/taxonomy/components/TaxonomyCanvasToolbar"
import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"

export function TaxonomyPage() {
  const [expandedNodeIds, setExpandedNodeIds] = useState<ReadonlySet<string>>(
    () => deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes)
  )
  const handleToggleExpanded = useCallback((nodeId: string) => {
    setExpandedNodeIds((currentExpandedNodeIds) => {
      const nextExpandedNodeIds = new Set(currentExpandedNodeIds)

      if (nextExpandedNodeIds.has(nodeId)) {
        nextExpandedNodeIds.delete(nodeId)
      } else {
        nextExpandedNodeIds.add(nodeId)
      }

      return nextExpandedNodeIds
    })
  }, [])
  const taxonomyGraph = useMemo(
    () =>
      deriveTaxonomyGraph(
        initialTaxonomyNodes,
        expandedNodeIds,
        handleToggleExpanded
      ),
    [expandedNodeIds, handleToggleExpanded]
  )

  return (
    <section
      aria-label="Taxonomy workspace"
      className="relative flex min-h-svh w-full flex-col overflow-hidden bg-background text-foreground"
    >
      <h1 className="sr-only">Taxonomy</h1>

      <ReactFlowProvider>
        <TaxonomyCanvas graph={taxonomyGraph} />
        <div className="absolute bottom-floating-control-offset left-1 z-10 min-[410px]:left-4 sm:left-6">
          <TaxonomyCanvasToolbar />
        </div>
      </ReactFlowProvider>
    </section>
  )
}
