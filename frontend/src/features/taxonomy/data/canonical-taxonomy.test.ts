import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import { initialTaxonomyNodes } from "./initial-taxonomy"
import { validateCanonicalTaxonomyBundle } from "./taxonomy-runtime-validation"

const targetIdentityManagementNodeIds = [
  "n-iam",
  "n-identity-management",
  "n-identity-provisioning",
  "n-identity-registration",
  "n-identity-maintenance",
  "n-identity-storage",
  "n-identity-retrieval",
  "n-identity-update",
  "n-operation-approval",
  "n-single-level-approval",
  "n-multi-level-approval",
  "n-conditional-approval",
  "n-group-approval",
  "n-automated-approval",
  "n-self-service",
  "n-password-management",
  "n-identity-deprovisioning",
  "n-identity-revocation",
] as const

const removedDummyNodeIds = [
  "n-access-management",
  "n-access-control",
  "n-authentication",
  "n-authorization",
] as const

function expectAbsoluteUrl(url: string) {
  expect(() => new URL(url)).not.toThrow()
}

describe("canonical taxonomy bundle", () => {
  it("bundles the versioned canonical IAM taxonomy data", () => {
    const { taxonomy } = canonicalTaxonomyBundle
    const nodeIds = taxonomy.nodes.map((node) => node.id)
    const shortLabels = taxonomy.nodes.map((node) =>
      node.shortLabel.toLocaleLowerCase()
    )
    const fullLabels = taxonomy.nodes.map((node) =>
      node.fullLabel.toLocaleLowerCase()
    )
    const selfServiceNode = taxonomy.nodes.find(
      (node) => node.id === "n-self-service"
    )

    expect(canonicalTaxonomyBundle).toMatchObject({
      format: "iam-atlas-canonical-taxonomy",
      formatVersion: 1,
      taxonomy: {
        rootNodeId: "n-iam",
        schemaVersion: 1,
      },
    })
    expect(validateCanonicalTaxonomyBundle(canonicalTaxonomyBundle)).toEqual({
      bundle: canonicalTaxonomyBundle,
      status: "valid",
    })
    expect(taxonomy.revision.length).toBeGreaterThan(0)
    expect(Number.isNaN(Date.parse(taxonomy.updatedAt))).toBe(false)
    expect(taxonomy.nodes).toHaveLength(18)
    expect(taxonomy.nodes.some((node) => node.id === taxonomy.rootNodeId)).toBe(
      true
    )
    expect(nodeIds).toEqual(
      expect.arrayContaining([...targetIdentityManagementNodeIds])
    )
    for (const removedNodeId of removedDummyNodeIds) {
      expect(nodeIds).not.toContain(removedNodeId)
    }
    expect(new Set(shortLabels).size).toBe(shortLabels.length)
    expect(new Set(fullLabels).size).toBe(fullLabels.length)
    for (const node of taxonomy.nodes) {
      expect(node.description.trim().length).toBeGreaterThan(0)
      expect(node.description).not.toMatch(/\b(?:node tag|zotero tag|tagged)\b/i)
      expectAbsoluteUrl(node.anchorSource.url)
      for (const supportingSource of node.supportingSources) {
        expectAbsoluteUrl(supportingSource.url)
      }
    }
    expect(selfServiceNode?.description).toContain("Evidence review pending")
    expect(initialTaxonomyNodes).toEqual(taxonomy.nodes)
    expect(initialTaxonomyNodes).toHaveLength(taxonomy.nodes.length)
  })
})
