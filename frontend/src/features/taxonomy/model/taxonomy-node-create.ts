import type {
  TaxonomyNode,
  TaxonomySource,
} from "@/features/taxonomy/model/taxonomy-node"
import {
  deriveSortedTaxonomyNodes,
  deriveTaxonomyNodeBreadcrumbLabels,
  indexTaxonomyNodesById,
  isTaxonomyNodeAncestor,
} from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import { joinTaxonomyPath } from "@/features/taxonomy/model/taxonomy-path"

export type TaxonomyNodeFormMode = "create" | "edit"

export type TaxonomySourceDraft = {
  cite: string
  url: string
}

export type TaxonomyNodeFormValue = {
  anchorSource: TaxonomySourceDraft
  description: string
  fullLabel: string
  notes: string
  parentId: string | null
  shortLabel: string
  supportingSources: readonly TaxonomySourceDraft[]
}

export type TaxonomySourceFormErrors = {
  cite?: string
  url?: string
}

export type TaxonomyNodeFormErrors = {
  anchorSource?: TaxonomySourceFormErrors
  description?: string
  fullLabel?: string
  id?: string
  parentId?: string
  shortLabel?: string
  supportingSources?: TaxonomySourceFormErrors[]
}

export type SanitizedTaxonomyNodeFormValue = TaxonomyNodeFormValue

type CreateTaxonomyNodeFromFormOptions = {
  generateNodeId?: () => string
  maxNodeIdGenerationAttempts?: number
  nodes: readonly TaxonomyNode[]
  parentId: string
  value: TaxonomyNodeFormValue
}

type UpdateTaxonomyNodeFromFormOptions = {
  nodeId: string
  nodes: readonly TaxonomyNode[]
  value: TaxonomyNodeFormValue
}

export type CreateTaxonomyNodeFromFormResult =
  | {
      errors: TaxonomyNodeFormErrors
      status: "invalid"
    }
  | {
      node: TaxonomyNode
      nodes: readonly TaxonomyNode[]
      status: "created"
    }

export type UpdateTaxonomyNodeFromFormResult =
  | {
      errors: TaxonomyNodeFormErrors
      status: "invalid"
    }
  | {
      node: TaxonomyNode
      nodes: readonly TaxonomyNode[]
      status: "updated"
    }

export type TaxonomyNodeParentOption = {
  breadcrumbLabels: readonly string[]
  id: string
  label: string
}

const defaultMaxNodeIdGenerationAttempts = 100
const allowedCaseVariantShortLabelGroups = new Map([
  ["drbac", new Set(["DRBAC", "dRBAC"])],
])

function createDefaultTaxonomyNodeId() {
  return crypto.randomUUID()
}

function trimValue(value: string) {
  return value.trim()
}

function isBlankSource(source: TaxonomySourceDraft) {
  return trimValue(source.cite) === "" && trimValue(source.url) === ""
}

function isAbsoluteUrl(value: string) {
  try {
    new URL(value)

    return true
  } catch {
    return false
  }
}

function normalizeComparableLabel(value: string) {
  return trimValue(value).toLocaleLowerCase()
}

function isDuplicateShortLabel(
  firstShortLabel: string,
  secondShortLabel: string
) {
  const normalizedFirstLabel = normalizeComparableLabel(firstShortLabel)
  const normalizedSecondLabel = normalizeComparableLabel(secondShortLabel)

  if (normalizedFirstLabel !== normalizedSecondLabel) {
    return false
  }

  if (trimValue(firstShortLabel) === trimValue(secondShortLabel)) {
    return true
  }

  const allowedCaseVariants =
    allowedCaseVariantShortLabelGroups.get(normalizedFirstLabel)

  return !(
    allowedCaseVariants?.has(trimValue(firstShortLabel)) &&
    allowedCaseVariants.has(trimValue(secondShortLabel))
  )
}

function createNodeId(generateNodeId: () => string) {
  const generatedNodeId = trimValue(generateNodeId())

  return generatedNodeId.startsWith("n-")
    ? generatedNodeId
    : `n-${generatedNodeId}`
}

