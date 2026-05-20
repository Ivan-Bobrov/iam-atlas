import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyNodeDetailsSidebar } from "./TaxonomyNodeDetailsSidebar"
import { TaxonomyNodeFormSidebar } from "./TaxonomyNodeFormSidebar"

import { createEmptyTaxonomyNodeFormValue } from "@/features/taxonomy/model/taxonomy-node-create"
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
  supportingSources: [],
} as const satisfies TaxonomyNode

function expectSharedSidebarStructure(sidebar: HTMLElement) {
  expect(sidebar).toHaveAttribute("data-taxonomy-sidebar", "panel")
  expect(
    sidebar.querySelector('[data-taxonomy-sidebar="header"]')
  ).toBeInTheDocument()
  expect(
    sidebar.querySelector('[data-taxonomy-sidebar="content"]')
  ).toBeInTheDocument()
  expect(
    sidebar.querySelector('[data-taxonomy-sidebar="source-list"]')
  ).toBeInTheDocument()
  expect(
    sidebar.querySelector('[data-taxonomy-sidebar="actions"]')
  ).toBeInTheDocument()
}

describe("taxonomy sidebars", () => {
  it("uses the shared panel, header, source-list, and action structure for details and create modes", () => {
    const { rerender } = render(
      <TaxonomyNodeDetailsSidebar
        breadcrumbLabels={["IAM", "Access Management", "AuthN"]}
        node={authenticationNode}
        onClose={vi.fn()}
        onCreateChildNode={vi.fn()}
      />
    )

    expectSharedSidebarStructure(
      screen.getByRole("complementary", { name: "Node details" })
    )

    rerender(
      <TaxonomyNodeFormSidebar
        breadcrumbLabels={["IAM", "Access Management", "AuthN"]}
        initialValue={createEmptyTaxonomyNodeFormValue("n-authentication")}
        isSubmitting={false}
        mode="create"
        onCancel={vi.fn()}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        parentLabel="AuthN"
      />
    )

    expectSharedSidebarStructure(
      screen.getByRole("complementary", { name: "Create node" })
    )
  })
})
