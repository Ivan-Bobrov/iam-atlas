import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyNodeDetailsSidebar } from "./TaxonomyNodeDetailsSidebar"

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

const authenticationNode = {
  id: "n-authentication",
  parentId: "n-access-management",
  shortLabel: "AuthN",
  fullLabel: "Authentication",
  description:
    "Authentication verifies a claimed identity before access is granted or evaluated.",
  anchorSource: {
    cite: "Boe et al., 2022",
    url: "https://doi.org/10.1000/authentication",
  },
  notes: "Original terminology was shortened for the taxonomy card.",
  supportingSources: [
    {
      cite: "Foe et al., 2019",
      url: "https://doi.org/10.1000/supporting-two",
    },
    {
      cite: "Coe and Doe, 2018",
      url: "https://doi.org/10.1000/supporting-one",
    },
  ],
} as const satisfies TaxonomyNode

describe("TaxonomyNodeDetailsSidebar", () => {
  it("renders read-only details, source links, and disabled pending workflow actions", () => {
    const handleClose = vi.fn()
    const handleCreateChildNode = vi.fn()

    render(
      <TaxonomyNodeDetailsSidebar
        breadcrumbLabels={["IAM", "Access Management", "AuthN"]}
        node={authenticationNode}
        onClose={handleClose}
        onCreateChildNode={handleCreateChildNode}
      />
    )

    const sidebar = screen.getByRole("complementary", {
      name: "Node details",
    })

    expect(sidebar).toBeVisible()
    expect(sidebar).toHaveClass("border-l")
    expect(sidebar).not.toHaveClass("border-r")
    expect(
      screen.getByRole("heading", { level: 2, name: "Node Details" })
    ).toBeVisible()
    expect(screen.getByText("IAM/Access Management/AuthN")).toBeVisible()
    expect(screen.getByText("Full Label")).toBeVisible()
    expect(screen.getByText("Authentication")).toBeVisible()
    expect(screen.getByText("Description")).toBeVisible()
    expect(screen.getByText(authenticationNode.description)).toBeVisible()
    expect(screen.getByText("Anchor Source")).toBeVisible()
    expect(screen.getByText("Boe et al., 2022")).toBeVisible()
    expect(screen.getByText("Supporting Sources (2)")).toBeVisible()
    expect(screen.getByText("Coe and Doe, 2018")).toBeVisible()
    expect(screen.getByText("Foe et al., 2019")).toBeVisible()
    const supportingSources = within(
      screen.getByRole("region", { name: "Supporting Sources" })
    )
    const firstSortedSource = supportingSources.getByText("Coe and Doe, 2018")
    const secondSortedSource = supportingSources.getByText("Foe et al., 2019")

    expect(
      (firstSortedSource.compareDocumentPosition(secondSortedSource) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
        0
    ).toBe(true)
    expect(screen.getByText("Notes")).toBeVisible()
    expect(screen.getByText(authenticationNode.notes)).toBeVisible()
    expect(
      screen.getByRole("link", { name: "View source: Boe et al., 2022" })
    ).toHaveAttribute("href", "https://doi.org/10.1000/authentication")
    expect(
      screen.getByRole("link", { name: "View source: Coe and Doe, 2018" })
    ).toHaveAttribute("href", "https://doi.org/10.1000/supporting-one")
    expect(
      screen.getByRole("link", { name: "View source: Foe et al., 2019" })
    ).toHaveAttribute("href", "https://doi.org/10.1000/supporting-two")
    for (const sourceLink of screen.getAllByRole("link", {
      name: /^View source:/,
    })) {
      expect(sourceLink.parentElement).toHaveClass("gap-0")
      expect(sourceLink.parentElement).not.toHaveClass("border")
      expect(sourceLink.parentElement).not.toHaveClass("rounded-sm")
      expect(sourceLink.parentElement).not.toHaveClass("px-4")
      expect(sourceLink.parentElement).not.toHaveClass("py-3")
    }
    expect(
      screen.getByRole("button", { name: "Close node details" })
    ).toHaveAttribute("data-size", "icon-sm")
    expect(sidebar).toHaveAttribute("data-taxonomy-sidebar", "panel")
    expect(
      sidebar.querySelector('[data-taxonomy-sidebar="header"]')
    ).toBeInTheDocument()
    expect(
      sidebar.querySelector('[data-taxonomy-sidebar="source-list"]')
    ).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Edit node" })).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "Create child node" })
    ).toBeEnabled()
    expect(screen.getByRole("button", { name: "Delete node" })).toBeDisabled()

    fireEvent.click(screen.getByRole("button", { name: "Close node details" }))
    fireEvent.click(screen.getByRole("button", { name: "Create child node" }))

    expect(handleClose).toHaveBeenCalledTimes(1)
    expect(handleCreateChildNode).toHaveBeenCalledWith("n-authentication")
  })
})
