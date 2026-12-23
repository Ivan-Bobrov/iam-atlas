import type { CanonicalTaxonomyBundle } from "@/features/taxonomy/data/canonical-taxonomy"
import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"
import { prepareTaxonomySnapshotForSave } from "@/features/taxonomy/storage/taxonomy-snapshot"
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

function createExportSource({ cite, url }: TaxonomySource): TaxonomySource {
  return { cite, url }
}

function createExportNode(node: TaxonomyNode): TaxonomyNode {
  return {
    id: node.id,
    parentId: node.parentId,
    shortLabel: node.shortLabel,
    fullLabel: node.fullLabel,
    description: node.description,
    anchorSource: createExportSource(node.anchorSource),
    supportingSources: node.supportingSources.map(createExportSource),
    ...(node.notes === undefined ? {} : { notes: node.notes }),
  }
}

/*
 * The key order matches canonical-taxonomy.json, so that a comparison of an
 * exported file with the canonical file shows only changes in content.
 */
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
      schemaVersion: snapshot.schemaVersion,
      revision: createExportRevision(snapshot),
      rootNodeId: rootNode.id,
      updatedAt: snapshot.updatedAt,
      nodes: snapshot.nodes.map(createExportNode),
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
