import { describe, expect, it, vi } from "vitest"

import { subscribeToViewportUpdates } from "./viewportUpdateSubscription"

import { installAnimationFrameMock } from "@test/vitest/dom/browser-api-mocks"

describe("subscribeToViewportUpdates", () => {
  it("shares scroll and resize listeners and batches callbacks through animation frames", () => {
    const animationFrame = installAnimationFrameMock()
    const addEventListener = vi.spyOn(window, "addEventListener")
    const removeEventListener = vi.spyOn(window, "removeEventListener")
    const firstCallback = vi.fn()
    const secondCallback = vi.fn()

    try {
      const unsubscribeFirst = subscribeToViewportUpdates(firstCallback)
      const unsubscribeSecond = subscribeToViewportUpdates(secondCallback)

      expect(addEventListener).toHaveBeenCalledWith(
        "scroll",
        expect.any(Function),
        { passive: true }
      )
      expect(addEventListener).toHaveBeenCalledWith(
        "resize",
        expect.any(Function)
      )
      expect(animationFrame.getPendingFrameCount()).toBe(1)

      animationFrame.flushAllFrames()

      expect(firstCallback).toHaveBeenCalledTimes(1)
      expect(secondCallback).toHaveBeenCalledTimes(1)

      window.dispatchEvent(new Event("scroll"))
      window.dispatchEvent(new Event("resize"))

      expect(animationFrame.getPendingFrameCount()).toBe(1)

      animationFrame.flushAllFrames()

      expect(firstCallback).toHaveBeenCalledTimes(2)
      expect(secondCallback).toHaveBeenCalledTimes(2)

      unsubscribeFirst()

      expect(removeEventListener).not.toHaveBeenCalled()

      unsubscribeSecond()

      expect(removeEventListener).toHaveBeenCalledWith(
        "scroll",
        expect.any(Function)
      )
      expect(removeEventListener).toHaveBeenCalledWith(
        "resize",
        expect.any(Function)
      )
    } finally {
      animationFrame.restore()
    }
  })

  it("cancels a pending animation frame when the final subscriber unsubscribes", () => {
    const animationFrame = installAnimationFrameMock()

    try {
      const unsubscribe = subscribeToViewportUpdates(vi.fn())

      expect(animationFrame.getPendingFrameCount()).toBe(1)

      unsubscribe()

      expect(animationFrame.cancelAnimationFrame).toHaveBeenCalledWith(1)
      expect(animationFrame.getPendingFrameCount()).toBe(0)
    } finally {
      animationFrame.restore()
    }
  })
})
