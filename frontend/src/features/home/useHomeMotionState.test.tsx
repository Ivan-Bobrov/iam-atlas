import { useRef } from "react"
import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useHomeMotionState } from "./useHomeMotionState"

import {
  createTestDomRect,
  installViewportTestEnvironment,
} from "@test/vitest/dom/browser-api-mocks"

type HomeMotionState = ReturnType<typeof useHomeMotionState>

function HomeMotionStateProbe() {
  const heroRef = useRef<HTMLElement | null>(null)
  const overviewRef = useRef<HTMLDivElement | null>(null)
  const homeMotionState = useHomeMotionState(heroRef, overviewRef)

  return (
    <>
      <section data-testid="hero" ref={heroRef} />
      <div data-testid="overview" ref={overviewRef}>
        <section data-testid="first-text-section" />
      </div>
      <output aria-label="Home motion state">
        {JSON.stringify(homeMotionState)}
      </output>
    </>
  )
}

function readHomeMotionState() {
  return JSON.parse(
    screen.getByLabelText("Home motion state").textContent ?? "{}"
  ) as HomeMotionState
}

describe("useHomeMotionState", () => {
  it("keeps decorative hero visibility at the end state when reduced motion is preferred", () => {
    const browser = installViewportTestEnvironment({
      reducedMotion: true,
      scrollY: 300,
    })

    try {
      render(<HomeMotionStateProbe />)
      browser.animationFrame.flushAllFrames()

      expect(readHomeMotionState()).toMatchObject({
        heroContentVisibility: 1,
        logoLabelVisibility: 1,
      })
    } finally {
      browser.restore()
    }
  })

  it("updates navigation and decorative visibility from viewport geometry", () => {
    const browser = installViewportTestEnvironment()

    try {
      render(<HomeMotionStateProbe />)

      const hero = screen.getByTestId("hero")
      const firstTextSection = screen.getByTestId("first-text-section")
      const heroBounds = {
        bottom: 800,
        height: 800,
        top: 0,
      }
      const firstTextSectionBounds = {
        bottom: 1040,
        height: 240,
        top: 800,
      }

      vi.spyOn(hero, "getBoundingClientRect").mockImplementation(() =>
        createTestDomRect(heroBounds)
      )
      vi.spyOn(firstTextSection, "getBoundingClientRect").mockImplementation(
        () => createTestDomRect(firstTextSectionBounds)
      )

      browser.animationFrame.flushAllFrames()

      expect(readHomeMotionState()).toMatchObject({
        heroContentVisibility: 1,
        isNavigationVisible: false,
        logoLabelVisibility: 1,
      })

      heroBounds.bottom = 600
      heroBounds.top = -200
      firstTextSectionBounds.bottom = 840
      firstTextSectionBounds.top = 600
      browser.setScrollY(200)
      window.dispatchEvent(new Event("scroll"))
      browser.animationFrame.flushAllFrames()

      const scrolledState = readHomeMotionState()

      expect(scrolledState.isNavigationVisible).toBe(true)
      expect(scrolledState.heroContentVisibility).toBeLessThan(1)
      expect(scrolledState.logoLabelVisibility).toBe(0)
    } finally {
      browser.restore()
    }
  })
})
