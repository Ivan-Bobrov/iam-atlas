import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { TaxonomyPage } from "./TaxonomyPage"

import { queryPrimaryNavigation } from "@/test/app-navigation"
import { reactFlowActions } from "@/test/react-flow"
import {
  getTaxonomyCanvasToolbar,
  getTaxonomyCanvasToolbarButtons,
} from "@/test/taxonomy-canvas-toolbar"

vi.mock("@xyflow/react", async () => {
  const { createReactFlowTestModule } = await import("@/test/react-flow")

  return createReactFlowTestModule()
})

describe("TaxonomyPage", () => {
  beforeEach(() => {
    reactFlowActions.fitView.mockClear()
    reactFlowActions.getZoom.mockReset()
    reactFlowActions.getZoom.mockReturnValue(1)
    reactFlowActions.zoomTo.mockClear()
  })

  it("renders the default taxonomy canvas with only the IAM root node", () => {
    render(<TaxonomyPage />)

    expect(
      screen.getByRole("region", { name: "Taxonomy workspace" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("region", { name: "Taxonomy canvas" })
    ).toBeInTheDocument()
    expect(screen.getByText("IAM")).toBeVisible()

    expect(screen.queryByText("Identity Management")).not.toBeInTheDocument()
    expect(screen.queryByText("Access Management")).not.toBeInTheDocument()
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument()
    expect(screen.queryByRole("search")).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /search/i })
    ).not.toBeInTheDocument()
  })

  it("exposes the planned canvas toolbar without owning shell navigation", () => {
    render(<TaxonomyPage />)

    const toolbar = getTaxonomyCanvasToolbar()
    const toolbarFrame = toolbar.parentElement
    const reactFlowCanvas = screen.getByTestId("react-flow")
    const reactFlowProvider = screen.getByTestId("react-flow-provider")
    const { fitViewButton, zoomInButton, zoomOutButton } =
      getTaxonomyCanvasToolbarButtons(toolbar)

    expect(zoomInButton).toBeVisible()
    expect(zoomOutButton).toBeVisible()
    expect(fitViewButton).toBeVisible()
    expect(zoomInButton.querySelector("svg")).toHaveClass("lucide-plus")
    expect(zoomOutButton.querySelector("svg")).toHaveClass("lucide-minus")
    expect(toolbarFrame).toHaveClass("bottom-floating-control-offset")
    expect(toolbarFrame).toHaveClass("left-1")
    expect(toolbarFrame).toHaveClass("min-[410px]:left-4")
    expect(toolbarFrame).toHaveClass("sm:left-6")
    expect(toolbarFrame).not.toHaveClass("bottom-20")
    expect(reactFlowCanvas).not.toContainElement(toolbar)
    expect(reactFlowProvider).toContainElement(toolbar)

    expect(queryPrimaryNavigation()).not.toBeInTheDocument()
  })

  it("connects canvas toolbar buttons to React Flow viewport actions", () => {
    render(<TaxonomyPage />)

    const toolbar = getTaxonomyCanvasToolbar()
    const { fitViewButton, zoomInButton, zoomOutButton } =
      getTaxonomyCanvasToolbarButtons(toolbar)

    reactFlowActions.getZoom.mockReturnValueOnce(1).mockReturnValueOnce(1.2)

    fireEvent.click(zoomInButton)
    fireEvent.click(zoomOutButton)
    fireEvent.click(fitViewButton)

    expect(reactFlowActions.zoomTo).toHaveBeenNthCalledWith(1, 1.2, {
      duration: 180,
    })
    expect(reactFlowActions.zoomTo).toHaveBeenNthCalledWith(2, 1, {
      duration: 180,
    })
    expect(reactFlowActions.fitView).toHaveBeenCalledWith({
      duration: 180,
      maxZoom: 1,
      padding: 0.45,
    })
  })
})
