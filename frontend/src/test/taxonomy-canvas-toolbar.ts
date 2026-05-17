import { screen, within } from "@testing-library/react"

const TAXONOMY_CANVAS_TOOLBAR_NAME = "Taxonomy canvas controls"

export function getTaxonomyCanvasToolbar() {
  return screen.getByRole("toolbar", {
    name: TAXONOMY_CANVAS_TOOLBAR_NAME,
  })
}

export function getTaxonomyCanvasToolbarButtons(
  toolbar: HTMLElement = getTaxonomyCanvasToolbar()
) {
  return {
    fitViewButton: within(toolbar).getByRole("button", {
      name: "Fit taxonomy view",
    }),
    zoomInButton: within(toolbar).getByRole("button", { name: "Zoom in" }),
    zoomOutButton: within(toolbar).getByRole("button", { name: "Zoom out" }),
  }
}
