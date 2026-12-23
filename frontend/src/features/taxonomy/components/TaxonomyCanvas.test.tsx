import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyCanvas } from "./TaxonomyCanvas"
import {
  TAXONOMY_CANVAS_FIT_VIEW_MAX_ZOOM,
  TAXONOMY_CANVAS_MAX_ZOOM,
  TAXONOMY_CANVAS_MIN_ZOOM,
} from "./taxonomy-canvas-viewport"

import {
  TAXONOMY_EDGE_TYPE,
  type TaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"

vi.mock("@xyflow/react", async () => {
  const { createReactFlowTestModule } =
    await import("@test/vitest/mocks/react-flow")

  return createReactFlowTestModule()
})

describe("TaxonomyCanvas", () => {
  const graph: TaxonomyGraph = {
    edges: [],
    nodes: [],
  }

  it("configures React Flow viewport bounds and initial fit view", () => {
    render(<TaxonomyCanvas graph={graph} />)

    const reactFlowCanvas = screen.getByTestId("react-flow")

    expect(reactFlowCanvas).toHaveAttribute(
      "data-min-zoom",
      String(TAXONOMY_CANVAS_MIN_ZOOM)
    )
    expect(reactFlowCanvas).toHaveAttribute(
      "data-max-zoom",
      String(TAXONOMY_CANVAS_MAX_ZOOM)
    )
    expect(reactFlowCanvas).toHaveAttribute("data-fit-view", "true")
    expect(reactFlowCanvas).toHaveAttribute(
      "data-fit-view-max-zoom",
      String(TAXONOMY_CANVAS_FIT_VIEW_MAX_ZOOM)
    )
    expect(reactFlowCanvas).toHaveAttribute("data-edge-type-count", "1")
    expect(reactFlowCanvas).toHaveAttribute(
      "data-edge-types",
      TAXONOMY_EDGE_TYPE
    )
  })
})
