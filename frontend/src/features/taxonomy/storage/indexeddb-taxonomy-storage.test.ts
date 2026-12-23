import { IDBFactory } from "fake-indexeddb"
import { beforeEach, describe, expect, it } from "vitest"

import {
  canonicalTaxonomyBundle,
  type CanonicalTaxonomyBundle,
} from "@/features/taxonomy/data/canonical-taxonomy"
import {
  createTaxonomyNodeFormValueFromNode,
  createTaxonomyNodeFromForm,
  updateTaxonomyNodeFromForm,
} from "@/features/taxonomy/model/taxonomy-node-create"
import { deleteTaxonomyNodeSubtree } from "@/features/taxonomy/model/taxonomy-node-delete"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import {
  assertCreatedTaxonomyNodeResult,
  assertDeletedTaxonomyNodeResult,
  assertUpdatedTaxonomyNodeResult,
  assertValidTaxonomyTree,
  createDeletionTaxonomyFixture,
  createTaxonomyNodeFixture,
  createValidTaxonomyNodeFormValue,
  createWideTaxonomyFixture,
} from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"
import {
  expectOperationWithinBudget,
  measureAsyncOperationMs,
} from "@test/vitest/assertions/performance-budget"

import {
  createIndexedDbTaxonomyStorage,
  TAXONOMY_SNAPSHOT_STORE_NAME,
} from "./indexeddb-taxonomy-storage"
import {
  createTaxonomySnapshotFromCanonicalBundle,
  prepareTaxonomySnapshotForSave,
} from "./taxonomy-snapshot"
import {
  ACTIVE_TAXONOMY_SNAPSHOT_ID,
  TaxonomySnapshotWriteConflictError,
  type TaxonomySnapshot,
} from "./taxonomy-storage"

const databaseName = "iam-atlas-taxonomy-test"
const persistenceBudgetMs = 100
const previousCanonicalRevision = "previous-canonical-revision"

function createCanonicalBundle(
  revision: string,
  nodes: readonly TaxonomyNode[] = canonicalTaxonomyBundle.taxonomy.nodes
): CanonicalTaxonomyBundle {
  return {
    ...canonicalTaxonomyBundle,
    taxonomy: {
      ...canonicalTaxonomyBundle.taxonomy,
      nodes,
      revision,
      updatedAt: "2026-05-18T00:00:00.000Z",
    },
  }
}

function waitForTransaction(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Test transaction aborted."))
    }
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Test transaction failed."))
    }
    transaction.oncomplete = () => {
      resolve()
    }
  })
}

function openTestDatabase(indexedDBFactory: IDBFactory) {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDBFactory.open(databaseName, 1)

    request.onerror = () => {
      reject(request.error ?? new Error("Failed to open test database."))
    }
    request.onupgradeneeded = () => {
      request.result.createObjectStore(TAXONOMY_SNAPSHOT_STORE_NAME, {
        keyPath: "id",
      })
    }
    request.onsuccess = () => {
      resolve(request.result)
    }
  })
}

async function putRawSnapshot(
  indexedDBFactory: IDBFactory,
  snapshot: Record<string, unknown>
) {
  const database = await openTestDatabase(indexedDBFactory)
  const transaction = database.transaction(
    TAXONOMY_SNAPSHOT_STORE_NAME,
    "readwrite"
  )
  const completion = waitForTransaction(transaction)

  transaction.objectStore(TAXONOMY_SNAPSHOT_STORE_NAME).put(snapshot)
  await completion
  database.close()
}

async function readRawSnapshot(indexedDBFactory: IDBFactory) {
  const database = await openTestDatabase(indexedDBFactory)
  const transaction = database.transaction(
    TAXONOMY_SNAPSHOT_STORE_NAME,
    "readonly"
  )
  const completion = waitForTransaction(transaction)
  const request = transaction
    .objectStore(TAXONOMY_SNAPSHOT_STORE_NAME)
    .get(ACTIVE_TAXONOMY_SNAPSHOT_ID)
  const result = await new Promise<Record<string, unknown> | undefined>(
    (resolve, reject) => {
      request.onerror = () => {
        reject(request.error ?? new Error("Failed to read raw snapshot."))
      }
      request.onsuccess = () => {
        resolve(request.result as Record<string, unknown> | undefined)
      }
    }
  )

  await completion
  database.close()

  return result
}

