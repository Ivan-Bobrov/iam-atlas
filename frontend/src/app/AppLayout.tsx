import { useCallback, useMemo, useState } from "react"
import { Outlet, useLocation } from "react-router"

import { cn } from "@/lib/utils"

import { AppNavigation } from "./AppNavigation"
import type { AppLayoutOutletContext } from "./AppLayoutContext"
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
  const outletContext = useMemo<AppLayoutOutletContext>(
    () => ({ setNavigationVisible }),
    [setNavigationVisible]
  )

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
          "pointer-events-none fixed inset-x-0 bottom-floating-control-offset z-50 flex justify-center px-6 transition-[opacity,transform] duration-[250ms] ease-out motion-reduce:transition-none",
          isNavigationVisible
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        )}
        inert={!isNavigationVisible}
      >
        <AppNavigation className="pointer-events-auto" />
      </footer>
    </div>
  )
}
