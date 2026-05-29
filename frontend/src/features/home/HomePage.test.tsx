import { createRef } from "react"
import { render, screen } from "@testing-library/react"
import { MemoryRouter } from "react-router"
import { describe, expect, it } from "vitest"

import { HomePage } from "./HomePage"

function renderHomePage() {
  return render(
    <MemoryRouter>
      <HomePage
        heroRef={createRef<HTMLElement>()}
        heroContentVisibility={1}
        logoLabelVisibility={1}
        overviewRef={createRef<HTMLDivElement>()}
      />
    </MemoryRouter>
  )
}

describe("HomePage", () => {
  it("presents IAM Atlas orientation content and taxonomy navigation", () => {
    renderHomePage()

    expect(
      screen.getByRole("heading", { level: 1, name: "IAM ATLAS" })
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /A research-oriented application for exploring and maintaining a taxonomy of the Identity and Access Management domain\./
      )
    ).toBeInTheDocument()

    expect(
      screen.getByRole("link", { name: "Explore IAM Taxonomy" })
    ).toHaveAttribute("href", "/taxonomy")
    expect(screen.getByRole("img", { name: "HAW Hamburg" })).toBeVisible()
    expect(screen.getByRole("img", { name: "Tessa" })).toBeVisible()
    expect(
      screen.getByRole("img", {
        name: /Static IAM taxonomy preview showing IAM branching/i,
      })
    ).toBeInTheDocument()
  })

  it("summarizes project background, core capabilities, and maintainer context", () => {
    renderHomePage()

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "PROJECT BACKGROUND",
      })
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /make the Identity and Access Management domain more understandable/
      )
    ).toBeInTheDocument()

    expect(
      screen.getByRole("heading", { level: 2, name: "CORE FEATURES" })
    ).toBeInTheDocument()
    expect(screen.getByText("Visualize and Navigate:")).toBeInTheDocument()
    expect(screen.getByText("Create Nodes:")).toBeInTheDocument()
    expect(screen.getByText("Modify Nodes:")).toBeInTheDocument()
    expect(screen.getByText("Delete Nodes:")).toBeInTheDocument()
    expect(screen.getByText("Import and Export JSON:")).toBeInTheDocument()
    expect(
      screen.getByText(/Exchange the active taxonomy as JSON/)
    ).toBeInTheDocument()

    expect(
      screen.getByRole("heading", { level: 2, name: "MAINTAINERS" })
    ).toBeInTheDocument()
    expect(screen.getByText(/Ivan Borisovč Bobrov/)).toBeInTheDocument()
  })
})
