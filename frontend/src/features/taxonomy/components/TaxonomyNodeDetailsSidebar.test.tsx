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

const rootNode = {
  ...authenticationNode,
  id: "n-iam",
  parentId: null,
  shortLabel: "IAM",
  fullLabel: "Identity and Access Management",
} as const satisfies TaxonomyNode

const authenticationBreadcrumbItems = [
  {
    id: "n-iam",
    label: "IAM",
    pathLabel: "IAM",
  },
  {
    id: "n-access-management",
    label: "Access Management",
    pathLabel: "IAM / Access Management",
  },
  {
    id: "n-authentication",
    label: "AuthN",
    pathLabel: "IAM / Access Management / AuthN",
  },
] as const

describe("TaxonomyNodeDetailsSidebar", () => {
  it("renders read-only details, source links, and available workflow actions", () => {
    const handleClose = vi.fn()
    const handleCreateChildNode = vi.fn()
    const handleDeleteNode = vi.fn()
    const handleEditNode = vi.fn()
    const handleSelectBreadcrumbNode = vi.fn()

    render(
      <TaxonomyNodeDetailsSidebar
        breadcrumbItems={authenticationBreadcrumbItems}
        canDeleteNode
        node={authenticationNode}
        onClose={handleClose}
        onCreateChildNode={handleCreateChildNode}
        onDeleteNode={handleDeleteNode}
        onEditNode={handleEditNode}
        onSelectBreadcrumbNode={handleSelectBreadcrumbNode}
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
    expect(
      screen.getByRole("navigation", { name: /breadcrumb/i })
    ).toHaveAttribute("title", "IAM / Access Management / AuthN")
    expect(screen.getByRole("button", { name: "Go to IAM" })).toBeVisible()
    expect(
      screen.getByRole("button", { name: "Go to IAM / Access Management" })
    ).toBeVisible()
    expect(screen.getByText("AuthN")).toHaveAttribute("aria-current", "page")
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
    expect(screen.getByRole("button", { name: "Edit node" })).toBeEnabled()
    expect(
      screen.getByRole("button", { name: "Create child node" })
    ).toBeEnabled()
    expect(screen.getByRole("button", { name: "Delete node" })).toBeEnabled()

    fireEvent.click(screen.getByRole("button", { name: "Close node details" }))
    fireEvent.click(screen.getByRole("button", { name: "Edit node" }))
    fireEvent.click(screen.getByRole("button", { name: "Create child node" }))
    fireEvent.click(screen.getByRole("button", { name: "Delete node" }))
    fireEvent.click(
      screen.getByRole("button", { name: "Go to IAM / Access Management" })
    )

    expect(handleClose).toHaveBeenCalledTimes(1)
    expect(handleEditNode).toHaveBeenCalledWith("n-authentication")
    expect(handleCreateChildNode).toHaveBeenCalledWith("n-authentication")
    expect(handleDeleteNode).toHaveBeenCalledWith("n-authentication")
    expect(handleSelectBreadcrumbNode).toHaveBeenCalledWith(
      "n-access-management"
    )
  })

  it("shows a stored source URL that is not a web address without linking it", () => {
    render(
      <TaxonomyNodeDetailsSidebar
        breadcrumbItems={authenticationBreadcrumbItems}
        canDeleteNode
        node={{
          ...authenticationNode,
          anchorSource: {
            cite: "Boe et al., 2022",
            url: "urn:isbn:0451450523",
          },
        }}
        onClose={vi.fn()}
        onCreateChildNode={vi.fn()}
        onDeleteNode={vi.fn()}
        onEditNode={vi.fn()}
        onSelectBreadcrumbNode={vi.fn()}
      />
    )

    expect(screen.getByText("urn:isbn:0451450523")).toBeVisible()
    expect(
      screen.queryByRole("link", { name: "View source: Boe et al., 2022" })
    ).not.toBeInTheDocument()
  })

  it("keeps root node deletion unavailable", () => {
    const handleDeleteNode = vi.fn()

    render(
      <TaxonomyNodeDetailsSidebar
        breadcrumbItems={[
          {
            id: "n-iam",
            label: "IAM",
            pathLabel: "IAM",
          },
        ]}
        canDeleteNode={false}
        node={rootNode}
        onClose={vi.fn()}
        onCreateChildNode={vi.fn()}
        onDeleteNode={handleDeleteNode}
        onEditNode={vi.fn()}
        onSelectBreadcrumbNode={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole("button", { name: "Delete node" }))

    expect(screen.getByRole("button", { name: "Delete node" })).toBeDisabled()
    expect(handleDeleteNode).not.toHaveBeenCalled()
  })
})
