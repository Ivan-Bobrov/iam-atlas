import { useRef } from "react"

import { AppNavigation } from "@/app/AppNavigation"
import { cn } from "@/lib/utils"

import { HomePage } from "./HomePage"
import { useHomeMotionState } from "./useHomeMotionState"

export function HomeRoute() {
  const heroRef = useRef<HTMLElement | null>(null)
  const overviewRef = useRef<HTMLDivElement | null>(null)
  const { heroContentVisibility, isNavigationVisible, logoLabelVisibility } =
    useHomeMotionState(heroRef, overviewRef)

  return (
    <>
      <HomePage
        heroRef={heroRef}
        heroContentVisibility={heroContentVisibility}
        logoLabelVisibility={logoLabelVisibility}
        overviewRef={overviewRef}
      />
      <footer
        aria-hidden={!isNavigationVisible}
        className={cn(
          "fixed inset-x-0 bottom-5 z-50 flex justify-center px-6 transition-[opacity,transform] duration-[250ms] ease-out motion-reduce:transition-none",
          isNavigationVisible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        )}
        inert={!isNavigationVisible}
      >
        <AppNavigation activeRouteId="home" />
      </footer>
    </>
  )
}
