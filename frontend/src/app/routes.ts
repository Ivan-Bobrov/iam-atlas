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
] as const

export type AppRoute = (typeof appRoutes)[number]
export type AppRouteId = AppRoute["id"]
export type AppRoutePath = AppRoute["path"]

const appRoutePathById = Object.fromEntries(
  appRoutes.map((route) => [route.id, route.path])
) as Record<AppRouteId, AppRoutePath>

const appRouteIdByPath = new Map<string, AppRouteId>(
  appRoutes.map((route) => [route.path, route.id])
)

export function getAppRoutePath(routeId: AppRouteId) {
  return appRoutePathById[routeId]
}

export function normalizeAppPathname(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1)
  }

  return pathname
}

export function getAppRouteIdForPathname(pathname: string): AppRouteId {
  const normalizedPathname = normalizeAppPathname(pathname)

  return appRouteIdByPath.get(normalizedPathname) ?? "home"
}
