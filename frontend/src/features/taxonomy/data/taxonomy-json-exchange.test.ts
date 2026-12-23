import { IDBFactory } from "fake-indexeddb"
import { describe, expect, it } from "vitest"

import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
} from "@/features/taxonomy/graph/taxonomy-graph"
import { createIndexedDbTaxonomyStorage } from "@/features/taxonomy/storage/indexeddb-taxonomy-storage"
import {
  assertValidTaxonomyTree,
  createTaxonomyNodeFixture,
  createWideTaxonomyFixture,
} from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"
import {
  expectOperationWithinBudget,
  measureAsyncOperationMs,
  measureSyncOperationMs,
} from "@test/vitest/assertions/performance-budget"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import canonicalTaxonomyJson from "./canonical-taxonomy.json?raw"
import {
  createCanonicalTaxonomyBundleFromSnapshot,
  createTaxonomyJsonExportFilename,
  createTaxonomySnapshotFromImportedBundle,
  parseCanonicalTaxonomyBundleJson,
  stringifyCanonicalTaxonomyBundle,
} from "./taxonomy-json-exchange"

import {
  createTaxonomyNodesFingerprint,
  createTaxonomySnapshotFromCanonicalBundle,
  prepareTaxonomySnapshotForSave,
} from "../storage/taxonomy-snapshot"

