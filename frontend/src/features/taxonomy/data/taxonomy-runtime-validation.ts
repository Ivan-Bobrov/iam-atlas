import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"

export const canonicalTaxonomyBundleFormat = "iam-atlas-canonical-taxonomy"
export const canonicalTaxonomyBundleFormatVersion = 1
export const taxonomyNodeSchemaVersion = 1

export type CanonicalTaxonomyBundle = {
  format: typeof canonicalTaxonomyBundleFormat
  formatVersion: typeof canonicalTaxonomyBundleFormatVersion
  taxonomy: {
    nodes: readonly TaxonomyNode[]
    revision: string
    rootNodeId: string
    schemaVersion: typeof taxonomyNodeSchemaVersion
    updatedAt: string
  }
}

export type ValidateCanonicalTaxonomyBundleResult =
  | {
      bundle: CanonicalTaxonomyBundle
      status: "valid"
    }
  | {
      message: string
      status: "invalid"
    }

export type ValidateTaxonomyNodesResult =
  | {
      nodes: TaxonomyNode[]
      status: "valid"
    }
  | {
      message: string
      status: "invalid"
    }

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

const allowedCaseVariantShortLabelGroups = new Map([
  ["drbac", new Set(["DRBAC", "dRBAC"])],
])

function invalid(message: string): { message: string; status: "invalid" } {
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

function validateUniqueShortLabels(values: readonly string[]) {
  const exactValues = new Set<string>()
  const valuesByNormalizedLabel = new Map<string, Set<string>>()

  for (const value of values) {
    const exactValue = value.trim()
    const normalizedValue = normalizeUniqueLabel(value)

    if (exactValues.has(exactValue)) {
      return "Taxonomy node short labels must be unique."
    }

    exactValues.add(exactValue)
    valuesByNormalizedLabel.set(
      normalizedValue,
      (valuesByNormalizedLabel.get(normalizedValue) ?? new Set()).add(
        exactValue
      )
    )
  }

  for (const [normalizedValue, caseVariants] of valuesByNormalizedLabel) {
    if (caseVariants.size <= 1) {
      continue
    }

    const allowedCaseVariants =
      allowedCaseVariantShortLabelGroups.get(normalizedValue)
    const hasOnlyAllowedCaseVariants =
      allowedCaseVariants &&
      caseVariants.size === allowedCaseVariants.size &&
      [...caseVariants].every((caseVariant) =>
        allowedCaseVariants.has(caseVariant)
      )

    if (!hasOnlyAllowedCaseVariants) {
      return "Taxonomy node short labels must be unique."
    }
  }

  return null
}

function validateTaxonomyHierarchy({
  nodes,
  rootNodeId,
}: {
  nodes: readonly TaxonomyNode[]
  rootNodeId?: string
}) {
  const nodeIds = new Set<string>()

  for (const node of nodes) {
    if (nodeIds.has(node.id)) {
      return "Taxonomy node identifiers must be unique."
    }

    nodeIds.add(node.id)
  }

  const shortLabelError = validateUniqueShortLabels(
    nodes.map((node) => node.shortLabel)
  )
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

  if (rootNodeId !== undefined && rootNodes[0]?.id !== rootNodeId) {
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

export function validateTaxonomyNodes(
  value: unknown,
  {
    rootNodeId,
  }: {
    rootNodeId?: string
  } = {}
): ValidateTaxonomyNodesResult {
  if (!Array.isArray(value)) {
    return invalid(
      "The selected taxonomy bundle contains invalid node records."
    )
  }

  const nodes: TaxonomyNode[] = []

  for (const nodeValue of value) {
    const node = parseNode(nodeValue)

    if (!node) {
      return invalid(
        "The selected taxonomy bundle contains invalid node records."
      )
    }

    nodes.push(node)
  }

  const hierarchyError = validateTaxonomyHierarchy({
    nodes,
    ...(rootNodeId === undefined ? {} : { rootNodeId }),
  })

  if (hierarchyError) {
    return invalid(hierarchyError)
  }

  return {
    nodes,
    status: "valid",
  }
}

export function validateCanonicalTaxonomyBundle(
  value: unknown
): ValidateCanonicalTaxonomyBundleResult {
  if (!isObject(value)) {
    return invalid("The selected JSON file must contain an object.")
  }

  if (value.format !== canonicalTaxonomyBundleFormat) {
    return invalid(
      "The selected JSON file is not an IAM Atlas taxonomy bundle."
    )
  }

  if (value.formatVersion !== canonicalTaxonomyBundleFormatVersion) {
    return invalid(
      "The selected taxonomy bundle format version is unsupported."
    )
  }

  if (!isObject(value.taxonomy)) {
    return invalid("The selected taxonomy bundle is missing taxonomy data.")
  }

  const taxonomy = value.taxonomy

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

  const nodesResult = validateTaxonomyNodes(taxonomy.nodes, {
    rootNodeId: taxonomy.rootNodeId,
  })

  if (nodesResult.status === "invalid") {
    return nodesResult
  }

  return {
    bundle: {
      format: canonicalTaxonomyBundleFormat,
      formatVersion: canonicalTaxonomyBundleFormatVersion,
      taxonomy: {
        nodes: nodesResult.nodes,
        revision: taxonomy.revision,
        rootNodeId: taxonomy.rootNodeId,
        schemaVersion: taxonomyNodeSchemaVersion,
        updatedAt: taxonomy.updatedAt,
      },
    },
    status: "valid",
  }
}
