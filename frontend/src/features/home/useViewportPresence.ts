import { useEffect, useRef, useState } from "react"

import {
  REDUCED_MOTION_QUERY,
  shouldReduceHomeMotion,
} from "./homeMotionPreferences"
import { subscribeToViewportUpdates } from "./viewportUpdateSubscription"

const DEFAULT_ENTER_VISIBLE_RATIO = 0.7
const DEFAULT_EXIT_VISIBLE_RATIO = 0.9
const VISIBLE_RATIO_TOLERANCE = 0.01

type UseViewportPresenceOptions = {
  enterVisibleRatio?: number
  exitVisibleRatio?: number
}

type ViewportPresence = {
  hasEnteredViewport: boolean
  isInViewport: boolean
}

type NextViewportPresenceOptions = {
  enterVisibleRatio: number
  exitVisibleRatio: number
  previousVisibleRatio: number
  visibleRatio: number
  viewportPresence: ViewportPresence
}

const visibleViewportPresence: ViewportPresence = {
  hasEnteredViewport: true,
  isInViewport: true,
}

const hiddenViewportPresence: ViewportPresence = {
  hasEnteredViewport: false,
  isInViewport: false,
}

function getInitialViewportPresence(): ViewportPresence {
  return shouldReduceHomeMotion()
    ? visibleViewportPresence
    : hiddenViewportPresence
}

function getViewportHeight() {
  return window.innerHeight || document.documentElement.clientHeight
}

function clampVisibleRatio(visibleRatio: number) {
  return Math.max(0, Math.min(visibleRatio, 1))
}

/* An element taller than the viewport counts as fully visible once it fills it. */
function getVisibleRatio(element: HTMLElement) {
  const { bottom, height, top } = element.getBoundingClientRect()
  const viewportHeight = getViewportHeight()
  const largestVisibleHeight = Math.min(height, viewportHeight)

  if (largestVisibleHeight <= 0) {
    return 0
  }

  const visibleHeight = Math.min(bottom, viewportHeight) - Math.max(top, 0)

  return clampVisibleRatio(visibleHeight / largestVisibleHeight)
}

function isLeavingViewport(visibleRatio: number, previousVisibleRatio: number) {
  return visibleRatio < previousVisibleRatio - VISIBLE_RATIO_TOLERANCE
}

function getNextViewportPresence({
  enterVisibleRatio,
  exitVisibleRatio,
  previousVisibleRatio,
  visibleRatio,
  viewportPresence,
}: NextViewportPresenceOptions): ViewportPresence {
  const isInViewport = viewportPresence.isInViewport
    ? !isLeavingViewport(visibleRatio, previousVisibleRatio) ||
      visibleRatio >= exitVisibleRatio
    : visibleRatio >= enterVisibleRatio

  return {
    hasEnteredViewport: viewportPresence.hasEnteredViewport || isInViewport,
    isInViewport,
  }
}

function areViewportPresencesEqual(
  currentViewportPresence: ViewportPresence,
  nextViewportPresence: ViewportPresence
) {
  return (
    currentViewportPresence.hasEnteredViewport ===
      nextViewportPresence.hasEnteredViewport &&
    currentViewportPresence.isInViewport === nextViewportPresence.isInViewport
  )
}

export function useViewportPresence<TElement extends HTMLElement>({
  enterVisibleRatio = DEFAULT_ENTER_VISIBLE_RATIO,
  exitVisibleRatio = DEFAULT_EXIT_VISIBLE_RATIO,
}: UseViewportPresenceOptions = {}) {
  const elementRef = useRef<TElement | null>(null)
  const visibleRatioRef = useRef(0)
  const [viewportPresence, setViewportPresence] = useState(
    getInitialViewportPresence
  )

  useEffect(() => {
    const element = elementRef.current

    if (!element || shouldReduceHomeMotion()) {
      return
    }

    const updateViewportPresence = () => {
      const visibleRatio = getVisibleRatio(element)
      const previousVisibleRatio = visibleRatioRef.current

      setViewportPresence((currentViewportPresence) => {
        const nextViewportPresence = getNextViewportPresence({
          enterVisibleRatio,
          exitVisibleRatio,
          previousVisibleRatio,
          visibleRatio,
          viewportPresence: currentViewportPresence,
        })

        return areViewportPresencesEqual(
          currentViewportPresence,
          nextViewportPresence
        )
          ? currentViewportPresence
          : nextViewportPresence
      })

      visibleRatioRef.current = visibleRatio
    }

    return subscribeToViewportUpdates(updateViewportPresence)
  }, [enterVisibleRatio, exitVisibleRatio])

  useEffect(() => {
    if (typeof window === "undefined" || !("matchMedia" in window)) {
      return
    }

    const reducedMotionQuery = window.matchMedia(REDUCED_MOTION_QUERY)

    const showMotionEndState = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setViewportPresence(visibleViewportPresence)
      }
    }

    reducedMotionQuery.addEventListener("change", showMotionEndState)

    return () => {
      reducedMotionQuery.removeEventListener("change", showMotionEndState)
    }
  }, [])

  return { ...viewportPresence, ref: elementRef }
}
