import type { CanonicalTaxonomyBundle } from "@/features/taxonomy/data/canonical-taxonomy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

import {
  ACTIVE_TAXONOMY_SNAPSHOT_ID,
  type TaxonomySnapshot,
} from "./taxonomy-storage"

function cloneTaxonomyNode(node: TaxonomyNode): TaxonomyNode {
  return {
    anchorSource: {
      cite: node.anchorSource.cite,
      url: node.anchorSource.url,
    },
    description: node.description,
    fullLabel: node.fullLabel,
    id: node.id,
    parentId: node.parentId,
    shortLabel: node.shortLabel,
    supportingSources: node.supportingSources.map((source) => ({
      cite: source.cite,
      url: source.url,
    })),
    ...(node.notes === undefined ? {} : { notes: node.notes }),
  }
}

export function cloneTaxonomyNodes(nodes: readonly TaxonomyNode[]) {
  return nodes.map(cloneTaxonomyNode)
}

function serializeTaxonomyNode(node: TaxonomyNode) {
  return {
    anchorSource: {
      cite: node.anchorSource.cite,
      url: node.anchorSource.url,
    },
    description: node.description,
    fullLabel: node.fullLabel,
    id: node.id,
    notes: node.notes ?? null,
    parentId: node.parentId,
    shortLabel: node.shortLabel,
    supportingSources: node.supportingSources.map((source) => ({
      cite: source.cite,
      url: source.url,
    })),
  }
}

function hashString(value: string) {
  let hash = 0x811c9dc5

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 0x01000193)
  }

  return `fnv1a32:${(hash >>> 0).toString(16).padStart(8, "0")}`
}

export function createTaxonomyNodesFingerprint(nodes: readonly TaxonomyNode[]) {
  const serializedNodes = [...nodes]
    .sort((firstNode, secondNode) => firstNode.id.localeCompare(secondNode.id))
    .map(serializeTaxonomyNode)

  return hashString(JSON.stringify(serializedNodes))
}

export function createTaxonomySnapshotFromCanonicalBundle(
  canonicalTaxonomyBundle: CanonicalTaxonomyBundle
): TaxonomySnapshot {
  const nodes = cloneTaxonomyNodes(canonicalTaxonomyBundle.taxonomy.nodes)
  const nodesFingerprint = createTaxonomyNodesFingerprint(nodes)

  return {
    baseCanonicalFingerprint: nodesFingerprint,
    baseCanonicalRevision: canonicalTaxonomyBundle.taxonomy.revision,
    id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
    nodes,
    nodesFingerprint,
    schemaVersion: canonicalTaxonomyBundle.taxonomy.schemaVersion,
    updatedAt: canonicalTaxonomyBundle.taxonomy.updatedAt,
  }
}

export function prepareTaxonomySnapshotForSave(
  snapshot: TaxonomySnapshot
): TaxonomySnapshot {
  const nodes = cloneTaxonomyNodes(snapshot.nodes)

  return {
    ...snapshot,
    id: ACTIVE_TAXONOMY_SNAPSHOT_ID,
    nodes,
    nodesFingerprint: createTaxonomyNodesFingerprint(nodes),
  }
}
