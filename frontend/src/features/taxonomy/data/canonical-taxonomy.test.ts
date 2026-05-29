import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import { initialTaxonomyNodes } from "./initial-taxonomy"

describe("canonical taxonomy bundle", () => {
  it("bundles the versioned canonical IAM taxonomy data", () => {
    const { taxonomy } = canonicalTaxonomyBundle

    expect(canonicalTaxonomyBundle).toMatchObject({
      format: "iam-atlas-canonical-taxonomy",
      formatVersion: 1,
      taxonomy: {
        rootNodeId: "n-iam",
        schemaVersion: 1,
      },
    })
    expect(taxonomy.revision.length).toBeGreaterThan(0)
    expect(Number.isNaN(Date.parse(taxonomy.updatedAt))).toBe(false)
    expect(taxonomy.nodes.some((node) => node.id === taxonomy.rootNodeId)).toBe(
      true
    )
    expect(initialTaxonomyNodes).toEqual(taxonomy.nodes)
    expect(initialTaxonomyNodes).toHaveLength(taxonomy.nodes.length)
  })
})
