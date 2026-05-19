import { useOutletContext } from "react-router"

export type AppNavigationBounds = {
  end: string
  start: string
}

export type AppLayoutOutletContext = {
  setNavigationBounds: (bounds: AppNavigationBounds | null) => void
  setNavigationVisible: (visible: boolean) => void
}

export function useAppLayoutOutletContext() {
  return useOutletContext<AppLayoutOutletContext>()
}
