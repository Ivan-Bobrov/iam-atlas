import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

export const ACTIVE_TAXONOMY_SNAPSHOT_ID = "active-local-taxonomy"

export type TaxonomySnapshot = {
  baseCanonicalFingerprint: string
  baseCanonicalRevision: string
  id: typeof ACTIVE_TAXONOMY_SNAPSHOT_ID
  nodes: readonly TaxonomyNode[]
  nodesFingerprint: string
  schemaVersion: 1
  updatedAt: string
}

export type TaxonomyLoadSnapshotStatus =
  | "initialized"
  | "loaded-current"
  | "outdated-customized"
  | "upgraded-clean"

export type TaxonomyLoadSnapshotResult = {
  snapshot: TaxonomySnapshot
  status: TaxonomyLoadSnapshotStatus
}

export type TaxonomySaveSnapshotOptions = {
  expectedNodesFingerprint: string
}

export class TaxonomySnapshotWriteConflictError extends Error {
  constructor() {
    super("The active taxonomy snapshot changed before it could be saved.")
    this.name = "TaxonomySnapshotWriteConflictError"
  }
}

export type TaxonomyStorage = {
  loadSnapshot: () => Promise<TaxonomyLoadSnapshotResult>
  saveSnapshot: (
    snapshot: TaxonomySnapshot,
    options: TaxonomySaveSnapshotOptions
  ) => Promise<TaxonomySnapshot>
}
