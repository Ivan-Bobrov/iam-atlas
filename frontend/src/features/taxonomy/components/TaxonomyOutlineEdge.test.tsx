import { render } from "@testing-library/react"
import { Position, type EdgeProps } from "@xyflow/react"
import { describe, expect, it } from "vitest"

import { TaxonomyOutlineEdge } from "./TaxonomyOutlineEdge"

import {
  TAXONOMY_EDGE_TYPE,
  type TaxonomyGraphEdge,
} from "@/features/taxonomy/graph/taxonomy-graph"

function getRenderedPath(container: HTMLElement, selector: string) {
  const path = container.querySelector(selector)

  if (!path) {
    throw new Error(`Expected ${selector} to be rendered.`)
  }

  return path
}

describe("TaxonomyOutlineEdge", () => {
  it("renders a parent-side trunk and child stub through BaseEdge", () => {
    const edgeProps = {
      id: "parent->child",
      interactionWidth: 36,
      source: "parent",
      sourcePosition: Position.Bottom,
      sourceX: 0,
      sourceY: 25,
      style: {
        opacity: 0.5,
        stroke: "var(--primary)",
        strokeWidth: "var(--taxonomy-connector-stroke)",
      },
      target: "child",
      targetPosition: Position.Right,
      targetX: -140,
      targetY: 125,
      type: TAXONOMY_EDGE_TYPE,
    } satisfies EdgeProps<TaxonomyGraphEdge>

    const { container } = render(
      <svg>
        <TaxonomyOutlineEdge {...edgeProps} />
      </svg>
    )

    const edgePath = getRenderedPath(container, ".react-flow__edge-path")
    const interactionPath = getRenderedPath(
      container,
      ".react-flow__edge-interaction"
    )

    expect(edgePath).toHaveAttribute("d", "M 0 25 V 125 H -140")
    expect(edgePath).toHaveAttribute("id", "parent->child")
    expect(edgePath.getAttribute("style")).toContain("opacity: 0.5")
    expect(edgePath.getAttribute("style")).toContain("stroke: var(--primary)")
    expect(edgePath.getAttribute("style")).toContain(
      "stroke-width: var(--taxonomy-connector-stroke)"
    )
    expect(interactionPath).toHaveAttribute("d", "M 0 25 V 125 H -140")
    expect(interactionPath).toHaveAttribute("stroke-width", "36")
    expect(interactionPath).toHaveAttribute("stroke-opacity", "0")
  })
})
