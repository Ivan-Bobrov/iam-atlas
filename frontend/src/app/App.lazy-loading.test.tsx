import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { beforeEach, describe, expect, it, vi } from "vitest"

const routeModuleState = vi.hoisted(() => ({
  homeRenderCount: 0,
  taxonomyModuleEvaluationCount: 0,
  taxonomyRenderCount: 0,
}))

vi.mock("@/features/home/HomeRoute", () => ({
  HomeRoute: () => {
    routeModuleState.homeRenderCount += 1

    return "Mock Home route"
  },
}))

vi.mock("@/features/taxonomy/TaxonomyRoute", () => {
  routeModuleState.taxonomyModuleEvaluationCount += 1

  return {
    TaxonomyRoute: () => {
      routeModuleState.taxonomyRenderCount += 1

      return "Mock Taxonomy route"
    },
  }
})

async function renderAppAt(path: string) {
  const { App } = await import("./App")

  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  )
}

describe("App lazy route loading", () => {
  beforeEach(() => {
    vi.resetModules()
    routeModuleState.homeRenderCount = 0
    routeModuleState.taxonomyModuleEvaluationCount = 0
    routeModuleState.taxonomyRenderCount = 0
  })

  it("renders Home without evaluating the Taxonomy route module", async () => {
    await renderAppAt("/")

    expect(screen.getByText("Mock Home route")).toBeInTheDocument()
    expect(routeModuleState.homeRenderCount).toBe(1)
    expect(routeModuleState.taxonomyModuleEvaluationCount).toBe(0)
    expect(routeModuleState.taxonomyRenderCount).toBe(0)
  })

  it("falls unknown paths back to Home without evaluating the Taxonomy route module", async () => {
    await renderAppAt("/missing")

    expect(screen.getByText("Mock Home route")).toBeInTheDocument()
    expect(routeModuleState.homeRenderCount).toBe(1)
    expect(routeModuleState.taxonomyModuleEvaluationCount).toBe(0)
    expect(routeModuleState.taxonomyRenderCount).toBe(0)
  })

  it("loads and renders the Taxonomy route only when visiting taxonomy", async () => {
    await renderAppAt("/taxonomy")

    expect(await screen.findByText("Mock Taxonomy route")).toBeInTheDocument()
    expect(routeModuleState.taxonomyModuleEvaluationCount).toBe(1)
    expect(routeModuleState.taxonomyRenderCount).toBe(1)
  })
})
