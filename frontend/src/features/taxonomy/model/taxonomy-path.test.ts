import { describe, expect, it } from "vitest"

import {
  createTaxonomyBreadcrumbItems,
  joinTaxonomyPath,
} from "@/features/taxonomy/model/taxonomy-path"

describe("taxonomy path display helpers", () => {
  it("joins taxonomy path labels with spaced separators", () => {
    expect(
      joinTaxonomyPath(["IAM", "Identity Management", "Identity Maintenance"])
    ).toBe("IAM / Identity Management / Identity Maintenance")
  })

  it("creates structured breadcrumb items from taxonomy path nodes", () => {
    expect(
      createTaxonomyBreadcrumbItems([
        {
          id: "n-iam",
          shortLabel: "IAM",
        },
        {
          id: "n-access-management",
          shortLabel: "Access Management",
        },
      ])
    ).toEqual([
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
    ])
  })
})