function createUniqueNodeId({
  generateNodeId,
  maxNodeIdGenerationAttempts,
  usedNodeIds,
}: {
  generateNodeId: () => string
  maxNodeIdGenerationAttempts: number
  usedNodeIds: ReadonlySet<string>
}) {
  for (let attempt = 0; attempt < maxNodeIdGenerationAttempts; attempt += 1) {
    const nodeId = createNodeId(generateNodeId)

    if (!usedNodeIds.has(nodeId)) {
      return nodeId
    }
  }

  return null
}

function sanitizeSource(source: TaxonomySourceDraft): TaxonomySource {
  return {
    cite: trimValue(source.cite),
    url: trimValue(source.url),
  }
}

export function createEmptyTaxonomyNodeFormValue(
  parentId: string
): TaxonomyNodeFormValue {
  return {
    anchorSource: {
      cite: "",
      url: "",
    },
    description: "",
    fullLabel: "",
    notes: "",
    parentId,
    shortLabel: "",
    supportingSources: [
      {
        cite: "",
        url: "",
      },
    ],
  }
}

export function createTaxonomyNodeFormValueFromNode(
  node: TaxonomyNode
): TaxonomyNodeFormValue {
  return {
    anchorSource: {
      cite: node.anchorSource.cite,
      url: node.anchorSource.url,
    },
    description: node.description,
    fullLabel: node.fullLabel,
    notes: node.notes ?? "",
    parentId: node.parentId,
    shortLabel: node.shortLabel,
    supportingSources: node.supportingSources.map((source) => ({
      cite: source.cite,
      url: source.url,
    })),
  }
}

export function sanitizeTaxonomyNodeFormValue(
  value: TaxonomyNodeFormValue
): SanitizedTaxonomyNodeFormValue {
  return {
    anchorSource: sanitizeSource(value.anchorSource),
    description: trimValue(value.description),
    fullLabel: trimValue(value.fullLabel),
    notes: trimValue(value.notes),
    parentId: value.parentId,
    shortLabel: trimValue(value.shortLabel),
    supportingSources: value.supportingSources
      .filter((source) => !isBlankSource(source))
      .map(sanitizeSource),
  }
}

export function validateTaxonomyNodeFormValue(value: TaxonomyNodeFormValue) {
  const errors: TaxonomyNodeFormErrors = {}
  const sanitizedValue = sanitizeTaxonomyNodeFormValue(value)

  if (!sanitizedValue.shortLabel) {
    errors.shortLabel = "Short label is required."
  }

  if (!sanitizedValue.fullLabel) {
    errors.fullLabel = "Full label is required."
  }

  if (!sanitizedValue.description) {
    errors.description = "Description is required."
  }

  const anchorSourceErrors = validateRequiredSource({
    label: "Anchor source",
    source: value.anchorSource,
  })

  if (anchorSourceErrors.cite || anchorSourceErrors.url) {
    errors.anchorSource = anchorSourceErrors
  }

  const supportingSourceErrors = value.supportingSources.map((source) => {
    const sourceErrors: TaxonomySourceFormErrors = {}
    const cite = trimValue(source.cite)
    const url = trimValue(source.url)

    if (!cite && !url) {
      return sourceErrors
    }

    if (!cite) {
      sourceErrors.cite =
        "Supporting source citation is required when a URL is provided."
    }

    if (!url) {
      sourceErrors.url =
        "Supporting source URL is required when a citation is provided."
    } else if (!isAbsoluteUrl(url)) {
      sourceErrors.url = "Supporting source URL must be an absolute URL."
    }

    return sourceErrors
  })

  if (
    supportingSourceErrors.some(
      (sourceErrors) => sourceErrors.cite || sourceErrors.url
    )
  ) {
    errors.supportingSources = supportingSourceErrors
  }

  return {
    errors,
    isValid: !hasErrors(errors),
    value: sanitizedValue,
  }
}

