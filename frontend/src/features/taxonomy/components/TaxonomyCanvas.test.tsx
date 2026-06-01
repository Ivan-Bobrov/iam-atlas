import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyCanvas } from "./TaxonomyCanvas"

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

    expect(reactFlowCanvas).toHaveAttribute("data-min-zoom", "0.05")
    expect(reactFlowCanvas).toHaveAttribute("data-max-zoom", "1.8")
    expect(reactFlowCanvas).toHaveAttribute("data-fit-view", "true")
    expect(reactFlowCanvas).toHaveAttribute("data-fit-view-max-zoom", "1")
    expect(reactFlowCanvas).toHaveAttribute("data-fit-view-padding", "0.45")
    expect(reactFlowCanvas).toHaveAttribute("data-edge-type-count", "1")
    expect(reactFlowCanvas).toHaveAttribute(
      "data-edge-types",
      TAXONOMY_EDGE_TYPE
    )
  })
})
