import { useEffect, useRef } from "react"

import { useAppLayoutOutletContext } from "@/app/AppLayoutContext"

import { HomePage } from "./HomePage"
import { useHomeMotionState } from "./useHomeMotionState"

export function HomeRoute() {
  const { setNavigationVisible } = useAppLayoutOutletContext()
  const heroRef = useRef<HTMLElement | null>(null)
  const overviewRef = useRef<HTMLDivElement | null>(null)
  const { heroContentVisibility, isNavigationVisible, logoLabelVisibility } =
    useHomeMotionState(heroRef, overviewRef)

  useEffect(() => {
    setNavigationVisible(isNavigationVisible)
  }, [isNavigationVisible, setNavigationVisible])

  return (
    <HomePage
      heroRef={heroRef}
      heroContentVisibility={heroContentVisibility}
      logoLabelVisibility={logoLabelVisibility}
      overviewRef={overviewRef}
    />
  )
}
