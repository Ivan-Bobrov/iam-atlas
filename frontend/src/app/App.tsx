import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router"

import { HomeRoute } from "@/features/home/HomeRoute"

import { AppLayout } from "./AppLayout"

const LazyTaxonomyRoute = lazy(() =>
  import("@/features/taxonomy/TaxonomyRoute").then(({ TaxonomyRoute }) => ({
    default: TaxonomyRoute,
  }))
)

function TaxonomyRouteFallback() {
  return (
    <section
      aria-label="Taxonomy workspace"
      className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-background px-6 text-center text-sm text-muted-foreground"
    >
      <h1 className="sr-only">Taxonomy</h1>
      <p role="status">Loading taxonomy workspace.</p>
    </section>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomeRoute />} />
        <Route
          path="taxonomy"
          element={
            <Suspense fallback={<TaxonomyRouteFallback />}>
              <LazyTaxonomyRoute />
            </Suspense>
          }
        />
        <Route path="*" element={<HomeRoute />} />
      </Route>
    </Routes>
  )
}

export default App
