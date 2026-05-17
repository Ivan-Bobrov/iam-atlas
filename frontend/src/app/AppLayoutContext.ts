import { useOutletContext } from "react-router"

export type AppLayoutOutletContext = {
  setNavigationVisible: (visible: boolean) => void
}

export function useAppLayoutOutletContext() {
  return useOutletContext<AppLayoutOutletContext>()
}
