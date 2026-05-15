import { useEffect, useState, type RefObject } from "react"

const HERO_VIEWPORT_TOLERANCE_PX = 1

function getViewportHeight() {
  return window.innerHeight || document.documentElement.clientHeight
}

function doesHeroFillViewport(heroElement: HTMLElement) {
  const heroBounds = heroElement.getBoundingClientRect()
  const viewportHeight = getViewportHeight()

  return (
    heroBounds.top >= -HERO_VIEWPORT_TOLERANCE_PX &&
    heroBounds.bottom >= viewportHeight - HERO_VIEWPORT_TOLERANCE_PX
  )
}

export function useHomeNavigationVisibility(
  heroRef: RefObject<HTMLElement | null>
) {
  const [isNavigationVisible, setNavigationVisible] = useState(false)

  useEffect(() => {
    let animationFrameId = 0

    const updateNavigationVisibility = () => {
      animationFrameId = 0

      const heroElement = heroRef.current

      if (!heroElement) {
        setNavigationVisible(false)
        return
      }

      const shouldShowNavigation = !doesHeroFillViewport(heroElement)

      setNavigationVisible((isCurrentlyVisible) =>
        isCurrentlyVisible === shouldShowNavigation
          ? isCurrentlyVisible
          : shouldShowNavigation
      )
    }

    const requestNavigationVisibilityUpdate = () => {
      if (animationFrameId > 0) {
        return
      }

      animationFrameId = window.requestAnimationFrame(
        updateNavigationVisibility
      )
    }

    updateNavigationVisibility()

    window.addEventListener("scroll", requestNavigationVisibilityUpdate, {
      passive: true,
    })
    window.addEventListener("resize", requestNavigationVisibilityUpdate)

    return () => {
      window.removeEventListener("scroll", requestNavigationVisibilityUpdate)
      window.removeEventListener("resize", requestNavigationVisibilityUpdate)

      if (animationFrameId > 0) {
        window.cancelAnimationFrame(animationFrameId)
      }
    }
  }, [heroRef])

  return isNavigationVisible
}
