import { useEffect, useState, type RefObject } from "react"

import { shouldReduceHomeMotion } from "./homeMotionPreferences"
import { subscribeToViewportUpdates } from "./viewportUpdateSubscription"

const HERO_VIEWPORT_TOLERANCE_PX = 1
const HERO_CONTENT_FADE_END_VIEWPORT_RATIO = 0.06
const LOGO_LABEL_SLIDE_END_VIEWPORT_RATIO = 0.95

type HomeMotionState = {
  heroContentVisibility: number
  isNavigationVisible: boolean
  logoLabelVisibility: number
}

type ScrollLinkedVisibilityOptions = {
  firstTextSectionTop: number | null
  fadeEndViewportRatio: number
  shouldReduceMotion: boolean
  viewportHeight: number
}

const initialHomeMotionState: HomeMotionState = {
  heroContentVisibility: 1,
  isNavigationVisible: false,
  logoLabelVisibility: 1,
}

function getViewportHeight() {
  return window.innerHeight || document.documentElement.clientHeight
}

function doesHeroFillViewport(heroBounds: DOMRect, viewportHeight: number) {
  return (
    heroBounds.top >= -HERO_VIEWPORT_TOLERANCE_PX &&
    heroBounds.bottom >= viewportHeight - HERO_VIEWPORT_TOLERANCE_PX
  )
}

function clampProgress(progress: number) {
  return Math.max(0, Math.min(progress, 1))
}

function getFirstTextSectionTop(overviewElement: HTMLElement | null) {
  const firstTextSection = overviewElement?.firstElementChild

  if (!(firstTextSection instanceof HTMLElement)) {
    return null
  }

  return firstTextSection.getBoundingClientRect().top
}

function getScrollLinkedVisibility({
  fadeEndViewportRatio,
  firstTextSectionTop,
  shouldReduceMotion,
  viewportHeight,
}: ScrollLinkedVisibilityOptions) {
  if (shouldReduceMotion || firstTextSectionTop === null) {
    return 1
  }

  const firstTextSectionDocumentTop = firstTextSectionTop + window.scrollY
  const targetScrollY =
    firstTextSectionDocumentTop - viewportHeight * fadeEndViewportRatio

  if (targetScrollY <= 0) {
    return 0
  }

  return clampProgress(1 - window.scrollY / targetScrollY)
}

function getHomeMotionState(
  heroElement: HTMLElement,
  overviewElement: HTMLElement | null
): HomeMotionState {
  const heroBounds = heroElement.getBoundingClientRect()
  const viewportHeight = getViewportHeight()
  const firstTextSectionTop = getFirstTextSectionTop(overviewElement)
  const shouldReduceMotion = shouldReduceHomeMotion()

  return {
    heroContentVisibility: getScrollLinkedVisibility({
      fadeEndViewportRatio: HERO_CONTENT_FADE_END_VIEWPORT_RATIO,
      firstTextSectionTop,
      shouldReduceMotion,
      viewportHeight,
    }),
    isNavigationVisible: !doesHeroFillViewport(heroBounds, viewportHeight),
    logoLabelVisibility: getScrollLinkedVisibility({
      fadeEndViewportRatio: LOGO_LABEL_SLIDE_END_VIEWPORT_RATIO,
      firstTextSectionTop,
      shouldReduceMotion,
      viewportHeight,
    }),
  }
}

function areHomeMotionStatesEqual(
  currentHomeMotionState: HomeMotionState,
  nextHomeMotionState: HomeMotionState
) {
  return (
    currentHomeMotionState.heroContentVisibility ===
      nextHomeMotionState.heroContentVisibility &&
    currentHomeMotionState.isNavigationVisible ===
      nextHomeMotionState.isNavigationVisible &&
    currentHomeMotionState.logoLabelVisibility ===
      nextHomeMotionState.logoLabelVisibility
  )
}

export function useHomeMotionState(
  heroRef: RefObject<HTMLElement | null>,
  overviewRef: RefObject<HTMLElement | null>
) {
  const [homeMotionState, setHomeMotionState] = useState<HomeMotionState>(
    initialHomeMotionState
  )

  useEffect(() => {
    const updateHomeMotionState = () => {
      const heroElement = heroRef.current

      if (!heroElement) {
        setHomeMotionState(initialHomeMotionState)
        return
      }

      const nextHomeMotionState = getHomeMotionState(
        heroElement,
        overviewRef.current
      )

      setHomeMotionState((currentHomeMotionState) =>
        areHomeMotionStatesEqual(currentHomeMotionState, nextHomeMotionState)
          ? currentHomeMotionState
          : nextHomeMotionState
      )
    }

    updateHomeMotionState()

    return subscribeToViewportUpdates(updateHomeMotionState)
  }, [heroRef, overviewRef])

  return homeMotionState
}