describe("taxonomy JSON exchange", () => {
  const canonicalSnapshot = createTaxonomySnapshotFromCanonicalBundle(
    canonicalTaxonomyBundle
  )

  function createBundle({
    nodes = canonicalTaxonomyBundle.taxonomy.nodes,
    revision = "import-test-revision",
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

  function expectValidBundle(jsonValue: unknown) {
    const result = parseCanonicalTaxonomyBundleJson(JSON.stringify(jsonValue))

    if (result.status === "invalid") {
      throw new Error(result.message)
    }

    return result.bundle
  }

  function expectInvalidBundle(jsonValue: unknown) {
    expect(
      parseCanonicalTaxonomyBundleJson(JSON.stringify(jsonValue))
    ).toMatchObject({
      status: "invalid",
    })
  }

  function expectInvalidJson(json: string, message: string) {
    expect(parseCanonicalTaxonomyBundleJson(json)).toMatchObject({
      message,
      status: "invalid",
    })
  }

  function createThousandNodeTaxonomySnapshot() {
    const fixture = createWideTaxonomyFixture({
      childCount: 998,
      parentId: "n-json-exchange-parent",
      parentLabel: "JSON Exchange Parent",
      rootId: "n-json-exchange-root",
      rootLabel: "JSON Exchange Root",
    })

    return prepareTaxonomySnapshotForSave({
      ...canonicalSnapshot,
      nodes: fixture.nodes,
      updatedAt: "2026-05-25T00:00:00.000Z",
    })
  }

  it("exports an active snapshot as a canonical taxonomy bundle without IndexedDB metadata", () => {
    const customizedSnapshot = prepareTaxonomySnapshotForSave({
      ...canonicalSnapshot,
      nodes: canonicalSnapshot.nodes.map((node) =>
        node.id === "n-identity-retrieval"
          ? {
              ...node,
              notes: "Reviewed for JSON export.",
            }
          : node
      ),
      updatedAt: "2026-05-25T10:15:30.456Z",
    })
    const bundle = createCanonicalTaxonomyBundleFromSnapshot(customizedSnapshot)
    const serializedBundle = JSON.stringify(bundle)

    expect(bundle).toMatchObject({
      format: "iam-atlas-canonical-taxonomy",
      formatVersion: 1,
      taxonomy: {
        revision: "local-2026-05-25T10-15-30-456Z",
        rootNodeId: "n-iam",
        schemaVersion: 1,
        updatedAt: "2026-05-25T10:15:30.456Z",
      },
    })
    expect(bundle.taxonomy.nodes).toHaveLength(canonicalSnapshot.nodes.length)
    expect(serializedBundle).not.toContain("active-local-taxonomy")
    expect(serializedBundle).not.toContain("baseCanonicalFingerprint")
    expect(serializedBundle).not.toContain("baseCanonicalRevision")
    expect(serializedBundle).not.toContain("nodesFingerprint")
  })

  it("keeps the base canonical revision when exporting a clean canonical snapshot", () => {
    expect(
      createCanonicalTaxonomyBundleFromSnapshot(canonicalSnapshot).taxonomy
        .revision
    ).toBe(canonicalTaxonomyBundle.taxonomy.revision)
  })

  it("TAX-FEAT-05-REQ-11 exports the unchanged canonical taxonomy as an identical file", async () => {
    const storage = createIndexedDbTaxonomyStorage({
      canonicalTaxonomyBundle,
      databaseName: "iam-atlas-taxonomy-json-identical-export",
      indexedDBFactory: new IDBFactory(),
    })

    await storage.loadSnapshot()

    const { snapshot } = await storage.loadSnapshot()

    expect(
      stringifyCanonicalTaxonomyBundle(
        createCanonicalTaxonomyBundleFromSnapshot(snapshot)
      )
    ).toBe(canonicalTaxonomyJson)
  })

  it("creates filesystem-safe export filenames", () => {
    expect(
      createTaxonomyJsonExportFilename(new Date("2026-05-25T10:15:30.456Z"))
    ).toBe("iam-atlas-taxonomy-2026-05-25T10-15-30-456Z.json")
  })

  it("replaces taxonomy records from an imported bundle while preserving local base metadata", () => {
    const currentSnapshot = prepareTaxonomySnapshotForSave({
      ...canonicalSnapshot,
      nodes: canonicalSnapshot.nodes.map((node) =>
        node.id === "n-identity-retrieval"
          ? {
              ...node,
              fullLabel: "Current Identity Retrieval",
              shortLabel: "Current Retrieval",
            }
          : node
      ),
      updatedAt: "2026-05-24T00:00:00.000Z",
    })
    const importedNodes = canonicalTaxonomyBundle.taxonomy.nodes.map((node) =>
      node.id === "n-identity-retrieval"
        ? {
            ...node,
            fullLabel: "Imported Identity Retrieval",
            shortLabel: "Imported Retrieval",
          }
        : node
    )
    const importedBundle = expectValidBundle(
      createBundle({
        nodes: importedNodes,
        revision: "imported-review-revision",
        updatedAt: "2026-05-25T00:00:00.000Z",
      })
    )
    const importedSnapshot = createTaxonomySnapshotFromImportedBundle({
      bundle: importedBundle,
      currentSnapshot,
    })

    expect(importedSnapshot).toMatchObject({
      baseCanonicalFingerprint: currentSnapshot.baseCanonicalFingerprint,
      baseCanonicalRevision: currentSnapshot.baseCanonicalRevision,
      schemaVersion: importedBundle.taxonomy.schemaVersion,
      updatedAt: "2026-05-25T00:00:00.000Z",
    })
    expect(importedSnapshot.nodes).toEqual(importedBundle.taxonomy.nodes)
    expect(importedSnapshot.nodes).not.toEqual(currentSnapshot.nodes)
    expect(importedSnapshot.baseCanonicalRevision).not.toBe(
      importedBundle.taxonomy.revision
    )
    expect(importedSnapshot.nodesFingerprint).toBe(
      createTaxonomyNodesFingerprint(importedBundle.taxonomy.nodes)
    )
    expect(importedSnapshot.nodesFingerprint).not.toBe(
      currentSnapshot.nodesFingerprint
    )
  })

  it.each([
    {
      json: "{",
      message: "The selected file is not valid JSON.",
      name: "malformed JSON text",
    },
    {
      json: "[]",
      message: "The selected JSON file must contain an object.",
      name: "top-level arrays",
    },
    {
      json: "null",
      message: "The selected JSON file must contain an object.",
      name: "top-level null",
    },
  ])("rejects $name", ({ json, message }) => {
    expectInvalidJson(json, message)
  })

  it("rejects bundles without taxonomy data", () => {
    const bundleWithoutTaxonomy = createBundle() as Record<string, unknown>

    delete bundleWithoutTaxonomy.taxonomy

    expectInvalidBundle(bundleWithoutTaxonomy)
  })

  it("rejects unsupported bundle metadata and raw IndexedDB snapshots", () => {
    expectInvalidBundle({ ...createBundle(), format: "other-format" })
    expectInvalidBundle({ ...createBundle(), formatVersion: 2 })
    expectInvalidBundle(
      createBundle({
        schemaVersion: 2,
      })
    )
    expectInvalidBundle(canonicalSnapshot)
  })

  it("rejects missing metadata and invalid node records", () => {
    const bundleWithoutRevision = createBundle() as Record<string, unknown>
    const taxonomy = bundleWithoutRevision.taxonomy as Record<string, unknown>

    delete taxonomy.revision

    expectInvalidBundle(bundleWithoutRevision)
    expectInvalidBundle(
      createBundle({
        nodes: [
          {
            ...canonicalTaxonomyBundle.taxonomy.nodes[0],
            shortLabel: "",
          },
        ],
      })
    )
    expectInvalidBundle(
      createBundle({
        nodes: [
          {
            ...canonicalTaxonomyBundle.taxonomy.nodes[0],
            anchorSource: {
              cite: "Invalid URL source",
              url: "not-a-url",
            },
          },
        ],
      })
    )
  })

  it.each([
    {
      name: "anchor sources with unknown fields",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        anchorSource: {
          cite: "IAM Atlas project documentation",
          format: "web",
          url: "https://example.invalid/iam-atlas",
        },
      },
    },
    {
      name: "supporting sources that are not arrays",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        supportingSources: {
          cite: "IAM Atlas project documentation",
          url: "https://example.invalid/iam-atlas",
        },
      },
    },
    {
      name: "supporting sources with incomplete records",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        supportingSources: [
          {
            cite: "",
            url: "https://example.invalid/iam-atlas",
          },
        ],
      },
    },
    {
      name: "non-string notes",
      node: {
        ...canonicalTaxonomyBundle.taxonomy.nodes[0],
        notes: 42,
      },
    },
  ])("rejects $name", ({ node }) => {
    expectInvalidBundle(
      createBundle({
        nodes: [node],
      })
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
    const firstLabelNode = createTaxonomyNodeFixture({
      id: "n-first-label",
      parentId: rootNode.id,
      shortLabel: "Duplicate Label",
    })
    const secondLabelNode = createTaxonomyNodeFixture({
      fullLabel: "duplicate label",
      id: "n-second-label",
      parentId: rootNode.id,
      shortLabel: "duplicate label",
    })

    expectInvalidBundle(
      createBundle({
        nodes: [rootNode, duplicateIdNode],
        rootNodeId: rootNode.id,
      })
    )
    expectInvalidBundle(
      createBundle({
        nodes: [rootNode, firstLabelNode, secondLabelNode],
        rootNodeId: rootNode.id,
      })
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

    expectInvalidBundle(
      createBundle({
        rootNodeId: "n-other-root",
      })
    )
    expectInvalidBundle(
      createBundle({
        nodes: [rootNode, orphanNode],
        rootNodeId: rootNode.id,
      })
    )
    expectInvalidBundle(
      createBundle({
        nodes: [rootNode, firstCycleNode, secondCycleNode],
        rootNodeId: rootNode.id,
      })
    )
  })

  it("rejects taxonomy bundles with zero or multiple root nodes", () => {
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
    const childNode = createTaxonomyNodeFixture({
      id: "n-child",
      parentId: parentNode.id,
      shortLabel: "Child",
    })

    expectInvalidBundle(
      createBundle({
        nodes: [parentNode, childNode],
        rootNodeId: rootNode.id,
      })
    )
    expectInvalidBundle(
      createBundle({
        nodes: [rootNode, secondRootNode],
        rootNodeId: rootNode.id,
      })
    )
  })

  it("exports a 1,000-node canonical taxonomy JSON bundle within 200 ms", () => {
    const wideSnapshot = createThousandNodeTaxonomySnapshot()

    const { durationMs, result: json } = measureSyncOperationMs(() =>
      stringifyCanonicalTaxonomyBundle(
        createCanonicalTaxonomyBundleFromSnapshot(wideSnapshot)
      )
    )

    expectOperationWithinBudget(durationMs, 200)
    expect(JSON.parse(json)).toMatchObject({
      format: "iam-atlas-canonical-taxonomy",
      formatVersion: 1,
      taxonomy: {
        rootNodeId: "n-json-exchange-root",
        schemaVersion: 1,
      },
    })
  })

  it("TAX-FEAT-05-QS-PER-01 imports and refreshes a 1,000-node taxonomy within 500 ms", async () => {
    const wideSnapshot = createThousandNodeTaxonomySnapshot()
    const json = stringifyCanonicalTaxonomyBundle(
      createCanonicalTaxonomyBundleFromSnapshot(wideSnapshot)
    )
    const storage = createIndexedDbTaxonomyStorage({
      canonicalTaxonomyBundle,
      databaseName: "iam-atlas-taxonomy-json-import-performance",
      indexedDBFactory: new IDBFactory(),
    })
    const currentSnapshot = (await storage.loadSnapshot()).snapshot

    async function importAndRefreshTaxonomy() {
      const importResult = parseCanonicalTaxonomyBundleJson(json)

      if (importResult.status === "invalid") {
        throw new Error(importResult.message)
      }

      const importedSnapshot = createTaxonomySnapshotFromImportedBundle({
        bundle: importResult.bundle,
        currentSnapshot,
      })
      const savedSnapshot = await storage.saveSnapshot(importedSnapshot, {
        expectedNodesFingerprint: currentSnapshot.nodesFingerprint,
      })
      const expandedNodeIds = deriveExpandableTaxonomyNodeIds(
        savedSnapshot.nodes
      )
      const graph = deriveTaxonomyGraph(savedSnapshot.nodes, {
        expandedNodeIds,
      })

      return {
        graph,
        savedSnapshot,
      }
    }

    const { durationMs, result } = await measureAsyncOperationMs(
      importAndRefreshTaxonomy
    )

    expectOperationWithinBudget(durationMs, 500)
    expect(result.savedSnapshot.nodes).toEqual(wideSnapshot.nodes)
    expect(result.graph.nodes).toHaveLength(1_000)
    assertValidTaxonomyTree(result.savedSnapshot.nodes)
  })
})
