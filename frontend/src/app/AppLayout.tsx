import { useCallback, useMemo, useState, type CSSProperties } from "react"
import { Outlet, useLocation } from "react-router"

import { cn } from "@/lib/utils"

import { AppNavigation } from "./AppNavigation"
import type {
  AppLayoutOutletContext,
  AppNavigationBounds,
} from "./AppLayoutContext"
import { getAppRouteIdForPathname, type AppRouteId } from "./routes"

type RouteTransitionDirection = "backward" | "forward"

type HomeNavigationVisibility = {
  locationKey: string
  visible: boolean
}

function getRouteTransitionDirection(
  currentRouteId: AppRouteId
): RouteTransitionDirection {
  return currentRouteId === "taxonomy" ? "forward" : "backward"
}

function getRouteTransitionClassName({
  direction,
}: {
  direction: RouteTransitionDirection
}) {
  return cn(
    "min-h-svh",
    "motion-safe:animate-in motion-safe:duration-200 motion-safe:ease-out motion-safe:fill-mode-both motion-safe:fade-in",
    direction === "forward"
      ? "motion-safe:slide-in-from-right-4"
      : "motion-safe:slide-in-from-left-4",
    "motion-reduce:transform-none motion-reduce:animate-none motion-reduce:opacity-100"
  )
}

export function AppLayout() {
  const location = useLocation()
  const currentRouteId = getAppRouteIdForPathname(location.pathname)
  const [homeNavigationVisibility, setHomeNavigationVisibility] =
    useState<HomeNavigationVisibility>({
      locationKey: "",
      visible: false,
    })
  const [navigationBounds, setNavigationBoundsState] =
    useState<AppNavigationBounds | null>(null)

  const routeTransitionDirection = getRouteTransitionDirection(currentRouteId)
  const isNavigationVisible =
    currentRouteId !== "home" ||
    (homeNavigationVisibility.locationKey === location.key &&
      homeNavigationVisibility.visible)

  const setNavigationVisible = useCallback(
    (visible: boolean) => {
      setHomeNavigationVisibility((currentVisibility) => {
        if (
          currentVisibility.locationKey === location.key &&
          currentVisibility.visible === visible
        ) {
          return currentVisibility
        }

        return {
          locationKey: location.key,
          visible,
        }
      })
    },
    [location.key]
  )
  const setNavigationBounds = useCallback(
    (bounds: AppNavigationBounds | null) => {
      setNavigationBoundsState((currentBounds) => {
        if (
          currentBounds?.start === bounds?.start &&
          currentBounds?.end === bounds?.end
        ) {
          return currentBounds
        }

        return bounds
      })
    },
    []
  )
  const outletContext = useMemo<AppLayoutOutletContext>(
    () => ({ setNavigationBounds, setNavigationVisible }),
    [setNavigationBounds, setNavigationVisible]
  )
  const navigationStyle = {
    "--app-navigation-bound-end": navigationBounds?.end ?? "0px",
    "--app-navigation-bound-start": navigationBounds?.start ?? "0px",
  } as CSSProperties

  return (
    <div className="relative min-h-svh bg-background text-foreground">
      <main className="min-h-svh overflow-x-hidden">
        <div
          className={getRouteTransitionClassName({
            direction: routeTransitionDirection,
          })}
          data-route-transition={currentRouteId}
          key={location.key}
        >
          <Outlet context={outletContext} />
        </div>
      </main>

      <footer
        aria-hidden={!isNavigationVisible}
        className={cn(
          "pointer-events-none fixed right-[var(--app-navigation-bound-end)] bottom-floating-control-offset left-[var(--app-navigation-bound-start)] z-50 flex justify-center px-6 transition-[opacity,transform,right,left] duration-[250ms] ease-out motion-reduce:transition-none",
          isNavigationVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        )}
        inert={!isNavigationVisible}
        style={navigationStyle}
      >
        <AppNavigation className="pointer-events-auto" />
      </footer>
    </div>
  )
}
