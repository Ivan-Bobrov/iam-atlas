import { Button } from "@/components/ui/button"
import { TaxonomyOverviewPlaceholder } from "@/features/taxonomy/components/TaxonomyOverviewPlaceholder"

import { appRoutes } from "./routes"

export function App() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <section className="mx-auto flex min-h-svh w-full max-w-6xl flex-col gap-12 px-6 py-10 sm:px-10 lg:px-12">
        <header className="flex flex-col gap-8">
          <nav aria-label="Primary navigation" className="flex items-center gap-2">
            {appRoutes.map((route) => (
              <Button
                aria-current={route.id === "home" ? "page" : undefined}
                asChild
                key={route.id}
                size="sm"
                variant={route.id === "home" ? "default" : "ghost"}
              >
                <a href={route.path}>{route.label}</a>
              </Button>
            ))}
          </nav>

          <div className="flex max-w-3xl flex-col gap-4">
            <p className="text-sm font-medium text-muted-foreground">
              Local-first IAM taxonomy workspace
            </p>
            <h1 className="text-4xl font-medium tracking-normal text-balance">
              IAM Atlas
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              A research-oriented application for exploring, editing, and
              preserving a structured taxonomy of Identity and Access
              Management concepts.
            </p>
          </div>
        </header>

        <TaxonomyOverviewPlaceholder />
      </section>
    </main>
  )
}

export default App
