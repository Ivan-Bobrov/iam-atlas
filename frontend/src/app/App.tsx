import { HomePage } from "@/features/home/HomePage"

import { AppNavigation } from "./AppNavigation"

export function App() {
  return (
    <main className="min-h-svh bg-background text-foreground">
      <HomePage />
      <footer className="flex justify-center px-6 pb-5">
        <AppNavigation activeRouteId="home" />
      </footer>
    </main>
  )
}

export default App
