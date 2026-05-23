import { fireEvent, render, screen, within } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { TaxonomyPathBreadcrumb } from "./TaxonomyPathBreadcrumb"

const longBreadcrumbItems = [
  {
    id: "n-iam",
    label: "IAM",
    pathLabel: "IAM",
  },
  {
    id: "n-identity-management",
    label: "Identity Management",
    pathLabel: "IAM / Identity Management",
  },
  {
    id: "n-identity-maintenance",
    label: "Identity Maintenance",
    pathLabel: "IAM / Identity Management / Identity Maintenance",
  },
  {
    id: "n-access-management",
    label: "Access Management",
    pathLabel:
      "IAM / Identity Management / Identity Maintenance / Access Management",
  },
  {
    id: "n-authentication",
    label: "AuthN",
    pathLabel:
      "IAM / Identity Management / Identity Maintenance / Access Management / AuthN",
  },
] as const

const longThreeItemBreadcrumbItems = [
  {
    id: "n-iam",
    label: "IAM",
    pathLabel: "IAM",
  },
  {
    id: "n-very-long-parent",
    label: "Identity Management With An Exceptionally Long Label",
    pathLabel: "IAM / Identity Management With An Exceptionally Long Label",
  },
  {
    id: "n-current",
    label: "Current Node",
    pathLabel:
      "IAM / Identity Management With An Exceptionally Long Label / Current Node",
  },
] as const

function createTestRect(width: number) {
  return {
    bottom: 0,
    height: 0,
    left: 0,
    right: width,
    toJSON: () => ({}),
    top: 0,
    width,
    x: 0,
    y: 0,
  } satisfies DOMRect
}

function mockBreadcrumbMeasurements({
  containerWidth,
  fullPathWidth,
}: {
  containerWidth: number
  fullPathWidth: number
}) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function getBoundingClientRect(this: HTMLElement) {
      if (this.dataset.taxonomyBreadcrumbContainer === "true") {
        return createTestRect(containerWidth)
      }

      if (this.dataset.taxonomyBreadcrumbMeasurement === "full") {
        return createTestRect(fullPathWidth)
      }

      return createTestRect(0)
    }
  )
}

