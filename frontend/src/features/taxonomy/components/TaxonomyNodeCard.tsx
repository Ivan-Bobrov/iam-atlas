import type { MouseEvent, PointerEvent } from "react"
import { Handle, Position, type NodeProps } from "@xyflow/react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { TaxonomyGraphNode } from "@/features/taxonomy/graph/taxonomy-graph"

export function TaxonomyNodeCard({ data }: NodeProps<TaxonomyGraphNode>) {
  const ExpandCollapseIcon = data.isExpanded ? Minus : Plus
  const expandCollapseLabel = `${data.isExpanded ? "Collapse" : "Expand"} ${data.shortLabel}`

  function handleToggleExpanded(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    data.onToggleExpanded?.(data.nodeId)
  }

  function handleTogglePointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.stopPropagation()
  }

  return (
    <div
      className="relative flex h-taxonomy-node-height w-taxonomy-node-width items-center justify-center rounded-lg bg-primary p-2 text-center text-sm leading-5 font-medium text-primary-foreground"
      title={data.fullLabel}
    >
      <Handle
        className="pointer-events-none opacity-0"
        isConnectable={false}
        position={Position.Top}
        type="target"
      />
      <span className="max-w-full break-words">{data.shortLabel}</span>
      {data.hasChildren ? (
        <Button
          aria-expanded={data.isExpanded}
          aria-label={expandCollapseLabel}
          className="!pointer-events-auto absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full"
          onClick={handleToggleExpanded}
          onPointerDown={handleTogglePointerDown}
          size="icon-xs"
          type="button"
          variant="secondary"
        >
          <ExpandCollapseIcon aria-hidden="true" data-icon="inline-start" />
        </Button>
      ) : null}
      <Handle
        className="pointer-events-none opacity-0"
        isConnectable={false}
        position={Position.Bottom}
        type="source"
      />
    </div>
  )
}
