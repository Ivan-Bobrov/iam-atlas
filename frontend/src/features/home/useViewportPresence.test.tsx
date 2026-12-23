import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useViewportPresence } from "./useViewportPresence"

import {
  createTestDomRect,
  installViewportTestEnvironment,
} from "@test/vitest/dom/browser-api-mocks"

type SectionBounds = {
  bottom: number
  height: number
  top: number
}

function ViewportPresenceProbe() {
  const { hasEnteredViewport, isInViewport, ref } =
    useViewportPresence<HTMLElement>()

  return (
    <section
      data-has-entered-viewport={hasEnteredViewport}
      data-is-in-viewport={isInViewport}
      data-testid="viewport-section"
      ref={ref}
    />
  )
}

function expectViewportPresence(
  section: HTMLElement,
  {
    hasEnteredViewport,
    isInViewport,
  }: {
    hasEnteredViewport: boolean
    isInViewport: boolean
  }
) {
  expect(section).toHaveAttribute(
    "data-has-entered-viewport",
    String(hasEnteredViewport)
  )
  expect(section).toHaveAttribute("data-is-in-viewport", String(isInViewport))
}

describe("useViewportPresence", () => {
  it("starts hidden, enters when enough content is visible, and exits on meaningful departure", () => {
    const browser = installViewportTestEnvironment()

    try {
      render(<ViewportPresenceProbe />)

      const section = screen.getByTestId("viewport-section")
      const sectionBounds: SectionBounds = {
        bottom: 0,
        height: 100,
        top: -100,
      }

      vi.spyOn(section, "getBoundingClientRect").mockImplementation(() =>
        createTestDomRect(sectionBounds)
      )

      browser.animationFrame.flushAllFrames()

      expectViewportPresence(section, {
        hasEnteredViewport: false,
        isInViewport: false,
      })

      sectionBounds.bottom = 80
      sectionBounds.top = 10
      window.dispatchEvent(new Event("scroll"))
      browser.animationFrame.flushAllFrames()

      expectViewportPresence(section, {
        hasEnteredViewport: true,
        isInViewport: true,
      })

      sectionBounds.bottom = 4
      sectionBounds.top = -96
      window.dispatchEvent(new Event("scroll"))
      browser.animationFrame.flushAllFrames()

      expectViewportPresence(section, {
        hasEnteredViewport: true,
        isInViewport: false,
      })
    } finally {
      browser.restore()
    }
  })

  it("enters when a section taller than the window fills enough of it", () => {
    const browser = installViewportTestEnvironment()

    try {
      render(<ViewportPresenceProbe />)

      const section = screen.getByTestId("viewport-section")
      const sectionHeight = window.innerHeight * 3
      const sectionBounds: SectionBounds = {
        bottom: window.innerHeight * 0.6 + sectionHeight,
        height: sectionHeight,
        top: window.innerHeight * 0.6,
      }

      vi.spyOn(section, "getBoundingClientRect").mockImplementation(() =>
        createTestDomRect(sectionBounds)
      )

      browser.animationFrame.flushAllFrames()

      expectViewportPresence(section, {
        hasEnteredViewport: false,
        isInViewport: false,
      })

      sectionBounds.bottom = sectionHeight
      sectionBounds.top = 0
      window.dispatchEvent(new Event("scroll"))
      browser.animationFrame.flushAllFrames()

      expectViewportPresence(section, {
        hasEnteredViewport: true,
        isInViewport: true,
      })
    } finally {
      browser.restore()
    }
  })

  it("starts visible when reduced motion is preferred", () => {
    const browser = installViewportTestEnvironment({ reducedMotion: true })

    try {
      render(<ViewportPresenceProbe />)

      const section = screen.getByTestId("viewport-section")

      expectViewportPresence(section, {
        hasEnteredViewport: true,
        isInViewport: true,
      })
    } finally {
      browser.restore()
    }
  })
})
