import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import { initialTaxonomyNodes } from "./initial-taxonomy"

describe("canonical taxonomy bundle", () => {
  it("bundles the versioned canonical IAM taxonomy test data", () => {
    expect(canonicalTaxonomyBundle).toMatchObject({
      format: "iam-atlas-canonical-taxonomy",
      formatVersion: 1,
      taxonomy: {
        revision: "test-data-v1",
        rootNodeId: "n-iam",
        schemaVersion: 1,
        updatedAt: "2026-05-18T00:00:00.000Z",
      },
    })
    expect(initialTaxonomyNodes).toHaveLength(9)
    expect(initialTaxonomyNodes.map((node) => node.id)).toEqual([
      "n-iam",
      "n-access-management",
      "n-identity-management",
      "n-access-control",
      "n-authentication",
      "n-authorization",
      "n-identity-deprovisioning",
      "n-identity-maintenance",
      "n-identity-provisioning",
    ])
  })
})
