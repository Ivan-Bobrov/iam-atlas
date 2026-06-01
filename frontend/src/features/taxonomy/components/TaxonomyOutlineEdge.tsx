import { BaseEdge, type EdgeProps } from "@xyflow/react"

import type { TaxonomyGraphEdge } from "@/features/taxonomy/graph/taxonomy-graph"

export function TaxonomyOutlineEdge({
  id,
  interactionWidth,
  markerEnd,
  markerStart,
  sourceX,
  sourceY,
  style,
  targetX,
  targetY,
}: EdgeProps<TaxonomyGraphEdge>) {
  const edgePath = `M ${sourceX} ${sourceY} V ${targetY} H ${targetX}`

  const optionalBaseEdgeProps = {
    ...(interactionWidth !== undefined ? { interactionWidth } : {}),
    ...(markerEnd !== undefined ? { markerEnd } : {}),
    ...(markerStart !== undefined ? { markerStart } : {}),
    ...(style !== undefined ? { style } : {}),
  }

  return <BaseEdge id={id} path={edgePath} {...optionalBaseEdgeProps} />
}
