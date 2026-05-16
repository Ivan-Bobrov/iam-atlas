import { useRef } from "react"

import { HomePage } from "@/features/home/HomePage"
import { useHomeMotionState } from "@/features/home/useHomeMotionState"
import { cn } from "@/lib/utils"

import { AppNavigation } from "./AppNavigation"

export function App() {
  const heroRef = useRef<HTMLElement | null>(null)
  const overviewRef = useRef<HTMLDivElement | null>(null)
  const { heroContentVisibility, isNavigationVisible, logoLabelVisibility } =
    useHomeMotionState(heroRef, overviewRef)

  return (
    <main className="min-h-svh bg-background text-foreground">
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
    </main>
  )
}

export default App
