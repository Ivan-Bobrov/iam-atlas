import { IDBFactory } from "fake-indexeddb"
import { beforeEach, describe, expect, it } from "vitest"

import {
  canonicalTaxonomyBundle,
  type CanonicalTaxonomyBundle,
} from "@/features/taxonomy/data/canonical-taxonomy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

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
  type TaxonomySnapshot,
} from "./taxonomy-storage"

const databaseName = "iam-atlas-taxonomy-test"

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

  it("initializes an empty database from canonical JSON", async () => {
    const result = await createStorage().loadSnapshot()

    expect(result.status).toBe("initialized")
    expect(result.snapshot).toMatchObject({
      baseCanonicalRevision: "test-data-v1",
      id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
      schemaVersion: 1,
      updatedAt: "2026-05-18T00:00:00.000Z",
    })
    expect(result.snapshot.nodes).toHaveLength(9)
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
      node.id === "n-authentication"
        ? {
            ...node,
            notes: "Reviewed in local IndexedDB storage test.",
          }
        : node
    )
    const savedSnapshot = await storage.saveSnapshot({
      ...initializedResult.snapshot,
      nodes: changedNodes,
      updatedAt: "2026-05-18T01:00:00.000Z",
    })
    const loadedResult = await storage.loadSnapshot()

    expect(savedSnapshot.nodesFingerprint).not.toBe(
      initializedResult.snapshot.nodesFingerprint
    )
    expect(loadedResult.status).toBe("loaded-current")
    expect(loadedResult.snapshot.updatedAt).toBe("2026-05-18T01:00:00.000Z")
    expect(
      loadedResult.snapshot.nodes.find((node) => node.id === "n-authentication")
        ?.notes
    ).toBe("Reviewed in local IndexedDB storage test.")
  })

  it("auto-upgrades an older clean snapshot to the newer canonical revision", async () => {
    const oldCanonicalBundle = createCanonicalBundle("test-data-v0")
    const oldCleanSnapshot =
      createTaxonomySnapshotFromCanonicalBundle(oldCanonicalBundle)

    await putRawSnapshot(
      indexedDBFactory,
      oldCleanSnapshot as unknown as Record<string, unknown>
    )

    const result = await createStorage().loadSnapshot()
    const storedSnapshot = await readRawSnapshot(indexedDBFactory)

    expect(result.status).toBe("upgraded-clean")
    expect(result.snapshot.baseCanonicalRevision).toBe("test-data-v1")
    expect(storedSnapshot?.baseCanonicalRevision).toBe("test-data-v1")
  })

  it("preserves an older customized snapshot", async () => {
    const oldCanonicalBundle = createCanonicalBundle("test-data-v0")
    const oldCleanSnapshot =
      createTaxonomySnapshotFromCanonicalBundle(oldCanonicalBundle)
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
    expect(result.snapshot.baseCanonicalRevision).toBe("test-data-v0")
    expect(result.snapshot.nodes[0]?.shortLabel).toBe("Custom IAM")
    expect(storedSnapshot.baseCanonicalRevision).toBe("test-data-v0")
    expect(storedSnapshot.nodes[0]?.shortLabel).toBe("Custom IAM")
  })

  it("preserves older snapshots with missing fingerprint metadata", async () => {
    const oldCanonicalBundle = createCanonicalBundle("test-data-v0")
    const oldCleanSnapshot =
      createTaxonomySnapshotFromCanonicalBundle(oldCanonicalBundle)
    const snapshotWithoutFingerprint: Record<string, unknown> = {
      ...oldCleanSnapshot,
    }

    delete snapshotWithoutFingerprint.nodesFingerprint

    await putRawSnapshot(indexedDBFactory, snapshotWithoutFingerprint)

    const result = await createStorage().loadSnapshot()
    const storedSnapshot = await readRawSnapshot(indexedDBFactory)

    expect(result.status).toBe("outdated-customized")
    expect(result.snapshot.baseCanonicalRevision).toBe("test-data-v0")
    expect(result.snapshot.nodes[0]?.shortLabel).toBe("IAM")
    expect(storedSnapshot).not.toHaveProperty("nodesFingerprint")
  })
})
