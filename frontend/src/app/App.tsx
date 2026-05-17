import { Route, Routes } from "react-router"

import { HomeRoute } from "@/features/home/HomeRoute"
import { TaxonomyRoute } from "@/features/taxonomy/TaxonomyRoute"

import { AppLayout } from "./AppLayout"

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomeRoute />} />
        <Route path="taxonomy" element={<TaxonomyRoute />} />
        <Route path="*" element={<HomeRoute />} />
      </Route>
    </Routes>
  )
}

export default App
