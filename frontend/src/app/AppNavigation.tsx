import { House, Network, type LucideIcon } from "lucide-react"
import { NavLink } from "react-router"

import { cn } from "@/lib/utils"

import { type AppRouteId, appRoutes } from "./routes"

const routeIcons: Record<AppRouteId, LucideIcon> = {
  home: House,
  taxonomy: Network,
}

type AppNavigationProps = {
  className?: string
}

export function AppNavigation({ className }: AppNavigationProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className={cn(
        "rounded-lg bg-background p-2 shadow-navigation",
        className
      )}
    >
      <ul className="flex items-center justify-center gap-2">
        {appRoutes.map((route) => {
          const Icon = routeIcons[route.id]

          return (
            <li key={route.id}>
              <NavLink
                aria-label={route.label}
                className={({ isActive }) =>
                  cn(
                    "inline-flex h-8 items-center justify-center rounded-md leading-5 font-medium transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
                    isActive
                      ? "gap-1 bg-primary px-2 py-1 text-sm text-primary-foreground"
                      : "size-8 p-1 text-foreground/80 hover:bg-muted hover:text-foreground"
                  )
                }
                end={route.path === "/"}
                to={route.path}
              >
                {({ isActive }) => (
                  <>
                    <Icon aria-hidden="true" className="size-6" />
                    {isActive ? <span>{route.label}</span> : null}
                  </>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
