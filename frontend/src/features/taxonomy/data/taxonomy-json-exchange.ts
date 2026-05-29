import type { CanonicalTaxonomyBundle } from "@/features/taxonomy/data/canonical-taxonomy"
import {
  cloneTaxonomyNodes,
  prepareTaxonomySnapshotForSave,
} from "@/features/taxonomy/storage/taxonomy-snapshot"
import type { TaxonomySnapshot } from "@/features/taxonomy/storage/taxonomy-storage"

import {
  canonicalTaxonomyBundleFormat,
  canonicalTaxonomyBundleFormatVersion,
  type ValidateCanonicalTaxonomyBundleResult,
  validateCanonicalTaxonomyBundle,
} from "./taxonomy-runtime-validation"

export type ParseCanonicalTaxonomyBundleJsonResult =
  ValidateCanonicalTaxonomyBundleResult

type CreateTaxonomySnapshotFromImportedBundleOptions = {
  bundle: CanonicalTaxonomyBundle
  currentSnapshot: TaxonomySnapshot
}

function invalid(message: string): ParseCanonicalTaxonomyBundleJsonResult {
  return {
    message,
    status: "invalid",
  }
}

function createExportRevision(snapshot: TaxonomySnapshot) {
  if (
    snapshot.baseCanonicalRevision &&
    snapshot.nodesFingerprint === snapshot.baseCanonicalFingerprint
  ) {
    return snapshot.baseCanonicalRevision
  }

  return `local-${snapshot.updatedAt.replace(/[:.]/g, "-")}`
}

export function createCanonicalTaxonomyBundleFromSnapshot(
  snapshot: TaxonomySnapshot
): CanonicalTaxonomyBundle {
  const rootNode = snapshot.nodes.find((node) => node.parentId === null)

  if (!rootNode) {
    throw new Error(
      "The active taxonomy snapshot does not contain a root node."
    )
  }

  return {
    format: canonicalTaxonomyBundleFormat,
    formatVersion: canonicalTaxonomyBundleFormatVersion,
    taxonomy: {
      nodes: cloneTaxonomyNodes(snapshot.nodes),
      revision: createExportRevision(snapshot),
      rootNodeId: rootNode.id,
      schemaVersion: snapshot.schemaVersion,
      updatedAt: snapshot.updatedAt,
    },
  }
}

export function stringifyCanonicalTaxonomyBundle(
  bundle: CanonicalTaxonomyBundle
) {
  return `${JSON.stringify(bundle, null, 2)}\n`
}

export function createTaxonomyJsonExportFilename(date = new Date()) {
  return `iam-atlas-taxonomy-${date.toISOString().replace(/[:.]/g, "-")}.json`
}

export function parseCanonicalTaxonomyBundleJson(
  json: string
): ParseCanonicalTaxonomyBundleJsonResult {
  let parsedJson: unknown

  try {
    parsedJson = JSON.parse(json)
  } catch {
    return invalid("The selected file is not valid JSON.")
  }

  return validateCanonicalTaxonomyBundle(parsedJson)
}

export function createTaxonomySnapshotFromImportedBundle({
  bundle,
  currentSnapshot,
}: CreateTaxonomySnapshotFromImportedBundleOptions): TaxonomySnapshot {
  // Imported bundles replace taxonomy content, not the local canonical baseline used for upgrade decisions.
  return prepareTaxonomySnapshotForSave({
    ...currentSnapshot,
    nodes: bundle.taxonomy.nodes,
    schemaVersion: bundle.taxonomy.schemaVersion,
    updatedAt: bundle.taxonomy.updatedAt,
  })
}
