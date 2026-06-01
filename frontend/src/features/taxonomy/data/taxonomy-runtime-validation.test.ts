import { describe, expect, it } from "vitest"

import { createTaxonomyNodeFixture } from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import {
  validateCanonicalTaxonomyBundle,
  validateTaxonomyNodes,
} from "./taxonomy-runtime-validation"

function createBundle({
  nodes = canonicalTaxonomyBundle.taxonomy.nodes,
  revision = "validation-test-revision",
  rootNodeId = "n-iam",
  schemaVersion = 1,
  updatedAt = "2026-05-25T00:00:00.000Z",
}: {
  nodes?: readonly unknown[]
  revision?: string
  rootNodeId?: string
  schemaVersion?: unknown
  updatedAt?: string
} = {}) {
  return {
    format: "iam-atlas-canonical-taxonomy",
    formatVersion: 1,
    taxonomy: {
      nodes,
      revision,
      rootNodeId,
      schemaVersion,
      updatedAt,
    },
  }
}

function expectInvalidCanonicalBundle(value: unknown, message: string) {
  expect(validateCanonicalTaxonomyBundle(value)).toEqual({
    message,
    status: "invalid",
  })
}

describe("taxonomy runtime validation", () => {
  it("validates supported canonical taxonomy bundles and returns sanitized nodes", () => {
    const result = validateCanonicalTaxonomyBundle(createBundle())

    expect(result).toMatchObject({
      status: "valid",
    })

    if (result.status === "invalid") {
      throw new Error(result.message)
    }

    expect(result.bundle.taxonomy.nodes).toEqual(
      canonicalTaxonomyBundle.taxonomy.nodes
    )
    expect(result.bundle.taxonomy.nodes).not.toBe(
      canonicalTaxonomyBundle.taxonomy.nodes
    )
  })

  it.each([
    {
      name: "empty required labels",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        shortLabel: "",
      },
    },
    {
      name: "invalid source URLs",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        anchorSource: {
          cite: "Invalid URL source",
          url: "not-a-url",
        },
      },
    },
    {
      name: "extra node fields",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        derivedChildren: [],
      },
    },
    {
      name: "extra source fields",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        anchorSource: {
          cite: "IAM Atlas project documentation",
          format: "web",
          url: "https://example.invalid/iam-atlas",
        },
      },
    },
  ])("rejects $name", ({ node }) => {
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [node],
      }),
      "The selected taxonomy bundle contains invalid node records."
    )
  })

  it("rejects duplicate identifiers and labels", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    })
    const duplicateIdNode = createTaxonomyNodeFixture({
      id: rootNode.id,
      parentId: rootNode.id,
      shortLabel: "Duplicate Id",
    })
    const duplicateShortLabelNode = createTaxonomyNodeFixture({
      id: "n-duplicate-short-label",
      parentId: rootNode.id,
      shortLabel: "Root",
    })
    const duplicateCaseVariantShortLabelNode = createTaxonomyNodeFixture({
      id: "n-duplicate-case-variant-short-label",
      parentId: rootNode.id,
      shortLabel: "root",
    })
    const duplicateFullLabelNode = createTaxonomyNodeFixture({
      fullLabel: rootNode.fullLabel,
      id: "n-duplicate-full-label",
      parentId: rootNode.id,
      shortLabel: "Duplicate Full Label",
    })

    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, duplicateIdNode],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node identifiers must be unique."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, duplicateShortLabelNode],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node short labels must be unique."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, duplicateCaseVariantShortLabelNode],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node short labels must be unique."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, duplicateFullLabelNode],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node full labels must be unique."
    )
  })

  it("accepts the documented DRBAC and dRBAC short-label case variant", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    })
    const dynamicRbacNode = createTaxonomyNodeFixture({
      fullLabel: "Dynamic RBAC (DRBAC)",
      id: "n-drbac",
      parentId: rootNode.id,
      shortLabel: "DRBAC",
    })
    const distributedRbacNode = createTaxonomyNodeFixture({
      fullLabel: "Distributed RBAC (dRBAC)",
      id: "n-dirbac",
      parentId: rootNode.id,
      shortLabel: "dRBAC",
    })
    const bundle = createBundle({
      nodes: [rootNode, dynamicRbacNode, distributedRbacNode],
      rootNodeId: rootNode.id,
    })

    expect(validateCanonicalTaxonomyBundle(bundle)).toEqual({
      bundle,
      status: "valid",
    })
  })

  it("accepts the documented AuthZ and Access Control Hybrid short-label duplicate", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    })
    const authzHybridNode = createTaxonomyNodeFixture({
      fullLabel: "Hybrid Authorization Strategy",
      id: "n-hybrid",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const accessControlHybridNode = createTaxonomyNodeFixture({
      fullLabel: "Hybrid Access Control",
      id: "n-hybrid-access-control",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const bundle = createBundle({
      nodes: [rootNode, authzHybridNode, accessControlHybridNode],
      rootNodeId: rootNode.id,
    })

    expect(validateCanonicalTaxonomyBundle(bundle)).toEqual({
      bundle,
      status: "valid",
    })
  })

  it("rejects short-label duplicates that resemble documented exceptions but use unapproved nodes", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    })
    const firstHybridNode = createTaxonomyNodeFixture({
      fullLabel: "First Hybrid",
      id: "n-first-hybrid",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const secondHybridNode = createTaxonomyNodeFixture({
      fullLabel: "Second Hybrid",
      id: "n-second-hybrid",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const authzHybridNode = createTaxonomyNodeFixture({
      fullLabel: "Hybrid Authorization Strategy",
      id: "n-hybrid",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const accessControlHybridNode = createTaxonomyNodeFixture({
      fullLabel: "Hybrid Access Control",
      id: "n-hybrid-access-control",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const thirdHybridNode = createTaxonomyNodeFixture({
      fullLabel: "Third Hybrid",
      id: "n-third-hybrid",
      parentId: rootNode.id,
      shortLabel: "Hybrid",
    })
    const firstRbacNode = createTaxonomyNodeFixture({
      fullLabel: "First RBAC",
      id: "n-first-rbac",
      parentId: rootNode.id,
      shortLabel: "DRBAC",
    })
    const secondRbacNode = createTaxonomyNodeFixture({
      fullLabel: "Second RBAC",
      id: "n-second-rbac",
      parentId: rootNode.id,
      shortLabel: "dRBAC",
    })

    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, firstHybridNode, secondHybridNode],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node short labels must be unique."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [
          rootNode,
          authzHybridNode,
          accessControlHybridNode,
          thirdHybridNode,
        ],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node short labels must be unique."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, firstRbacNode, secondRbacNode],
        rootNodeId: rootNode.id,
      }),
      "Taxonomy node short labels must be unique."
    )
  })

  it("rejects invalid hierarchy structures", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    })
    const orphanNode = createTaxonomyNodeFixture({
      id: "n-orphan",
      parentId: "n-missing",
      shortLabel: "Orphan",
    })
    const firstCycleNode = createTaxonomyNodeFixture({
      id: "n-cycle-a",
      parentId: "n-cycle-b",
      shortLabel: "Cycle A",
    })
    const secondCycleNode = createTaxonomyNodeFixture({
      id: "n-cycle-b",
      parentId: "n-cycle-a",
      shortLabel: "Cycle B",
    })

    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode],
        rootNodeId: "n-other-root",
      }),
      "The taxonomy root node must match taxonomy.rootNodeId."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, orphanNode],
        rootNodeId: rootNode.id,
      }),
      "Every non-root taxonomy node must reference an existing parent."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, firstCycleNode, secondCycleNode],
        rootNodeId: rootNode.id,
      }),
      "The taxonomy must not contain parent-child cycles."
    )
  })

  it("rejects zero-root and multi-root node arrays", () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-root",
      parentId: null,
      shortLabel: "Root",
    })
    const parentNode = createTaxonomyNodeFixture({
      id: "n-parent",
      parentId: rootNode.id,
      shortLabel: "Parent",
    })
    const secondRootNode = createTaxonomyNodeFixture({
      id: "n-second-root",
      parentId: null,
      shortLabel: "Second Root",
    })

    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [parentNode],
        rootNodeId: rootNode.id,
      }),
      "The taxonomy must contain exactly one root node."
    )
    expectInvalidCanonicalBundle(
      createBundle({
        nodes: [rootNode, secondRootNode],
        rootNodeId: rootNode.id,
      }),
      "The taxonomy must contain exactly one root node."
    )
  })

  it("validates active snapshot node arrays without requiring root metadata", () => {
    const result = validateTaxonomyNodes(canonicalTaxonomyBundle.taxonomy.nodes)

    expect(result).toMatchObject({
      status: "valid",
    })

    if (result.status === "invalid") {
      throw new Error(result.message)
    }

    expect(result.nodes).toEqual(canonicalTaxonomyBundle.taxonomy.nodes)
    expect(result.nodes).not.toBe(canonicalTaxonomyBundle.taxonomy.nodes)
  })
})
