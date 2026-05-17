import { ReactFlowProvider } from "@xyflow/react"

import { TaxonomyCanvas } from "@/features/taxonomy/components/TaxonomyCanvas"
import { TaxonomyCanvasToolbar } from "@/features/taxonomy/components/TaxonomyCanvasToolbar"
import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import { deriveTaxonomyGraph } from "@/features/taxonomy/graph/taxonomy-graph"

const initialTaxonomyGraph = deriveTaxonomyGraph(initialTaxonomyNodes)

export function TaxonomyPage() {
  return (
    <section
      aria-label="Taxonomy workspace"
      className="relative flex min-h-svh w-full flex-col overflow-hidden bg-background text-foreground"
    >
      <h1 className="sr-only">Taxonomy</h1>

      <ReactFlowProvider>
        <TaxonomyCanvas graph={initialTaxonomyGraph} />
        <div className="absolute bottom-floating-control-offset left-1 z-10 min-[410px]:left-4 sm:left-6">
          <TaxonomyCanvasToolbar />
        </div>
      </ReactFlowProvider>
    </section>
  )
}
