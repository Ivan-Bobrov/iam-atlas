import type { CanonicalTaxonomyBundle } from "@/features/taxonomy/data/canonical-taxonomy"
import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"
import {
  cloneTaxonomyNodes,
  prepareTaxonomySnapshotForSave,
} from "@/features/taxonomy/storage/taxonomy-snapshot"
import type { TaxonomySnapshot } from "@/features/taxonomy/storage/taxonomy-storage"

const canonicalTaxonomyBundleFormat = "iam-atlas-canonical-taxonomy"
const canonicalTaxonomyBundleFormatVersion = 1
const taxonomyNodeSchemaVersion = 1

const taxonomyNodeKeys = new Set([
  "anchorSource",
  "description",
  "fullLabel",
  "id",
  "notes",
  "parentId",
  "shortLabel",
  "supportingSources",
])
const taxonomySourceKeys = new Set(["cite", "url"])

export type ParseCanonicalTaxonomyBundleJsonResult =
  | {
      bundle: CanonicalTaxonomyBundle
      status: "valid"
    }
  | {
      message: string
      status: "invalid"
    }

type CreateTaxonomySnapshotFromImportedBundleOptions = {
  bundle: CanonicalTaxonomyBundle
  currentSnapshot: TaxonomySnapshot
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function hasOnlyKeys(
  value: Record<string, unknown>,
  allowedKeys: ReadonlySet<string>
) {
  return Object.keys(value).every((key) => allowedKeys.has(key))
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}

function isAbsoluteUrl(value: string) {
  try {
    new URL(value)

    return true
  } catch {
    return false
  }
}

function normalizeUniqueLabel(value: string) {
  return value.trim().toLowerCase()
}

function invalid(message: string): ParseCanonicalTaxonomyBundleJsonResult {
  return {
    message,
    status: "invalid",
  }
}

function parseSource(value: unknown): null | TaxonomySource {
  if (!isObject(value) || !hasOnlyKeys(value, taxonomySourceKeys)) {
    return null
  }

  if (!isNonEmptyString(value.cite) || !isNonEmptyString(value.url)) {
    return null
  }

  if (!isAbsoluteUrl(value.url)) {
    return null
  }

  return {
    cite: value.cite,
    url: value.url,
  }
}

function parseSourceList(value: unknown): null | TaxonomySource[] {
  if (!Array.isArray(value)) {
    return null
  }

  const sources: TaxonomySource[] = []

  for (const sourceValue of value) {
    const source = parseSource(sourceValue)

    if (!source) {
      return null
    }

    sources.push(source)
  }

  return sources
}

function parseNode(value: unknown): null | TaxonomyNode {
  if (!isObject(value) || !hasOnlyKeys(value, taxonomyNodeKeys)) {
    return null
  }

  if (
    !isNonEmptyString(value.id) ||
    !(typeof value.parentId === "string" || value.parentId === null) ||
    !isNonEmptyString(value.shortLabel) ||
    !isNonEmptyString(value.fullLabel) ||
    !isNonEmptyString(value.description)
  ) {
    return null
  }

  const anchorSource = parseSource(value.anchorSource)
  const supportingSources = parseSourceList(value.supportingSources)

  if (!anchorSource || !supportingSources) {
    return null
  }

  if (value.notes !== undefined && typeof value.notes !== "string") {
    return null
  }

  return {
    anchorSource,
    description: value.description,
    fullLabel: value.fullLabel,
    id: value.id,
    parentId: value.parentId,
    shortLabel: value.shortLabel,
    supportingSources,
    ...(value.notes === undefined ? {} : { notes: value.notes }),
  }
}

function validateUniqueValues({
  label,
  values,
}: {
  label: string
  values: readonly string[]
}) {
  const uniqueValues = new Set<string>()

  for (const value of values) {
    const normalizedValue = normalizeUniqueLabel(value)

    if (uniqueValues.has(normalizedValue)) {
      return `${label} must be unique.`
    }

    uniqueValues.add(normalizedValue)
  }

  return null
}

function validateTaxonomyHierarchy({
  nodes,
  rootNodeId,
}: {
  nodes: readonly TaxonomyNode[]
  rootNodeId: string
}) {
  const nodeIds = new Set<string>()

  for (const node of nodes) {
    if (nodeIds.has(node.id)) {
      return "Taxonomy node identifiers must be unique."
    }

    nodeIds.add(node.id)
  }

  const shortLabelError = validateUniqueValues({
    label: "Taxonomy node short labels",
    values: nodes.map((node) => node.shortLabel),
  })
  const fullLabelError = validateUniqueValues({
    label: "Taxonomy node full labels",
    values: nodes.map((node) => node.fullLabel),
  })

  if (shortLabelError) {
    return shortLabelError
  }

  if (fullLabelError) {
    return fullLabelError
  }

  const rootNodes = nodes.filter((node) => node.parentId === null)

  if (rootNodes.length !== 1) {
    return "The taxonomy must contain exactly one root node."
  }

  if (rootNodes[0]?.id !== rootNodeId) {
    return "The taxonomy root node must match taxonomy.rootNodeId."
  }

  const nodesById = new Map(nodes.map((node) => [node.id, node]))

  for (const node of nodes) {
    if (node.parentId !== null && !nodesById.has(node.parentId)) {
      return "Every non-root taxonomy node must reference an existing parent."
    }
  }

  for (const node of nodes) {
    const visitedNodeIds = new Set<string>()
    let currentNode: TaxonomyNode | undefined = node

    while (currentNode) {
      if (visitedNodeIds.has(currentNode.id)) {
        return "The taxonomy must not contain parent-child cycles."
      }

      visitedNodeIds.add(currentNode.id)

      if (currentNode.parentId === null) {
        break
      }

      currentNode = nodesById.get(currentNode.parentId)
    }
  }

  return null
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

  if (!isObject(parsedJson)) {
    return invalid("The selected JSON file must contain an object.")
  }

  if (parsedJson.format !== canonicalTaxonomyBundleFormat) {
    return invalid(
      "The selected JSON file is not an IAM Atlas taxonomy bundle."
    )
  }

  if (parsedJson.formatVersion !== canonicalTaxonomyBundleFormatVersion) {
    return invalid(
      "The selected taxonomy bundle format version is unsupported."
    )
  }

  if (!isObject(parsedJson.taxonomy)) {
    return invalid("The selected taxonomy bundle is missing taxonomy data.")
  }

  const taxonomy = parsedJson.taxonomy

  if (taxonomy.schemaVersion !== taxonomyNodeSchemaVersion) {
    return invalid("The selected taxonomy node schema version is unsupported.")
  }

  if (
    !isNonEmptyString(taxonomy.revision) ||
    !isNonEmptyString(taxonomy.rootNodeId) ||
    !isNonEmptyString(taxonomy.updatedAt) ||
    !Array.isArray(taxonomy.nodes)
  ) {
    return invalid("The selected taxonomy bundle is missing required metadata.")
  }

  const parsedNodes = taxonomy.nodes.map(parseNode)

  if (parsedNodes.some((node) => node === null)) {
    return invalid(
      "The selected taxonomy bundle contains invalid node records."
    )
  }

  const nodes = parsedNodes as TaxonomyNode[]
  const hierarchyError = validateTaxonomyHierarchy({
    nodes,
    rootNodeId: taxonomy.rootNodeId,
  })

  if (hierarchyError) {
    return invalid(hierarchyError)
  }

  return {
    bundle: {
      format: canonicalTaxonomyBundleFormat,
      formatVersion: canonicalTaxonomyBundleFormatVersion,
      taxonomy: {
        nodes,
        revision: taxonomy.revision,
        rootNodeId: taxonomy.rootNodeId,
        schemaVersion: taxonomyNodeSchemaVersion,
        updatedAt: taxonomy.updatedAt,
      },
    },
    status: "valid",
  }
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
