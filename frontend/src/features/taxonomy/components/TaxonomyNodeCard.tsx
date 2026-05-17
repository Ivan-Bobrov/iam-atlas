import type { NodeProps } from "@xyflow/react"

import type { TaxonomyGraphNode } from "@/features/taxonomy/graph/taxonomy-graph"

export function TaxonomyNodeCard({ data }: NodeProps<TaxonomyGraphNode>) {
  return (
    <div
      className="flex h-taxonomy-node-height w-taxonomy-node-width items-center justify-center rounded-lg bg-primary p-2 text-center text-sm leading-5 font-medium text-primary-foreground"
      title={data.fullLabel}
    >
      <span className="max-w-full break-words">{data.shortLabel}</span>
    </div>
  )
}
