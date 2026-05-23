import { render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyNodeDetailsSidebar } from "./TaxonomyNodeDetailsSidebar"
import { TaxonomyNodeFormSidebar } from "./TaxonomyNodeFormSidebar"

import {
  createEmptyTaxonomyNodeFormValue,
  createTaxonomyNodeFormValueFromNode,
} from "@/features/taxonomy/model/taxonomy-node-create"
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

function expectSharedSidebarStructure(
  sidebar: HTMLElement,
  { hasBreadcrumb }: { hasBreadcrumb: boolean }
) {
  const content = sidebar.querySelector<HTMLElement>(
    '[data-taxonomy-sidebar="content"]'
  )
  const actions = sidebar.querySelector<HTMLElement>(
    '[data-taxonomy-sidebar="actions"]'
  )

  expect(sidebar).toHaveAttribute("data-taxonomy-sidebar", "panel")
  expect(sidebar).toHaveClass("h-full", "min-h-0", "overflow-hidden")
  expect(
    sidebar.querySelector('[data-taxonomy-sidebar="header"]')
  ).toBeInTheDocument()
  if (hasBreadcrumb) {
    expect(
      within(sidebar).getByRole("navigation", { name: /breadcrumb/i })
    ).toBeVisible()
  } else {
    expect(
      within(sidebar).queryByRole("navigation", { name: /breadcrumb/i })
    ).not.toBeInTheDocument()
  }
  expect(content).toBeInTheDocument()
  expect(content).toHaveClass(
    "min-h-0",
    "flex-1",
    "overflow-y-auto",
    "overscroll-contain"
  )
  expect(
    sidebar.querySelector('[data-taxonomy-sidebar="source-list"]')
  ).toBeInTheDocument()
  expect(actions).toBeInTheDocument()
  expect(actions?.parentElement).toBe(sidebar)
  expect(content).not.toContainElement(actions)
}

describe("taxonomy sidebars", () => {
  it("uses the shared panel, header, source-list, and action structure for details, create, and edit modes", () => {
    const { rerender } = render(
      <TaxonomyNodeDetailsSidebar
        breadcrumbItems={authenticationBreadcrumbItems}
        canDeleteNode
        node={authenticationNode}
        onClose={vi.fn()}
        onCreateChildNode={vi.fn()}
        onDeleteNode={vi.fn()}
        onEditNode={vi.fn()}
        onSelectBreadcrumbNode={vi.fn()}
      />
    )

    expectSharedSidebarStructure(
      screen.getByRole("complementary", { name: "Node details" }),
      { hasBreadcrumb: true }
    )

    rerender(
      <TaxonomyNodeFormSidebar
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
      screen.getByRole("complementary", { name: "Create node" }),
      { hasBreadcrumb: false }
    )

    rerender(
      <TaxonomyNodeFormSidebar
        initialValue={createTaxonomyNodeFormValueFromNode(authenticationNode)}
        isSubmitting={false}
        mode="edit"
        onCancel={vi.fn()}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
        parentLabel="Access Management"
        parentOptions={[
          {
            breadcrumbLabels: ["IAM", "Access Management"],
            id: "n-access-management",
            label: "IAM / Access Management",
          },
        ]}
      />
    )

    expectSharedSidebarStructure(
      screen.getByRole("complementary", { name: "Edit node" }),
      { hasBreadcrumb: false }
    )

    expect(
      screen.queryByRole("button", { name: "Go to IAM / Access Management" })
    ).not.toBeInTheDocument()
  })
})
