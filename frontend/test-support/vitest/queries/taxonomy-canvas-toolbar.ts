import { screen, within } from "@testing-library/react"

const TAXONOMY_CANVAS_TOOLBAR_NAME = "Taxonomy workspace controls"

export function getTaxonomyCanvasToolbar() {
  return screen.getByRole("toolbar", {
    name: TAXONOMY_CANVAS_TOOLBAR_NAME,
  })
}

export function getTaxonomyCanvasToolbarButtons(
  toolbar: HTMLElement = getTaxonomyCanvasToolbar()
) {
  return {
    exportJsonButton: within(toolbar).getByRole("button", {
      name: "Export taxonomy JSON",
    }),
    fitViewButton: within(toolbar).getByRole("button", {
      name: "Fit taxonomy view",
    }),
    importJsonButton: within(toolbar).getByRole("button", {
      name: "Import taxonomy JSON",
    }),
    zoomInButton: within(toolbar).getByRole("button", { name: "Zoom in" }),
    zoomOutButton: within(toolbar).getByRole("button", { name: "Zoom out" }),
  }
}
