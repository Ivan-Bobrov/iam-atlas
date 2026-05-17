import { screen, within } from "@testing-library/react"

const PRIMARY_NAVIGATION_NAME = "Primary navigation"

export function getPrimaryNavigation() {
  return screen.getByRole("navigation", {
    name: PRIMARY_NAVIGATION_NAME,
  })
}

export function queryPrimaryNavigation() {
  return screen.queryByRole("navigation", {
    name: PRIMARY_NAVIGATION_NAME,
  })
}

export function getPrimaryNavigationLinks(
  navigation: HTMLElement = getPrimaryNavigation()
) {
  return {
    homeLink: within(navigation).getByRole("link", { name: "Home" }),
    taxonomyLink: within(navigation).getByRole("link", {
      name: "Taxonomy",
    }),
  }
}