describe("indexedDbTaxonomyStorage", () => {
  let indexedDBFactory: IDBFactory

  beforeEach(() => {
    indexedDBFactory = new IDBFactory()
  })

  function createStorage(
    bundle: CanonicalTaxonomyBundle = canonicalTaxonomyBundle
  ) {
    return createIndexedDbTaxonomyStorage({
      canonicalTaxonomyBundle: bundle,
      databaseName,
      indexedDBFactory,
    })
  }

  async function expectStoredSnapshotRejectedWithoutRewrite({
    expectedStoredSnapshot,
    snapshot,
  }: {
    expectedStoredSnapshot: Record<string, unknown>
    snapshot: Record<string, unknown>
  }) {
    await putRawSnapshot(indexedDBFactory, snapshot)

    await expect(createStorage().loadSnapshot()).rejects.toThrow(
      "The stored taxonomy snapshot is invalid."
    )

    expect(await readRawSnapshot(indexedDBFactory)).toMatchObject(
      expectedStoredSnapshot
    )
  }

  it("initializes an empty database from canonical JSON", async () => {
    const result = await createStorage().loadSnapshot()

    expect(result.status).toBe("initialized")
    expect(result.snapshot).toMatchObject({
      baseCanonicalRevision: canonicalTaxonomyBundle.taxonomy.revision,
      id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
      schemaVersion: canonicalTaxonomyBundle.taxonomy.schemaVersion,
      updatedAt: canonicalTaxonomyBundle.taxonomy.updatedAt,
    })
    expect(result.snapshot.nodes).toHaveLength(
      canonicalTaxonomyBundle.taxonomy.nodes.length
    )
    expect(result.snapshot.nodesFingerprint).toBe(
      result.snapshot.baseCanonicalFingerprint
    )
  })

  it("loads an existing current snapshot without replacing it", async () => {
    const storage = createStorage()
    const initializedResult = await storage.loadSnapshot()
    const loadedResult = await storage.loadSnapshot()

    expect(loadedResult.status).toBe("loaded-current")
    expect(loadedResult.snapshot).toEqual(initializedResult.snapshot)
  })

  it("saves a changed full snapshot and loads it back", async () => {
    const storage = createStorage()
    const initializedResult = await storage.loadSnapshot()
    const changedNodes = initializedResult.snapshot.nodes.map((node) =>
      node.id === "n-identity-retrieval"
        ? {
            ...node,
            notes: "Reviewed in local IndexedDB storage test.",
          }
        : node
    )
    const savedSnapshot = await storage.saveSnapshot(
      {
        ...initializedResult.snapshot,
        nodes: changedNodes,
        updatedAt: "2026-05-18T01:00:00.000Z",
      },
      {
        expectedNodesFingerprint: initializedResult.snapshot.nodesFingerprint,
      }
    )
    const loadedResult = await storage.loadSnapshot()

    expect(savedSnapshot.nodesFingerprint).not.toBe(
      initializedResult.snapshot.nodesFingerprint
    )
    expect(loadedResult.status).toBe("loaded-current")
    expect(loadedResult.snapshot.updatedAt).toBe("2026-05-18T01:00:00.000Z")
    expect(
      loadedResult.snapshot.nodes.find(
        (node) => node.id === "n-identity-retrieval"
      )?.notes
    ).toBe("Reviewed in local IndexedDB storage test.")
  })

  it("rejects stale full-snapshot saves without overwriting the active snapshot", async () => {
    const storage = createStorage()
    const initializedResult = await storage.loadSnapshot()
    const firstChangedNodes = initializedResult.snapshot.nodes.map((node) =>
      node.id === "n-identity-retrieval"
        ? {
            ...node,
            notes: "First guarded write.",
          }
        : node
    )
    const secondChangedNodes = initializedResult.snapshot.nodes.map((node) =>
      node.id === "n-identity-retrieval"
        ? {
            ...node,
            notes: "Stale guarded write.",
          }
        : node
    )
    const savedSnapshot = await storage.saveSnapshot(
      {
        ...initializedResult.snapshot,
        nodes: firstChangedNodes,
        updatedAt: "2026-05-18T01:00:00.000Z",
      },
      {
        expectedNodesFingerprint: initializedResult.snapshot.nodesFingerprint,
      }
    )

    await expect(
      storage.saveSnapshot(
        {
          ...initializedResult.snapshot,
          nodes: secondChangedNodes,
          updatedAt: "2026-05-18T02:00:00.000Z",
        },
        {
          expectedNodesFingerprint: initializedResult.snapshot.nodesFingerprint,
        }
      )
    ).rejects.toBeInstanceOf(TaxonomySnapshotWriteConflictError)

    const loadedResult = await storage.loadSnapshot()

    expect(loadedResult.snapshot).toEqual(savedSnapshot)
    expect(
      loadedResult.snapshot.nodes.find(
        (node) => node.id === "n-identity-retrieval"
      )?.notes
    ).toBe("First guarded write.")
  })

  it("keeps a customized snapshot whose source URL an earlier version accepted", async () => {
    const [rootNode, ...otherNodes] = canonicalTaxonomyBundle.taxonomy.nodes
    const customizedSnapshot = {
      ...createTaxonomySnapshotFromCanonicalBundle(canonicalTaxonomyBundle),
      nodes: [
        {
          ...rootNode,
          anchorSource: {
            cite: "Boe et al., 2022",
            url: "urn:isbn:0451450523",
          },
        },
        ...otherNodes,
      ],
    }

    await putRawSnapshot(indexedDBFactory, customizedSnapshot)

    await expect(createStorage().loadSnapshot()).resolves.toMatchObject({
      snapshot: { nodes: customizedSnapshot.nodes },
    })
  })

  it("rejects invalid stored snapshots instead of normalizing corrupted data", async () => {
    await expectStoredSnapshotRejectedWithoutRewrite({
      expectedStoredSnapshot: {
        id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
        nodes: "not-node-records",
      },
      snapshot: {
        id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
        nodes: "not-node-records",
      },
    })
  })

  it("rejects array-shaped stored snapshots with invalid node records", async () => {
    const invalidSnapshot = {
      ...createTaxonomySnapshotFromCanonicalBundle(canonicalTaxonomyBundle),
      nodes: [
        {
          ...canonicalTaxonomyBundle.taxonomy.nodes[0],
          supportingSources: "not-source-records",
        },
      ],
    }

    await expectStoredSnapshotRejectedWithoutRewrite({
      expectedStoredSnapshot: {
        nodes: [
          expect.objectContaining({
            supportingSources: "not-source-records",
          }),
        ],
      },
      snapshot: invalidSnapshot as unknown as Record<string, unknown>,
    })
  })

  it("rejects array-shaped stored snapshots with invalid hierarchy records", async () => {
    const rootNode = createTaxonomyNodeFixture({
      id: "n-invalid-snapshot-root",
      parentId: null,
      shortLabel: "Invalid Snapshot Root",
    })
    const orphanNode = createTaxonomyNodeFixture({
      id: "n-invalid-snapshot-orphan",
      parentId: "n-missing-parent",
      shortLabel: "Invalid Snapshot Orphan",
    })

    await expectStoredSnapshotRejectedWithoutRewrite({
      expectedStoredSnapshot: {
        nodes: [
          expect.objectContaining({
            id: rootNode.id,
          }),
          expect.objectContaining({
            parentId: "n-missing-parent",
          }),
        ],
      },
      snapshot: {
        ...createTaxonomySnapshotFromCanonicalBundle(canonicalTaxonomyBundle),
        nodes: [rootNode, orphanNode],
      } as unknown as Record<string, unknown>,
    })
  })

  it("persists a created node in a 1,000-node snapshot within 100 ms", async () => {
    const fixture = createWideTaxonomyFixture({
      childCount: 998,
      parentId: "n-create-persistence-parent",
      parentLabel: "Create Persistence Parent",
      rootId: "n-create-persistence-root",
      rootLabel: "Create Persistence Root",
    })
    const storage = createStorage(
      createCanonicalBundle("create-persistence-scenario", fixture.nodes)
    )
    const initializedResult = await storage.loadSnapshot()
    const creationResult = assertCreatedTaxonomyNodeResult(
      createTaxonomyNodeFromForm({
        generateNodeId: () => "created-persistence-node",
        nodes: initializedResult.snapshot.nodes,
        parentId: fixture.parentNode.id,
        value: createValidTaxonomyNodeFormValue({
          parentId: fixture.parentNode.id,
          shortLabel: "Created Persistence Node",
        }),
      })
    )

    const { durationMs, result: savedSnapshot } = await measureAsyncOperationMs(
      () =>
        storage.saveSnapshot(
          {
            ...initializedResult.snapshot,
            nodes: creationResult.nodes,
            updatedAt: "2026-05-25T00:01:00.000Z",
          },
          {
            expectedNodesFingerprint:
              initializedResult.snapshot.nodesFingerprint,
          }
        )
    )

    expectOperationWithinBudget(durationMs, persistenceBudgetMs)
    expect(
      savedSnapshot.nodes.some(
        (node) => node.id === "n-created-persistence-node"
      )
    ).toBe(true)
    assertValidTaxonomyTree(savedSnapshot.nodes)
  })

  it("persists a modified node in a 1,000-node snapshot within 100 ms", async () => {
    const fixture = createWideTaxonomyFixture({
      childCount: 998,
      parentId: "n-modify-persistence-parent",
      parentLabel: "Modify Persistence Parent",
      rootId: "n-modify-persistence-root",
      rootLabel: "Modify Persistence Root",
    })
    const storage = createStorage(
      createCanonicalBundle("modify-persistence-scenario", fixture.nodes)
    )
    const initializedResult = await storage.loadSnapshot()
    const modifiedNode = initializedResult.snapshot.nodes.find(
      (node) => node.id === fixture.childNodes[500]?.id
    )

    if (!modifiedNode) {
      throw new Error("Expected a node to modify in the fixture.")
    }

    const updateResult = assertUpdatedTaxonomyNodeResult(
      updateTaxonomyNodeFromForm({
        nodeId: modifiedNode.id,
        nodes: initializedResult.snapshot.nodes,
        value: {
          ...createTaxonomyNodeFormValueFromNode(modifiedNode),
          description: "Modified persistence scenario metadata.",
          fullLabel: "Modified Persistence Node",
          shortLabel: "Modified Persistence Node",
        },
      })
    )

    const { durationMs, result: savedSnapshot } = await measureAsyncOperationMs(
      () =>
        storage.saveSnapshot(
          {
            ...initializedResult.snapshot,
            nodes: updateResult.nodes,
            updatedAt: "2026-05-25T00:01:00.000Z",
          },
          {
            expectedNodesFingerprint:
              initializedResult.snapshot.nodesFingerprint,
          }
        )
    )

    expectOperationWithinBudget(durationMs, persistenceBudgetMs)
    expect(
      savedSnapshot.nodes.find((node) => node.id === modifiedNode.id)
    ).toMatchObject({
      description: "Modified persistence scenario metadata.",
      fullLabel: "Modified Persistence Node",
      shortLabel: "Modified Persistence Node",
    })
    assertValidTaxonomyTree(savedSnapshot.nodes)
  })

  it("persists deletion of a subtree from a 1,000-node snapshot within 100 ms", async () => {
    const fixture = createDeletionTaxonomyFixture(1_000)
    const storage = createStorage(
      createCanonicalBundle("delete-persistence-scenario", fixture.nodes)
    )
    const initializedResult = await storage.loadSnapshot()
    const deletionResult = assertDeletedTaxonomyNodeResult(
      deleteTaxonomyNodeSubtree({
        nodeId: fixture.deletedNode.id,
        nodes: initializedResult.snapshot.nodes,
      })
    )

    const { durationMs, result: savedSnapshot } = await measureAsyncOperationMs(
      () =>
        storage.saveSnapshot(
          {
            ...initializedResult.snapshot,
            nodes: deletionResult.nodes,
            updatedAt: "2026-05-25T00:01:00.000Z",
          },
          {
            expectedNodesFingerprint:
              initializedResult.snapshot.nodesFingerprint,
          }
        )
    )
    const savedNodeIds = savedSnapshot.nodes.map((node) => node.id)

    expectOperationWithinBudget(durationMs, persistenceBudgetMs)
    expect(savedNodeIds).not.toContain(fixture.deletedNode.id)
    expect(savedNodeIds).not.toContain(fixture.deletedChildNode.id)
    assertValidTaxonomyTree(savedSnapshot.nodes)
  })

  it("auto-upgrades an older clean snapshot to the newer canonical revision", async () => {
    const previousCanonicalBundle = createCanonicalBundle(
      previousCanonicalRevision
    )
    const oldCleanSnapshot = createTaxonomySnapshotFromCanonicalBundle(
      previousCanonicalBundle
    )

    await putRawSnapshot(
      indexedDBFactory,
      oldCleanSnapshot as unknown as Record<string, unknown>
    )

    const result = await createStorage().loadSnapshot()
    const storedSnapshot = await readRawSnapshot(indexedDBFactory)

    expect(result.status).toBe("upgraded-clean")
    expect(result.snapshot.baseCanonicalRevision).toBe(
      canonicalTaxonomyBundle.taxonomy.revision
    )
    expect(storedSnapshot?.baseCanonicalRevision).toBe(
      canonicalTaxonomyBundle.taxonomy.revision
    )
  })

  it("preserves an older customized snapshot", async () => {
    const previousCanonicalBundle = createCanonicalBundle(
      previousCanonicalRevision
    )
    const oldCleanSnapshot = createTaxonomySnapshotFromCanonicalBundle(
      previousCanonicalBundle
    )
    const customizedSnapshot = prepareTaxonomySnapshotForSave({
      ...oldCleanSnapshot,
      nodes: oldCleanSnapshot.nodes.map((node) =>
        node.id === "n-iam"
          ? {
              ...node,
              shortLabel: "Custom IAM",
            }
          : node
      ),
    })

    await putRawSnapshot(
      indexedDBFactory,
      customizedSnapshot as unknown as Record<string, unknown>
    )

    const result = await createStorage().loadSnapshot()
    const storedSnapshot = (await readRawSnapshot(
      indexedDBFactory
    )) as unknown as TaxonomySnapshot

    expect(result.status).toBe("outdated-customized")
    expect(result.snapshot.baseCanonicalRevision).toBe(
      previousCanonicalRevision
    )
    expect(result.snapshot.nodes[0]?.shortLabel).toBe("Custom IAM")
    expect(storedSnapshot.baseCanonicalRevision).toBe(previousCanonicalRevision)
    expect(storedSnapshot.nodes[0]?.shortLabel).toBe("Custom IAM")
  })

  it("preserves older snapshots with missing fingerprint metadata", async () => {
    const previousCanonicalBundle = createCanonicalBundle(
      previousCanonicalRevision
    )
    const oldCleanSnapshot = createTaxonomySnapshotFromCanonicalBundle(
      previousCanonicalBundle
    )
    const snapshotWithoutFingerprint: Record<string, unknown> = {
      ...oldCleanSnapshot,
    }

    delete snapshotWithoutFingerprint.nodesFingerprint

    await putRawSnapshot(indexedDBFactory, snapshotWithoutFingerprint)

    const result = await createStorage().loadSnapshot()
    const storedSnapshot = await readRawSnapshot(indexedDBFactory)

    expect(result.status).toBe("outdated-customized")
    expect(result.snapshot.baseCanonicalRevision).toBe(
      previousCanonicalRevision
    )
    expect(result.snapshot.nodes[0]?.shortLabel).toBe("IAM")
    expect(storedSnapshot).not.toHaveProperty("nodesFingerprint")
  })
})
