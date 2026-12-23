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
  it("renders its main heading and links to the Taxonomy workspace", () => {
    renderHomePage()

    expect(
      screen.getByRole("heading", { level: 1, name: "IAM ATLAS" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("link", { name: "Explore IAM Taxonomy" })
    ).toHaveAttribute("href", "/taxonomy")
  })

  it("links the copyright holder to the license", () => {
    renderHomePage()

    expect(
      screen.getByRole("link", { name: /^Ivan\sBorisovič\sBobrov$/ })
    ).toHaveAttribute(
      "href",
      "https://github.com/Ivan-Bobrov/iam-atlas/blob/main/LICENSE"
    )
  })
})
