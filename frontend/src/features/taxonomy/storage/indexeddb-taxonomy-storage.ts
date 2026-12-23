import {
  canonicalTaxonomyBundle,
  type CanonicalTaxonomyBundle,
} from "@/features/taxonomy/data/canonical-taxonomy"
import { validateTaxonomyNodes } from "@/features/taxonomy/data/taxonomy-runtime-validation"

import {
  createTaxonomyNodesFingerprint,
  createTaxonomySnapshotFromCanonicalBundle,
  prepareTaxonomySnapshotForSave,
} from "./taxonomy-snapshot"
import {
  ACTIVE_TAXONOMY_SNAPSHOT_ID,
  type TaxonomyLoadSnapshotResult,
  type TaxonomySaveSnapshotOptions,
  type TaxonomySnapshot,
  TaxonomySnapshotWriteConflictError,
  type TaxonomyStorage,
} from "./taxonomy-storage"

export const TAXONOMY_DATABASE_NAME = "iam-atlas-taxonomy"
export const TAXONOMY_DATABASE_VERSION = 1
export const TAXONOMY_SNAPSHOT_STORE_NAME = "snapshots"

type IndexedDbTaxonomyStorageOptions = {
  canonicalTaxonomyBundle: CanonicalTaxonomyBundle
  databaseName?: string
  indexedDBFactory?: IDBFactory
}

function getIndexedDBFactory(indexedDBFactory?: IDBFactory) {
  if (indexedDBFactory) {
    return indexedDBFactory
  }

  if (typeof indexedDB === "undefined") {
    throw new Error("IndexedDB is not available in this browser.")
  }

  return indexedDB
}

function openTaxonomyDatabase({
  databaseName,
  indexedDBFactory,
}: {
  databaseName: string
  indexedDBFactory: IDBFactory
}) {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDBFactory.open(
      databaseName,
      TAXONOMY_DATABASE_VERSION
    )

    request.onerror = () => {
      reject(request.error ?? new Error("Failed to open taxonomy database."))
    }

    request.onblocked = () => {
      reject(new Error("Opening the taxonomy database was blocked."))
    }

    request.onupgradeneeded = () => {
      const database = request.result

      if (!database.objectStoreNames.contains(TAXONOMY_SNAPSHOT_STORE_NAME)) {
        database.createObjectStore(TAXONOMY_SNAPSHOT_STORE_NAME, {
          keyPath: "id",
        })
      }
    }

    request.onsuccess = () => {
      resolve(request.result)
    }
  })
}

function waitForTransaction(transaction: IDBTransaction) {
  return new Promise<void>((resolve, reject) => {
    transaction.onabort = () => {
      reject(transaction.error ?? new Error("Taxonomy transaction aborted."))
    }
    transaction.onerror = () => {
      reject(transaction.error ?? new Error("Taxonomy transaction failed."))
    }
    transaction.oncomplete = () => {
      resolve()
    }
  })
}

function requestToPromise<TResult>(request: IDBRequest<TResult>) {
  return new Promise<TResult>((resolve, reject) => {
    request.onerror = () => {
      reject(request.error ?? new Error("Taxonomy storage request failed."))
    }
    request.onsuccess = () => {
      resolve(request.result)
    }
  })
}

async function readActiveSnapshot(database: IDBDatabase) {
  const transaction = database.transaction(
    TAXONOMY_SNAPSHOT_STORE_NAME,
    "readonly"
  )
  const completion = waitForTransaction(transaction)
  const request = transaction
    .objectStore(TAXONOMY_SNAPSHOT_STORE_NAME)
    .get(ACTIVE_TAXONOMY_SNAPSHOT_ID)
  const result = await requestToPromise<unknown>(request)

  await completion

  return result
}

async function writeActiveSnapshot(
  database: IDBDatabase,
  snapshot: TaxonomySnapshot
) {
  const transaction = database.transaction(
    TAXONOMY_SNAPSHOT_STORE_NAME,
    "readwrite"
  )
  const completion = waitForTransaction(transaction)

  transaction.objectStore(TAXONOMY_SNAPSHOT_STORE_NAME).put(snapshot)
  await completion
}

