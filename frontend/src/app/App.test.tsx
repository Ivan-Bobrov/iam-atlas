import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, expect, it, vi } from "vitest"

import { App } from "./App"

import {
  createTestDomRect,
  installViewportTestEnvironment,
} from "@test/vitest/dom/browser-api-mocks"
import {
  getPrimaryNavigation,
  getPrimaryNavigationLinks,
  queryPrimaryNavigation,
} from "@test/vitest/queries/app-navigation"

vi.mock("@xyflow/react", async () => {
  const { createReactFlowTestModule } =
    await import("@test/vitest/mocks/react-flow")

  return createReactFlowTestModule()
})

type HomeGeometry = {
  firstTextSectionTop: number
  heroBottom: number
  heroTop: number
}

function installHomeGeometry(geometry: HomeGeometry) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function getBoundingClientRect(this: HTMLElement) {
      if (this.getAttribute("aria-labelledby") === "home-hero-title") {
        return createTestDomRect({
          bottom: geometry.heroBottom,
          height: geometry.heroBottom - geometry.heroTop,
          top: geometry.heroTop,
          width: 1000,
        })
      }

      if (
        this.querySelector("h2")?.textContent?.trim() === "PROJECT BACKGROUND"
      ) {
        return createTestDomRect({
          bottom: geometry.firstTextSectionTop + 240,
          height: 240,
          top: geometry.firstTextSectionTop,
          width: 1000,
        })
      }

      return createTestDomRect()
    }
  )
}

function installAppBrowserMocks(geometry: HomeGeometry) {
  const browser = installViewportTestEnvironment()

  installHomeGeometry(geometry)

  return browser
}

function renderAppAt(path: "/" | "/taxonomy") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

const taxonomyNavigationBoundStart =
  "calc(var(--taxonomy-floating-inline-offset) + var(--taxonomy-toolbar-width))"

function getTaxonomyNavigationBoundEnd({
  isSearchOpen,
  isSidebarOpen,
}: {
  isSearchOpen: boolean
  isSidebarOpen: boolean
}) {
  return `calc(${
    isSidebarOpen ? "var(--taxonomy-sidebar-width)" : "0px"
  } + var(--taxonomy-floating-inline-offset) + ${
    isSearchOpen
      ? "var(--taxonomy-search-width)"
      : "var(--taxonomy-search-collapsed-width)"
  })`
}

async function expectNavigationBounds({
  end,
  footer,
  start,
}: {
  end: string
  footer: HTMLElement
  start: string
}) {
  await waitFor(() => {
    expect(footer.style.getPropertyValue("--app-navigation-bound-start")).toBe(
      start
    )
    expect(footer.style.getPropertyValue("--app-navigation-bound-end")).toBe(
      end
    )
  })
}

