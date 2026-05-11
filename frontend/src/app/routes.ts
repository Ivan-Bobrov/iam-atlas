export type AppRouteId = "home" | "taxonomy"

export type AppRoute = {
  id: AppRouteId
  label: string
  path: string
}

export const appRoutes = [
  {
    id: "home",
    label: "Home",
    path: "/",
  },
  {
    id: "taxonomy",
    label: "Taxonomy",
    path: "/taxonomy",
  },
] as const satisfies readonly AppRoute[]