async function writeActiveSnapshotIfCurrent({
  database,
  expectedNodesFingerprint,
  snapshot,
}: {
  database: IDBDatabase
  expectedNodesFingerprint: string
  snapshot: TaxonomySnapshot
}) {
  const transaction = database.transaction(
    TAXONOMY_SNAPSHOT_STORE_NAME,
    "readwrite"
  )
  const completion = waitForTransaction(transaction)
  const objectStore = transaction.objectStore(TAXONOMY_SNAPSHOT_STORE_NAME)
  let guardedWriteError: unknown
  const guardedWriteRequest = new Promise<void>((resolve, reject) => {
    const rejectGuardedWrite = (error: unknown) => {
      guardedWriteError = error

      try {
        transaction.abort()
      } catch {
        // The transaction may already be completing after a request failure.
      }

      reject(error)
    }
    const readRequest = objectStore.get(ACTIVE_TAXONOMY_SNAPSHOT_ID)

    readRequest.onerror = () => {
      rejectGuardedWrite(
        readRequest.error ?? new Error("Taxonomy storage request failed.")
      )
    }
    readRequest.onsuccess = () => {
      if (!readRequest.result) {
        rejectGuardedWrite(new TaxonomySnapshotWriteConflictError())

        return
      }

      let activeSnapshot: TaxonomySnapshot

      try {
        activeSnapshot = normalizeStoredSnapshot(readRequest.result)
      } catch (error) {
        rejectGuardedWrite(error)

        return
      }

      if (activeSnapshot.nodesFingerprint !== expectedNodesFingerprint) {
        rejectGuardedWrite(new TaxonomySnapshotWriteConflictError())

        return
      }

      try {
        const writeRequest = objectStore.put(snapshot)

        writeRequest.onerror = () => {
          rejectGuardedWrite(
            writeRequest.error ?? new Error("Taxonomy storage request failed.")
          )
        }
        writeRequest.onsuccess = () => {
          resolve()
        }
      } catch (error) {
        rejectGuardedWrite(error)
      }
    }
  })

  try {
    await guardedWriteRequest
    await completion
  } catch (error) {
    await completion.catch(() => {})

    throw guardedWriteError ?? error
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function normalizeStoredSnapshot(value: unknown): TaxonomySnapshot {
  if (!isObject(value)) {
    throw new Error("The stored taxonomy snapshot is invalid.")
  }

  // Earlier versions accepted any absolute source URL, so such local work must still load.
  const nodesResult = validateTaxonomyNodes(value.nodes, {
    isAcceptedSourceUrl: (url) => URL.canParse(url),
  })

  if (nodesResult.status === "invalid") {
    throw new Error("The stored taxonomy snapshot is invalid.")
  }

  const nodes = nodesResult.nodes

  return {
    baseCanonicalFingerprint:
      typeof value.baseCanonicalFingerprint === "string"
        ? value.baseCanonicalFingerprint
        : "",
    baseCanonicalRevision:
      typeof value.baseCanonicalRevision === "string"
        ? value.baseCanonicalRevision
        : "",
    id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
    nodes,
    nodesFingerprint:
      typeof value.nodesFingerprint === "string"
        ? value.nodesFingerprint
        : createTaxonomyNodesFingerprint(nodes),
    schemaVersion: 1,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : "",
  }
}

function hasSnapshotFingerprintMetadata(value: unknown): value is {
  baseCanonicalFingerprint: string
  nodesFingerprint: string
} {
  return (
    isObject(value) &&
    typeof value.baseCanonicalFingerprint === "string" &&
    typeof value.nodesFingerprint === "string"
  )
}

function isCleanSnapshotFromOlderCanonical(value: unknown) {
  return (
    hasSnapshotFingerprintMetadata(value) &&
    value.nodesFingerprint === value.baseCanonicalFingerprint
  )
}

export function createIndexedDbTaxonomyStorage({
  canonicalTaxonomyBundle,
  databaseName = TAXONOMY_DATABASE_NAME,
  indexedDBFactory,
}: IndexedDbTaxonomyStorageOptions): TaxonomyStorage {
  async function openDatabase() {
    return openTaxonomyDatabase({
      databaseName,
      indexedDBFactory: getIndexedDBFactory(indexedDBFactory),
    })
  }

  return {
    async loadSnapshot(): Promise<TaxonomyLoadSnapshotResult> {
      const database = await openDatabase()

      try {
        const storedSnapshot = await readActiveSnapshot(database)

        if (!storedSnapshot) {
          const snapshot = createTaxonomySnapshotFromCanonicalBundle(
            canonicalTaxonomyBundle
          )

          await writeActiveSnapshot(database, snapshot)

          return {
            snapshot,
            status: "initialized",
          }
        }

        const snapshot = normalizeStoredSnapshot(storedSnapshot)

        if (
          snapshot.baseCanonicalRevision ===
          canonicalTaxonomyBundle.taxonomy.revision
        ) {
          return {
            snapshot,
            status: "loaded-current",
          }
        }

        if (isCleanSnapshotFromOlderCanonical(storedSnapshot)) {
          const upgradedSnapshot = createTaxonomySnapshotFromCanonicalBundle(
            canonicalTaxonomyBundle
          )

          await writeActiveSnapshot(database, upgradedSnapshot)

          return {
            snapshot: upgradedSnapshot,
            status: "upgraded-clean",
          }
        }

        return {
          snapshot,
          status: "outdated-customized",
        }
      } finally {
        database.close()
      }
    },

    async saveSnapshot(
      snapshot: TaxonomySnapshot,
      { expectedNodesFingerprint }: TaxonomySaveSnapshotOptions
    ) {
      const preparedSnapshot = prepareTaxonomySnapshotForSave(snapshot)
      const database = await openDatabase()

      try {
        await writeActiveSnapshotIfCurrent({
          database,
          expectedNodesFingerprint,
          snapshot: preparedSnapshot,
        })
      } finally {
        database.close()
      }

      return preparedSnapshot
    },
  }
}

export const indexedDbTaxonomyStorage = createIndexedDbTaxonomyStorage({
  canonicalTaxonomyBundle,
})
