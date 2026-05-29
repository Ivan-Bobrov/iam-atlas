import { render } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { AppNavigation } from "./AppNavigation"

import {
  getPrimaryNavigation,
  getPrimaryNavigationLinks,
} from "@test/vitest/queries/app-navigation"

function renderNavigationAt(path: "/" | "/taxonomy") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppNavigation />
    </MemoryRouter>
  )
}

describe("AppNavigation", () => {
  it("marks Home active through NavLink route state", () => {
    renderNavigationAt("/")

    const { homeLink, taxonomyLink } = getPrimaryNavigationLinks()

    expect(homeLink).toHaveAttribute("aria-current", "page")
    expect(taxonomyLink).not.toHaveAttribute("aria-current")
  })

  it("marks Taxonomy active through NavLink route state", () => {
    renderNavigationAt("/taxonomy")

    const navigation = getPrimaryNavigation()
    const { homeLink, taxonomyLink } = getPrimaryNavigationLinks(navigation)

    expect(homeLink).not.toHaveAttribute("aria-current")
    expect(taxonomyLink).toHaveAttribute("aria-current", "page")
  })
})
