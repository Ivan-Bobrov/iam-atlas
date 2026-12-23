import { fireEvent, render } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { TaxonomyCanvasToolbar } from "./TaxonomyCanvasToolbar"

import { getTaxonomyCanvasToolbarButtons } from "@test/vitest/queries/taxonomy-canvas-toolbar"

const reactFlowState = vi.hoisted(() => ({
  fitView: vi.fn(() => Promise.resolve(true)),
  getZoom: vi.fn(() => 1),
  viewportInitialized: true,
  zoomTo: vi.fn(() => Promise.resolve(true)),
}))

vi.mock("@xyflow/react", () => ({
  useReactFlow: () => ({
    fitView: reactFlowState.fitView,
    getZoom: reactFlowState.getZoom,
    viewportInitialized: reactFlowState.viewportInitialized,
    zoomTo: reactFlowState.zoomTo,
  }),
}))

describe("TaxonomyCanvasToolbar", () => {
  beforeEach(() => {
    reactFlowState.fitView.mockClear()
    reactFlowState.getZoom.mockClear()
    reactFlowState.zoomTo.mockClear()
    reactFlowState.viewportInitialized = true
  })

  function renderToolbar() {
    const handleExportTaxonomyJson = vi.fn()
    const handleImportTaxonomyJson = vi.fn()

    render(
      <TaxonomyCanvasToolbar
        onExportTaxonomyJson={handleExportTaxonomyJson}
        onImportTaxonomyJson={handleImportTaxonomyJson}
      />
    )

    return {
      handleExportTaxonomyJson,
      handleImportTaxonomyJson,
      ...getTaxonomyCanvasToolbarButtons(),
    }
  }

  it("keeps viewport actions disabled until the React Flow viewport is ready", () => {
    reactFlowState.viewportInitialized = false

    const {
      exportJsonButton,
      fitViewButton,
      handleExportTaxonomyJson,
      handleImportTaxonomyJson,
      importJsonButton,
      zoomInButton,
      zoomOutButton,
    } = renderToolbar()

    expect(zoomInButton).toBeDisabled()
    expect(zoomOutButton).toBeDisabled()
    expect(fitViewButton).toBeDisabled()
    expect(exportJsonButton).toBeEnabled()
    expect(importJsonButton).toBeEnabled()

    fireEvent.click(exportJsonButton)
    fireEvent.click(importJsonButton)

    expect(reactFlowState.getZoom).not.toHaveBeenCalled()
    expect(reactFlowState.zoomTo).not.toHaveBeenCalled()
    expect(reactFlowState.fitView).not.toHaveBeenCalled()
    expect(handleExportTaxonomyJson).toHaveBeenCalledTimes(1)
    expect(handleImportTaxonomyJson).toHaveBeenCalledTimes(1)
  })

  it("keeps zoom out above the supported taxonomy overview floor", () => {
    const { zoomOutButton } = renderToolbar()

    reactFlowState.getZoom.mockReturnValueOnce(0.011)

    fireEvent.click(zoomOutButton)

    expect(reactFlowState.zoomTo).toHaveBeenCalledWith(0.01, {
      duration: 180,
    })
  })
})
