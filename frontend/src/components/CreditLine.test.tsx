import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { CreditLine } from "./CreditLine"

describe("CreditLine", () => {
  it("links to the license and the source code", () => {
    render(<CreditLine />)

    expect(screen.getByRole("link", { name: "Apache 2.0" })).toHaveAttribute(
      "href",
      "https://www.apache.org/licenses/LICENSE-2.0"
    )
    expect(screen.getByRole("link", { name: "Source code" })).toHaveAttribute(
      "href",
      "https://github.com/Ivan-Bobrov/iam-atlas"
    )
  })
})
