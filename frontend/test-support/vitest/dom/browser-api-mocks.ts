import { act } from "@testing-library/react"
import { vi } from "vitest"

type TestDomRectOptions = {
  bottom?: number
  height?: number
  left?: number
  right?: number
  top?: number
  width?: number
}

type Restorable = {
  restore: () => void
}

type MatchMediaListener = (event: MediaQueryListEvent) => void

type ViewportTestEnvironmentOptions = {
  reducedMotion?: boolean
  scrollY?: number
  viewportHeight?: number
}

function replaceWindowProperty<TValue>(
  propertyName: keyof Window,
  value: TValue
): Restorable {
  const previousDescriptor = Object.getOwnPropertyDescriptor(
    window,
    propertyName
  )

  Object.defineProperty(window, propertyName, {
    configurable: true,
    value,
    writable: true,
  })

  return {
    restore: () => {
      if (previousDescriptor) {
        Object.defineProperty(window, propertyName, previousDescriptor)
        return
      }

      Reflect.deleteProperty(window, propertyName)
    },
  }
}

export function removeWindowProperty(propertyName: keyof Window): Restorable {
  const previousDescriptor = Object.getOwnPropertyDescriptor(
    window,
    propertyName
  )

  Reflect.deleteProperty(window, propertyName)

  return {
    restore: () => {
      if (!previousDescriptor) {
        return
      }

      Object.defineProperty(window, propertyName, previousDescriptor)
    },
  }
}

export function createTestDomRect({
  bottom,
  height = 0,
  left = 0,
  right,
  top = 0,
  width = 0,
}: TestDomRectOptions = {}): DOMRect {
  const resolvedBottom = bottom ?? top + height
  const resolvedRight = right ?? left + width

  return {
    bottom: resolvedBottom,
    height,
    left,
    right: resolvedRight,
    toJSON: () => ({
      bottom: resolvedBottom,
      height,
      left,
      right: resolvedRight,
      top,
      width,
      x: left,
      y: top,
    }),
    top,
    width,
    x: left,
    y: top,
  } as DOMRect
}

export function setViewportHeight(height: number) {
  return replaceWindowProperty("innerHeight", height)
}

export function setWindowScrollY(scrollY: number) {
  return replaceWindowProperty("scrollY", scrollY)
}

export function installAnimationFrameMock() {
  let nextFrameId = 1
  const frameCallbacks = new Map<number, FrameRequestCallback>()
  const requestAnimationFrame = vi.fn((callback: FrameRequestCallback) => {
    const frameId = nextFrameId

    nextFrameId += 1
    frameCallbacks.set(frameId, callback)

    return frameId
  })
  const cancelAnimationFrame = vi.fn((frameId: number) => {
    frameCallbacks.delete(frameId)
  })
  const requestAnimationFrameProperty = replaceWindowProperty(
    "requestAnimationFrame",
    requestAnimationFrame
  )
  const cancelAnimationFrameProperty = replaceWindowProperty(
    "cancelAnimationFrame",
    cancelAnimationFrame
  )

  return {
    cancelAnimationFrame,
    flushAllFrames: () => {
      while (frameCallbacks.size > 0) {
        const nextFrame = frameCallbacks.entries().next()

        if (nextFrame.done) {
          return
        }

        const [frameId, callback] = nextFrame.value

        frameCallbacks.delete(frameId)
        act(() => {
          callback(performance.now())
        })
      }
    },
    flushNextFrame: () => {
      const nextFrame = frameCallbacks.entries().next()

      if (nextFrame.done) {
        return false
      }

      const [frameId, callback] = nextFrame.value

      frameCallbacks.delete(frameId)
      act(() => {
        callback(performance.now())
      })

      return true
    },
    getPendingFrameCount: () => frameCallbacks.size,
    requestAnimationFrame,
    restore: () => {
      frameCallbacks.clear()
      requestAnimationFrameProperty.restore()
      cancelAnimationFrameProperty.restore()
    },
  }
}

export function installMatchMediaMock(initialMatches = false) {
  let matches = initialMatches
  let lastMediaQueryList: MediaQueryList | null = null
  let lastQuery = ""
  let onchange:
    | ((this: MediaQueryList, event: MediaQueryListEvent) => void)
    | null = null
  const listeners = new Set<MatchMediaListener>()
  const legacyListeners = new Set<MatchMediaListener>()
  const matchMedia = vi.fn((query: string) => {
    lastQuery = query

    const mediaQueryList = {
      addEventListener: (
        eventType: string,
        listener: EventListenerOrEventListenerObject | null
      ) => {
        if (eventType !== "change" || typeof listener !== "function") {
          return
        }

        listeners.add(listener as MatchMediaListener)
      },
      addListener: (listener: MatchMediaListener | null) => {
        if (listener) {
          legacyListeners.add(listener)
        }
      },
      dispatchEvent: (event: Event) => {
        listeners.forEach((listener) => {
          listener(event as MediaQueryListEvent)
        })

        return true
      },
      get matches() {
        return matches
      },
      media: query,
      get onchange() {
        return onchange
      },
      set onchange(
        listener:
          | ((this: MediaQueryList, event: MediaQueryListEvent) => void)
          | null
      ) {
        onchange = listener
      },
      removeEventListener: (
        eventType: string,
        listener: EventListenerOrEventListenerObject | null
      ) => {
        if (eventType !== "change" || typeof listener !== "function") {
          return
        }

        listeners.delete(listener as MatchMediaListener)
      },
      removeListener: (listener: MatchMediaListener | null) => {
        if (listener) {
          legacyListeners.delete(listener)
        }
      },
    } as MediaQueryList

    lastMediaQueryList = mediaQueryList

    return mediaQueryList
  })
  const matchMediaProperty = replaceWindowProperty("matchMedia", matchMedia)

  return {
    dispatchChange: (nextMatches = matches) => {
      matches = nextMatches

      const event = {
        matches,
        media: lastQuery,
      } as MediaQueryListEvent

      listeners.forEach((listener) => {
        listener(event)
      })
      legacyListeners.forEach((listener) => {
        listener(event)
      })
      if (onchange && lastMediaQueryList) {
        onchange.call(lastMediaQueryList, event)
      }
    },
    matchMedia,
    restore: () => {
      listeners.clear()
      legacyListeners.clear()
      matchMediaProperty.restore()
    },
    setMatches: (nextMatches: boolean) => {
      matches = nextMatches
    },
  }
}

export function installViewportTestEnvironment({
  reducedMotion = false,
  scrollY = 0,
  viewportHeight = 800,
}: ViewportTestEnvironmentOptions = {}) {
  const animationFrame = installAnimationFrameMock()
  const matchMedia = installMatchMediaMock(reducedMotion)
  const viewportHeightProperty = setViewportHeight(viewportHeight)
  const scrollYProperties = [setWindowScrollY(scrollY)]

  return {
    animationFrame,
    matchMedia,
    restore: () => {
      const reversedScrollYProperties = [...scrollYProperties].reverse()

      reversedScrollYProperties.forEach((scrollYProperty) => {
        scrollYProperty.restore()
      })
      viewportHeightProperty.restore()
      matchMedia.restore()
      animationFrame.restore()
    },
    setScrollY: (nextScrollY: number) => {
      scrollYProperties.push(setWindowScrollY(nextScrollY))
    },
  }
}
