import type { MouseEvent, PointerEvent } from "react"
import { Handle, Position, type NodeProps } from "@xyflow/react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  TAXONOMY_TARGET_HANDLE_ID_LEFT,
  TAXONOMY_TARGET_HANDLE_ID_RIGHT,
  type TaxonomyGraphNode,
} from "@/features/taxonomy/graph/taxonomy-graph"
import { cn } from "@/lib/utils"

export function TaxonomyNodeCard({ data }: NodeProps<TaxonomyGraphNode>) {
  const ExpandCollapseIcon = data.isExpanded ? Minus : Plus
  const expandCollapseLabel = `${data.isExpanded ? "Collapse" : "Expand"} ${data.shortLabel}`
  const selectLabel = `Select ${data.fullLabel}`

  function handleSelectNode() {
    data.onSelectNode?.(data.nodeId)
  }

  function handleToggleExpanded(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation()
    data.onToggleExpanded?.(data.nodeId)
  }

  function handleTogglePointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.stopPropagation()
  }

  return (
    <div
      className="relative h-taxonomy-node-height w-taxonomy-node-width"
      title={data.fullLabel}
    >
      <Handle
        className="pointer-events-none opacity-0"
        id={TAXONOMY_TARGET_HANDLE_ID_LEFT}
        isConnectable={false}
        position={Position.Left}
        type="target"
      />
      <Handle
        className="pointer-events-none opacity-0"
        id={TAXONOMY_TARGET_HANDLE_ID_RIGHT}
        isConnectable={false}
        position={Position.Right}
        type="target"
      />
      <button
        aria-label={selectLabel}
        aria-pressed={data.visualState === "selected"}
        className={cn(
          "nodrag nopan nowheel !pointer-events-auto flex size-full items-center justify-center rounded-lg bg-primary p-2 text-center text-sm leading-5 font-medium text-primary-foreground transition-[box-shadow,opacity] outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
          data.visualState === "selected" &&
            "shadow-taxonomy-node-selected ring-2 ring-primary/25",
          data.visualState === "dimmed" && "opacity-20"
        )}
        data-visual-state={data.visualState}
        onClick={handleSelectNode}
        type="button"
      >
        <span className="max-w-full break-words">{data.shortLabel}</span>
      </button>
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