describe("TaxonomyPathBreadcrumb", () => {
  it("renders shadcn breadcrumb semantics with slash separators and interactive ancestor crumbs", () => {
    const handleSelectNode = vi.fn()

    mockBreadcrumbMeasurements({
      containerWidth: 480,
      fullPathWidth: 260,
    })

    render(
      <TaxonomyPathBreadcrumb
        items={[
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
        ]}
        onSelectNode={handleSelectNode}
      />
    )

    const breadcrumb = screen.getByRole("navigation", {
      name: /breadcrumb/i,
    })
    const list = within(breadcrumb).getByRole("list")

    expect(breadcrumb).toHaveAttribute(
      "title",
      "IAM / Access Management / AuthN"
    )
    expect(list.className).not.toMatch(
      /overflow-x|overflow-auto|whitespace-nowrap/
    )
    expect(screen.getAllByText("/")).toHaveLength(2)
    const rootCrumb = screen.getByRole("button", { name: "Go to IAM" })

    expect(rootCrumb).toBeVisible()
    expect(rootCrumb).toHaveClass("whitespace-nowrap")
    expect(rootCrumb).not.toHaveClass("truncate")
    expect(rootCrumb.closest("li")).toHaveClass("shrink-0")
    expect(
      screen.getByRole("button", {
        name: "Go to IAM / Access Management",
      })
    ).toBeVisible()
    expect(screen.getByText("AuthN")).toHaveAttribute("aria-current", "page")
    expect(
      screen.queryByRole("button", {
        name: "Go to IAM / Access Management / AuthN",
      })
    ).not.toBeInTheDocument()

    fireEvent.click(
      screen.getByRole("button", {
        name: "Go to IAM / Access Management",
      })
    )

    expect(handleSelectNode).toHaveBeenCalledWith("n-access-management")
  })

  it("collapses overflowing paths into an ancestor menu and bounded current crumb", async () => {
    const handleSelectNode = vi.fn()

    mockBreadcrumbMeasurements({
      containerWidth: 220,
      fullPathWidth: 560,
    })

    render(
      <TaxonomyPathBreadcrumb
        items={longBreadcrumbItems}
        onSelectNode={handleSelectNode}
      />
    )

    const breadcrumb = screen.getByRole("navigation", {
      name: /breadcrumb/i,
    })
    const list = within(breadcrumb).getByRole("list")

    expect(breadcrumb).toHaveAttribute(
      "title",
      "IAM / Identity Management / Identity Maintenance / Access Management / AuthN"
    )
    expect(breadcrumb).toHaveClass("@container/taxonomy-breadcrumb")
    expect(list).toHaveClass("flex-nowrap")
    expect(list).toHaveClass("text-sm")
    expect(list.className).not.toMatch(/overflow-x|overflow-auto/)
    const currentCrumb = screen.getByText("AuthN")

    expect(
      screen.queryByRole("button", { name: "Go to IAM" })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole("button", {
        name: "Go to IAM / Identity Management / Identity Maintenance / Access Management",
      })
    ).not.toBeInTheDocument()
    expect(screen.queryByText("Access Management")).not.toBeInTheDocument()
    expect(screen.queryByText("Identity Management")).not.toBeInTheDocument()
    expect(screen.queryByText("Identity Maintenance")).not.toBeInTheDocument()
    expect(currentCrumb).toHaveTextContent("AuthN")
    expect(currentCrumb).toHaveAttribute(
      "title",
      longBreadcrumbItems[4].pathLabel
    )
    expect(currentCrumb).toHaveClass("max-w-[14rem]")
    expect(currentCrumb.className).toContain("sm:max-w-[16rem]")
    expect(currentCrumb).toHaveClass("truncate")
    expect(currentCrumb.closest("li")).toHaveClass("min-w-0")
    expect(currentCrumb.closest("li")).toHaveClass("shrink")
    expect(currentCrumb).toHaveAttribute("aria-current", "page")
    expect(
      screen.queryByRole("button", {
        name: "Go to IAM / Identity Management / Identity Maintenance / Access Management / AuthN",
      })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Show 4 ancestor nodes" })
    ).toBeVisible()

    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Show 4 ancestor nodes" }),
      {
        button: 0,
        ctrlKey: false,
        pointerType: "mouse",
      }
    )

    const parentAncestor = await screen.findByRole("menuitem", {
      name: "Go to IAM / Identity Management / Identity Maintenance / Access Management",
    })
    const hiddenAncestor = screen.getByRole("menuitem", {
      name: "Go to IAM / Identity Management / Identity Maintenance",
    })

    expect(screen.getByRole("menuitem", { name: "Go to IAM" })).toBeVisible()
    expect(
      screen.getByRole("menuitem", {
        name: "Go to IAM / Identity Management",
      })
    ).toBeVisible()
    expect(parentAncestor).toHaveTextContent(
      "IAM / Identity Management / Identity Maintenance / Access Management"
    )
    expect(parentAncestor).toHaveClass("whitespace-normal")
    expect(parentAncestor).toHaveClass("line-clamp-2")
    expect(parentAncestor).toHaveClass("hover:bg-primary/10")
    expect(parentAncestor).toHaveClass("hover:text-foreground")
    expect(parentAncestor).toHaveClass("data-[highlighted]:bg-primary/10")
    expect(parentAncestor).toHaveClass("data-[highlighted]:text-foreground")
    expect(hiddenAncestor).toHaveTextContent(
      "IAM / Identity Management / Identity Maintenance"
    )
    expect(hiddenAncestor).toHaveClass("whitespace-normal")
    expect(hiddenAncestor).toHaveClass("line-clamp-2")
    expect(hiddenAncestor).toHaveClass("hover:bg-primary/10")
    expect(hiddenAncestor).toHaveClass("hover:text-foreground")
    expect(hiddenAncestor).toHaveClass("data-[highlighted]:bg-primary/10")
    expect(hiddenAncestor).toHaveClass("data-[highlighted]:text-foreground")

    fireEvent.click(parentAncestor)

    expect(handleSelectNode).toHaveBeenCalledWith("n-access-management")
  })

  it("collapses a too-wide three-item path instead of truncating its parent crumb", async () => {
    const handleSelectNode = vi.fn()

    mockBreadcrumbMeasurements({
      containerWidth: 260,
      fullPathWidth: 520,
    })

    render(
      <TaxonomyPathBreadcrumb
        items={longThreeItemBreadcrumbItems}
        onSelectNode={handleSelectNode}
      />
    )

    expect(
      screen.getByRole("button", { name: "Show 2 ancestor nodes" })
    ).toBeVisible()
    expect(
      screen.queryByRole("button", {
        name: "Go to IAM / Identity Management With An Exceptionally Long Label",
      })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByText("Identity Management With An Exceptionally Long Label")
    ).not.toBeInTheDocument()
    expect(screen.getByText("Current Node")).toHaveAttribute(
      "aria-current",
      "page"
    )

    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Show 2 ancestor nodes" }),
      {
        button: 0,
        ctrlKey: false,
        pointerType: "mouse",
      }
    )

    const longParent = await screen.findByRole("menuitem", {
      name: "Go to IAM / Identity Management With An Exceptionally Long Label",
    })

    expect(screen.getByRole("menuitem", { name: "Go to IAM" })).toBeVisible()
    expect(longParent).toHaveTextContent(
      "IAM / Identity Management With An Exceptionally Long Label"
    )

    fireEvent.click(longParent)

    expect(handleSelectNode).toHaveBeenCalledWith("n-very-long-parent")
  })

  it("navigates to hidden non-parent ancestors from long path menus", async () => {
    const handleSelectNode = vi.fn()

    mockBreadcrumbMeasurements({
      containerWidth: 220,
      fullPathWidth: 560,
    })

    render(
      <TaxonomyPathBreadcrumb
        items={longBreadcrumbItems}
        onSelectNode={handleSelectNode}
      />
    )

    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Show 4 ancestor nodes" }),
      {
        button: 0,
        ctrlKey: false,
        pointerType: "mouse",
      }
    )

    const hiddenAncestor = await screen.findByRole("menuitem", {
      name: "Go to IAM / Identity Management / Identity Maintenance",
    })

    fireEvent.click(hiddenAncestor)

    expect(handleSelectNode).toHaveBeenCalledWith("n-identity-maintenance")
  })

  it("renders read-only ancestor crumbs without navigation when no selection handler is provided", () => {
    mockBreadcrumbMeasurements({
      containerWidth: 480,
      fullPathWidth: 280,
    })

    render(<TaxonomyPathBreadcrumb items={longBreadcrumbItems.slice(0, 3)} />)

    expect(
      screen.queryByRole("button", { name: /Go to/ })
    ).not.toBeInTheDocument()
    expect(screen.getByText("IAM")).toBeVisible()
    expect(screen.getByText("Identity Management")).toBeVisible()
    expect(screen.getByText("Identity Maintenance")).toHaveAttribute(
      "aria-current",
      "page"
    )
  })
})