function hasErrors(errors: TaxonomyNodeFormErrors) {
  return (
    Boolean(errors.id) ||
    Boolean(errors.parentId) ||
    Boolean(errors.shortLabel) ||
    Boolean(errors.fullLabel) ||
    Boolean(errors.description) ||
    Boolean(errors.anchorSource?.cite) ||
    Boolean(errors.anchorSource?.url) ||
    Boolean(
      errors.supportingSources?.some(
        (sourceErrors) => sourceErrors.cite || sourceErrors.url
      )
    )
  )
}

function validateRequiredSource({
  label,
  source,
}: {
  label: string
  source: TaxonomySourceDraft
}) {
  const errors: TaxonomySourceFormErrors = {}
  const cite = trimValue(source.cite)
  const url = trimValue(source.url)

  if (!cite) {
    errors.cite = `${label} citation is required.`
  }

  if (!url) {
    errors.url = `${label} URL is required.`
  } else if (!isAbsoluteUrl(url)) {
    errors.url = `${label} URL must be an absolute URL.`
  }

  return errors
}

export function validateCreateTaxonomyNodeForm({
  nodes,
  parentId,
  value,
}: {
  nodes: readonly TaxonomyNode[]
  parentId: string
  value: TaxonomyNodeFormValue
}) {
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const validation = validateTaxonomyNodeFormValue(value)
  const errors: TaxonomyNodeFormErrors = { ...validation.errors }
  const sanitizedValue = validation.value

  if (!nodesById.has(parentId)) {
    errors.parentId = "Choose an existing parent node."
  }

  if (
    sanitizedValue.shortLabel &&
    nodes.some((node) =>
      isDuplicateShortLabel(node.shortLabel, sanitizedValue.shortLabel)
    )
  ) {
    errors.shortLabel = "Short label must be unique."
  }

  if (
    sanitizedValue.fullLabel &&
    nodes.some(
      (node) =>
        normalizeComparableLabel(node.fullLabel) ===
        normalizeComparableLabel(sanitizedValue.fullLabel)
    )
  ) {
    errors.fullLabel = "Full label must be unique."
  }

  return {
    errors,
    isValid: !hasErrors(errors),
    value: sanitizedValue,
  }
}

export function deriveTaxonomyNodeParentOptions({
  nodeId,
  nodes,
}: {
  nodeId: string
  nodes: readonly TaxonomyNode[]
}): readonly TaxonomyNodeParentOption[] {
  const nodesById = indexTaxonomyNodesById(nodes)
  const node = nodesById.get(nodeId)

  if (!node || node.parentId === null) {
    return []
  }

  return deriveSortedTaxonomyNodes(nodes)
    .filter((candidateNode) => {
      if (candidateNode.id === nodeId) {
        return false
      }

      return !isTaxonomyNodeAncestor({
        ancestorNodeId: nodeId,
        descendantNodeId: candidateNode.id,
        nodesById,
      })
    })
    .map((candidateNode) => {
      const breadcrumbLabels = deriveTaxonomyNodeBreadcrumbLabels({
        nodeId: candidateNode.id,
        nodesById,
      })
      const parentBreadcrumbLabels =
        breadcrumbLabels.length > 0
          ? breadcrumbLabels
          : [candidateNode.shortLabel]

      return {
        breadcrumbLabels: parentBreadcrumbLabels,
        id: candidateNode.id,
        label: joinTaxonomyPath(parentBreadcrumbLabels),
      }
    })
}

