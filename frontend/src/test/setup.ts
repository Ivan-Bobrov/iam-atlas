import "@testing-library/jest-dom/vitest"

import { cleanup } from "@testing-library/react"
import { IDBFactory, IDBKeyRange } from "fake-indexeddb"
import { afterEach, beforeEach, vi } from "vitest"

function ensureMatchMedia() {
  if ("matchMedia" in window && typeof window.matchMedia === "function") {
    return
  }

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => ({
      addEventListener: () => {},
      addListener: () => {},
      dispatchEvent: () => true,
      matches: false,
      media: query,
      onchange: null,
      removeEventListener: () => {},
      removeListener: () => {},
    }),
    writable: true,
  })
}

function ensureAnimationFrame() {
  if (
    typeof window.requestAnimationFrame === "function" &&
    typeof window.cancelAnimationFrame === "function"
  ) {
    return
  }

  let nextFrameId = 1

  Object.defineProperty(window, "requestAnimationFrame", {
    configurable: true,
    value: () => {
      const frameId = nextFrameId

      nextFrameId += 1

      return frameId
    },
    writable: true,
  })
  Object.defineProperty(window, "cancelAnimationFrame", {
    configurable: true,
    value: () => {},
    writable: true,
  })
}

beforeEach(() => {
  vi.stubGlobal("indexedDB", new IDBFactory())
  vi.stubGlobal("IDBKeyRange", IDBKeyRange)
  ensureMatchMedia()
  ensureAnimationFrame()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})
