import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { App } from "./App"

import {
  createTestDomRect,
  installViewportTestEnvironment,
} from "@/test/browser"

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

describe("App", () => {
  it("keeps primary navigation hidden and inert while the Home hero fills the viewport", () => {
    const geometry = {
      firstTextSectionTop: 800,
      heroBottom: 800,
      heroTop: 0,
    }
    const browser = installAppBrowserMocks(geometry)

    try {
      const { container } = render(<App />)

      browser.animationFrame.flushAllFrames()

      const footer = container.querySelector("footer")

      expect(footer).toHaveAttribute("aria-hidden", "true")
      expect(footer).toHaveAttribute("inert")
      expect(
        screen.queryByRole("navigation", { name: "Primary navigation" })
      ).not.toBeInTheDocument()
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
      render(<App />)
      browser.animationFrame.flushAllFrames()

      geometry.firstTextSectionTop = 600
      geometry.heroBottom = 600
      geometry.heroTop = -200
      browser.setScrollY(200)
      window.dispatchEvent(new Event("scroll"))
      browser.animationFrame.flushAllFrames()

      const navigation = screen.getByRole("navigation", {
        name: "Primary navigation",
      })
      const footer = navigation.closest("footer")

      expect(footer).toHaveAttribute("aria-hidden", "false")
      expect(footer).not.toHaveAttribute("inert")

      const homeLink = within(navigation).getByRole("link", { name: "Home" })
      const taxonomyLink = within(navigation).getByRole("link", {
        name: "Taxonomy",
      })

      expect(homeLink).toHaveAttribute("aria-current", "page")
      expect(homeLink).toHaveAttribute("href", "/")
      expect(taxonomyLink).toHaveAttribute("href", "/taxonomy")
    } finally {
      browser.restore()
    }
  })
})