export function validateUpdateTaxonomyNodeForm({
  nodeId,
  nodes,
  value,
}: UpdateTaxonomyNodeFromFormOptions) {
  const nodesById = indexTaxonomyNodesById(nodes)
  const node = nodesById.get(nodeId)
  const validation = validateTaxonomyNodeFormValue(value)
  const errors: TaxonomyNodeFormErrors = { ...validation.errors }
  const sanitizedValue = validation.value

  if (!node) {
    errors.id = "Choose an existing node."
  }

  if (node?.parentId === null && sanitizedValue.parentId !== null) {
    errors.parentId = "The root node cannot be reassigned."
  } else if (node?.parentId !== null) {
    if (sanitizedValue.parentId === null) {
      errors.parentId = "Choose an existing parent node."
    } else if (!nodesById.has(sanitizedValue.parentId)) {
      errors.parentId = "Choose an existing parent node."
    } else if (sanitizedValue.parentId === nodeId) {
      errors.parentId = "A node cannot be moved under itself."
    } else if (
      isTaxonomyNodeAncestor({
        ancestorNodeId: nodeId,
        descendantNodeId: sanitizedValue.parentId,
        nodesById,
      })
    ) {
      errors.parentId = "A node cannot be moved under one of its descendants."
    }
  }

  if (
    sanitizedValue.shortLabel &&
    nodes.some(
      (currentNode) =>
        currentNode.id !== nodeId &&
        isDuplicateShortLabel(currentNode.shortLabel, sanitizedValue.shortLabel)
    )
  ) {
    errors.shortLabel = "Short label must be unique."
  }

  if (
    sanitizedValue.fullLabel &&
    nodes.some(
      (currentNode) =>
        currentNode.id !== nodeId &&
        normalizeComparableLabel(currentNode.fullLabel) ===
          normalizeComparableLabel(sanitizedValue.fullLabel)
    )
  ) {
    errors.fullLabel = "Full label must be unique."
  }

  return {
    errors,
    isValid: !hasErrors(errors),
    value: sanitizedValue,
  }
}

export function createTaxonomyNodeFromForm({
  generateNodeId = createDefaultTaxonomyNodeId,
  maxNodeIdGenerationAttempts = defaultMaxNodeIdGenerationAttempts,
  nodes,
  parentId,
  value,
}: CreateTaxonomyNodeFromFormOptions): CreateTaxonomyNodeFromFormResult {
  const validation = validateCreateTaxonomyNodeForm({
    nodes,
    parentId,
    value,
  })

  if (!validation.isValid) {
    return {
      errors: validation.errors,
      status: "invalid",
    }
  }

  const usedNodeIds = new Set(nodes.map((node) => node.id))
  const nodeId = createUniqueNodeId({
    generateNodeId,
    maxNodeIdGenerationAttempts,
    usedNodeIds,
  })

  if (!nodeId) {
    return {
      errors: {
        id: "A unique node ID could not be generated.",
      },
      status: "invalid",
    }
  }

  const node: TaxonomyNode = {
    anchorSource: validation.value.anchorSource,
    description: validation.value.description,
    fullLabel: validation.value.fullLabel,
    id: nodeId,
    ...(validation.value.notes ? { notes: validation.value.notes } : {}),
    parentId,
    shortLabel: validation.value.shortLabel,
    supportingSources: validation.value.supportingSources,
  }

  return {
    node,
    nodes: [...nodes, node],
    status: "created",
  }
}

export function updateTaxonomyNodeFromForm({
  nodeId,
  nodes,
  value,
}: UpdateTaxonomyNodeFromFormOptions): UpdateTaxonomyNodeFromFormResult {
  const validation = validateUpdateTaxonomyNodeForm({
    nodeId,
    nodes,
    value,
  })

  if (!validation.isValid) {
    return {
      errors: validation.errors,
      status: "invalid",
    }
  }

  const existingNode = nodes.find((node) => node.id === nodeId)

  if (!existingNode) {
    return {
      errors: {
        id: "Choose an existing node.",
      },
      status: "invalid",
    }
  }

  const node: TaxonomyNode = {
    anchorSource: validation.value.anchorSource,
    description: validation.value.description,
    fullLabel: validation.value.fullLabel,
    id: existingNode.id,
    ...(validation.value.notes ? { notes: validation.value.notes } : {}),
    parentId: existingNode.parentId === null ? null : validation.value.parentId,
    shortLabel: validation.value.shortLabel,
    supportingSources: validation.value.supportingSources,
  }

  return {
    node,
    nodes: nodes.map((currentNode) =>
      currentNode.id === node.id ? node : currentNode
    ),
    status: "updated",
  }
}