describe("App", () => {
  it("keeps primary navigation hidden and inert while the Home hero fills the viewport", () => {
    const geometry = {
      firstTextSectionTop: 800,
      heroBottom: 800,
      heroTop: 0,
    }
    const browser = installAppBrowserMocks(geometry)

    try {
      const { container } = renderAppAt("/")

      browser.animationFrame.flushAllFrames()

      const footer = container.querySelector("footer")

      expect(footer).toHaveAttribute("aria-hidden", "true")
      expect(footer).toHaveAttribute("inert")
      expect(queryPrimaryNavigation()).not.toBeInTheDocument()
    } finally {
      browser.restore()
    }
  })

  it("shows primary navigation with route targets after the hero scrolls out of view", () => {
    const geometry = {
      firstTextSectionTop: 800,
      heroBottom: 800,
      heroTop: 0,
    }
    const browser = installAppBrowserMocks(geometry)

    try {
      renderAppAt("/")
      browser.animationFrame.flushAllFrames()

      geometry.firstTextSectionTop = 600
      geometry.heroBottom = 600
      geometry.heroTop = -200
      browser.setScrollY(200)
      window.dispatchEvent(new Event("scroll"))
      browser.animationFrame.flushAllFrames()

      const navigation = getPrimaryNavigation()
      const footer = navigation.closest("footer")

      expect(footer).toHaveAttribute("aria-hidden", "false")
      expect(footer).not.toHaveAttribute("inert")

      const { homeLink, taxonomyLink } = getPrimaryNavigationLinks(navigation)

      expect(homeLink).toHaveAttribute("aria-current", "page")
      expect(homeLink).toHaveAttribute("href", "/")
      expect(taxonomyLink).toHaveAttribute("href", "/taxonomy")
    } finally {
      browser.restore()
    }
  })

  it("renders the Taxonomy route with taxonomy navigation active", async () => {
    renderAppAt("/taxonomy")

    expect(await screen.findByText("IAM")).toBeVisible()
    expect(
      screen.getByRole("region", { name: "Taxonomy workspace" })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("heading", { level: 1, name: "IAM ATLAS" })
    ).not.toBeInTheDocument()

    const navigation = getPrimaryNavigation()
    const footer = navigation.closest("footer")
    const { homeLink, taxonomyLink } = getPrimaryNavigationLinks(navigation)

    expect(footer).toHaveClass("pointer-events-none")
    expect(navigation).toHaveClass("pointer-events-auto")
    expect(homeLink).toHaveAttribute("href", "/")
    expect(taxonomyLink).toHaveAttribute("href", "/taxonomy")
    expect(taxonomyLink).toHaveAttribute("aria-current", "page")
  })

  it("centers primary navigation between taxonomy toolbar and search control", async () => {
    renderAppAt("/taxonomy")

    expect(await screen.findByText("IAM")).toBeVisible()

    const navigation = getPrimaryNavigation()
    const footer = navigation.closest("footer") as HTMLElement

    expect(footer).toHaveClass("left-[var(--app-navigation-bound-start)]")
    expect(footer).toHaveClass("right-[var(--app-navigation-bound-end)]")

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: false,
        isSidebarOpen: false,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: true,
        isSidebarOpen: false,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })

    fireEvent.keyDown(
      screen.getByRole("searchbox", { name: "Search taxonomy" }),
      { key: "Escape" }
    )

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: false,
        isSidebarOpen: false,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })

    fireEvent.click(
      screen.getByRole("button", { name: "Select Identity Management" })
    )

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: false,
        isSidebarOpen: true,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })

    fireEvent.click(
      screen.getByRole("button", { name: "Open taxonomy search" })
    )

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: true,
        isSidebarOpen: true,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })

    fireEvent.click(screen.getByRole("button", { name: "Close node details" }))

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: true,
        isSidebarOpen: false,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })
  })

  it("resets taxonomy navigation bounds when the route changes", async () => {
    renderAppAt("/taxonomy")

    expect(await screen.findByText("IAM")).toBeVisible()

    const navigation = getPrimaryNavigation()
    const footer = navigation.closest("footer") as HTMLElement

    fireEvent.click(
      screen.getByRole("button", { name: "Select Identity Management" })
    )

    await expectNavigationBounds({
      end: getTaxonomyNavigationBoundEnd({
        isSearchOpen: false,
        isSidebarOpen: true,
      }),
      footer,
      start: taxonomyNavigationBoundStart,
    })

    fireEvent.click(screen.getByRole("link", { name: "Home" }))

    await waitFor(() => {
      expect(
        footer.style.getPropertyValue("--app-navigation-bound-start")
      ).toBe("0px")
      expect(footer.style.getPropertyValue("--app-navigation-bound-end")).toBe(
        "0px"
      )
    })
  })

  it("uses class-based route entrance transitions in both route directions", async () => {
    const { container } = renderAppAt("/")

    fireEvent.click(screen.getByRole("link", { name: "Explore IAM Taxonomy" }))

    expect(await screen.findByText("IAM")).toBeVisible()
    expect(
      screen.getByRole("region", { name: "Taxonomy workspace" })
    ).toBeInTheDocument()

    const taxonomyTransitionFrame = container.querySelector(
      '[data-route-transition="taxonomy"]'
    )

    expect(taxonomyTransitionFrame).toHaveClass("motion-safe:animate-in")
    expect(taxonomyTransitionFrame).toHaveClass(
      "motion-safe:slide-in-from-right-4"
    )
    expect(taxonomyTransitionFrame).toHaveClass("motion-reduce:animate-none")

    fireEvent.click(screen.getByRole("link", { name: "Home" }))

    expect(
      screen.getByRole("heading", { level: 1, name: "IAM ATLAS" })
    ).toBeInTheDocument()

    const homeTransitionFrame = container.querySelector(
      '[data-route-transition="home"]'
    )

    expect(homeTransitionFrame).toHaveClass("motion-safe:animate-in")
    expect(homeTransitionFrame).toHaveClass("motion-safe:slide-in-from-left-4")
    expect(homeTransitionFrame).toHaveClass("motion-reduce:animate-none")
  })
})
