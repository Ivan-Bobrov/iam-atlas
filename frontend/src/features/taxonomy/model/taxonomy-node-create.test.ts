import { describe, expect, it, vi } from "vitest"

import {
  createEmptyTaxonomyNodeFormValue,
  createTaxonomyNodeFromForm,
  createTaxonomyNodeFormValueFromNode,
  deriveTaxonomyNodeParentOptions,
  updateTaxonomyNodeFromForm,
} from "./taxonomy-node-create"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"

function createTaxonomyNode({
  id,
  parentId,
  shortLabel,
}: Pick<TaxonomyNode, "id" | "parentId" | "shortLabel">): TaxonomyNode {
  return {
    id,
    parentId,
    shortLabel,
    fullLabel: shortLabel,
    description: `${shortLabel} description.`,
    anchorSource: {
      cite: `${shortLabel} source`,
      url: `https://example.invalid/${id}`,
    },
    supportingSources: [],
  }
}

describe("taxonomy node creation and modification", () => {
  it("creates a sanitized child node without mutating the existing nodes", () => {
    const originalNodes = [...initialTaxonomyNodes]
    const result = createTaxonomyNodeFromForm({
      generateNodeId: () => "new-mfa",
      nodes: initialTaxonomyNodes,
      parentId: "n-identity-retrieval",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-identity-retrieval"),
        anchorSource: {
          cite: " Doe et al., 2020 ",
          url: " https://example.invalid/new-mfa ",
        },
        description: " New MFA requires more than one authentication factor. ",
        fullLabel: " New Multi-Factor Authentication ",
        notes: " ",
        shortLabel: " New MFA ",
        supportingSources: [
          {
            cite: " ",
            url: " ",
          },
          {
            cite: " NIST SP 800-63 ",
            url: " https://doi.org/10.6028/NIST.SP.800-63-3 ",
          },
        ],
      },
    })

    expect(result.status).toBe("created")

    if (result.status !== "created") {
      return
    }

    expect(initialTaxonomyNodes).toEqual(originalNodes)
    expect(result.node).toEqual({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/new-mfa",
      },
      description: "New MFA requires more than one authentication factor.",
      fullLabel: "New Multi-Factor Authentication",
      id: "n-new-mfa",
      parentId: "n-identity-retrieval",
      shortLabel: "New MFA",
      supportingSources: [
        {
          cite: "NIST SP 800-63",
          url: "https://doi.org/10.6028/NIST.SP.800-63-3",
        },
      ],
    })
    expect(result.nodes).toHaveLength(initialTaxonomyNodes.length + 1)
    expect(result.nodes.at(-1)).toEqual(result.node)
  })

  it("rejects missing required fields and a missing parent", () => {
    const generateNodeId = vi.fn(() => "mfa")
    const result = createTaxonomyNodeFromForm({
      generateNodeId,
      nodes: initialTaxonomyNodes,
      parentId: "n-missing-parent",
      value: createEmptyTaxonomyNodeFormValue("n-missing-parent"),
    })

    expect(generateNodeId).not.toHaveBeenCalled()
    expect(result.status).toBe("invalid")

    if (result.status !== "invalid") {
      return
    }

    expect(result.errors).toMatchObject({
      anchorSource: {
        cite: "Anchor source citation is required.",
        url: "Anchor source URL is required.",
      },
      description: "Description is required.",
      fullLabel: "Full label is required.",
      parentId: "Choose an existing parent node.",
      shortLabel: "Short label is required.",
    })
    expect(result.errors.id).toBeUndefined()
  })

  it("rejects duplicate labels, invalid URLs, and partially filled supporting sources", () => {
    const result = createTaxonomyNodeFromForm({
      generateNodeId: () => "mfa",
      nodes: initialTaxonomyNodes,
      parentId: "n-identity-retrieval",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-identity-retrieval"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "not a url",
        },
        description: "A duplicate taxonomy node.",
        fullLabel: "identity retrieval",
        shortLabel: "identity retrieval",
        supportingSources: [
          {
            cite: "Only citation",
            url: "",
          },
        ],
      },
    })
    const hybridAccessControlDuplicateResult = createTaxonomyNodeFromForm({
      generateNodeId: () => "duplicate-hybrid-access-control",
      nodes: initialTaxonomyNodes,
      parentId: "n-access-control",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-access-control"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/duplicate-hybrid-access-control",
        },
        description: "A duplicate Hybrid Access Control taxonomy node.",
        fullLabel: "Third Hybrid Access Control",
        shortLabel: "Hybrid Access Control",
      },
    })

    expect(result.status).toBe("invalid")
    expect(hybridAccessControlDuplicateResult.status).toBe("invalid")

    if (result.status !== "invalid") {
      return
    }

    expect(result.errors.shortLabel).toBe("Short label must be unique.")
    expect(result.errors.fullLabel).toBe("Full label must be unique.")
    expect(result.errors.anchorSource?.url).toBe(
      "Anchor source URL must be an absolute URL."
    )
    expect(result.errors.supportingSources?.[0]?.url).toBe(
      "Supporting source URL is required when a citation is provided."
    )
    if (hybridAccessControlDuplicateResult.status === "invalid") {
      expect(hybridAccessControlDuplicateResult.errors.shortLabel).toBe(
        "Short label must be unique."
      )
      expect(
        hybridAccessControlDuplicateResult.errors.fullLabel
      ).toBeUndefined()
    }
  })

  it("retries generated ID collisions and rejects repeated collisions", () => {
    const generatedIds = ["iam", "new-mfa"]
    const result = createTaxonomyNodeFromForm({
      generateNodeId: () => generatedIds.shift() ?? "new-mfa",
      nodes: initialTaxonomyNodes,
      parentId: "n-identity-retrieval",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-identity-retrieval"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/mfa",
        },
        description: "New MFA requires more than one authentication factor.",
        fullLabel: "New Multi-Factor Authentication",
        shortLabel: "New MFA",
      },
    })

    expect(result.status).toBe("created")

    if (result.status !== "created") {
      return
    }

    expect(result.node.id).toBe("n-new-mfa")

    const collisionResult = createTaxonomyNodeFromForm({
      generateNodeId: () => "iam",
      maxNodeIdGenerationAttempts: 2,
      nodes: initialTaxonomyNodes,
      parentId: "n-identity-retrieval",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-identity-retrieval"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/mfa",
        },
        description: "New MFA requires more than one authentication factor.",
        fullLabel: "New Multi-Factor Authentication",
        shortLabel: "New MFA",
      },
    })

    expect(collisionResult.status).toBe("invalid")

    if (collisionResult.status !== "invalid") {
      return
    }

    expect(collisionResult.errors.id).toBe(
      "A unique node ID could not be generated."
    )
  })

  it("creates an edit form value from an existing node", () => {
    const identityRetrievalNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-identity-retrieval"
    )

    expect(identityRetrievalNode).toBeDefined()

    if (!identityRetrievalNode) {
      return
    }

    expect(createTaxonomyNodeFormValueFromNode(identityRetrievalNode)).toEqual({
      anchorSource: identityRetrievalNode.anchorSource,
      description: identityRetrievalNode.description,
      fullLabel: identityRetrievalNode.fullLabel,
      notes: "",
      parentId: "n-identity-maintenance",
      shortLabel: identityRetrievalNode.shortLabel,
      supportingSources: identityRetrievalNode.supportingSources,
    })
  })

  it("updates sanitized metadata without mutating existing nodes or changing descendants", () => {
    const originalNodes = [...initialTaxonomyNodes]
    const identityRetrievalNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-identity-retrieval"
    )

    expect(identityRetrievalNode).toBeDefined()

    if (!identityRetrievalNode) {
      return
    }

    const result = updateTaxonomyNodeFromForm({
      nodeId: identityRetrievalNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
        anchorSource: {
          cite: " Doe et al., 2020 ",
          url: " https://example.invalid/identity-retrieval ",
        },
        description: " Updated identity retrieval description. ",
        fullLabel: " Identity Retrieval Method ",
        notes: " ",
        shortLabel: " Retrieval Method ",
        supportingSources: [
          {
            cite: " ",
            url: " ",
          },
          {
            cite: " NIST SP 800-63 ",
            url: " https://doi.org/10.6028/NIST.SP.800-63-3 ",
          },
        ],
      },
    })

    expect(result.status).toBe("updated")

    if (result.status !== "updated") {
      return
    }

    expect(initialTaxonomyNodes).toEqual(originalNodes)
    expect(result.node).toEqual({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/identity-retrieval",
      },
      description: "Updated identity retrieval description.",
      fullLabel: "Identity Retrieval Method",
      id: identityRetrievalNode.id,
      parentId: identityRetrievalNode.parentId,
      shortLabel: "Retrieval Method",
      supportingSources: [
        {
          cite: "NIST SP 800-63",
          url: "https://doi.org/10.6028/NIST.SP.800-63-3",
        },
      ],
    })
    expect(result.nodes).toHaveLength(initialTaxonomyNodes.length)
    expect(
      result.nodes.filter((node) => node.id === identityRetrievalNode.id)
    ).toHaveLength(1)
  })

  it("moves a node with its existing child subtree by updating only the moved node parent", () => {
    const nodes = [
      createTaxonomyNode({
        id: "n-root",
        parentId: null,
        shortLabel: "Root",
      }),
      createTaxonomyNode({
        id: "n-old-parent",
        parentId: "n-root",
        shortLabel: "Old Parent",
      }),
      createTaxonomyNode({
        id: "n-new-parent",
        parentId: "n-root",
        shortLabel: "New Parent",
      }),
      createTaxonomyNode({
        id: "n-moved",
        parentId: "n-old-parent",
        shortLabel: "Moved",
      }),
      createTaxonomyNode({
        id: "n-child",
        parentId: "n-moved",
        shortLabel: "Child",
      }),
      createTaxonomyNode({
        id: "n-grandchild",
        parentId: "n-child",
        shortLabel: "Grandchild",
      }),
    ]
    const movedNode = nodes.find((node) => node.id === "n-moved")

    expect(movedNode).toBeDefined()

    if (!movedNode) {
      return
    }

    const result = updateTaxonomyNodeFromForm({
      nodeId: movedNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(movedNode),
        parentId: "n-new-parent",
      },
    })

    expect(result.status).toBe("updated")

    if (result.status !== "updated") {
      return
    }

    expect(result.nodes.find((node) => node.id === "n-moved")?.parentId).toBe(
      "n-new-parent"
    )
    expect(result.nodes.find((node) => node.id === "n-child")?.parentId).toBe(
      "n-moved"
    )
    expect(
      result.nodes.find((node) => node.id === "n-grandchild")?.parentId
    ).toBe("n-child")
  })

  it("rejects invalid edit labels, parents, root reassignment, self-parenting, and descendant-parent moves", () => {
    const identityRetrievalNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-identity-retrieval"
    )
    const identityMaintenanceNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-identity-maintenance"
    )
    const dynamicRbacNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-drbac"
    )
    const authzHybridNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-hybrid"
    )
    const accessControlHybridNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-hybrid-access-control"
    )
    const rootNode = initialTaxonomyNodes.find((node) => node.parentId === null)

    expect(identityRetrievalNode).toBeDefined()
    expect(identityMaintenanceNode).toBeDefined()
    expect(dynamicRbacNode).toBeDefined()
    expect(authzHybridNode).toBeDefined()
    expect(accessControlHybridNode).toBeDefined()
    expect(rootNode).toBeDefined()

    if (
      !identityRetrievalNode ||
      !identityMaintenanceNode ||
      !dynamicRbacNode ||
      !authzHybridNode ||
      !accessControlHybridNode ||
      !rootNode
    ) {
      return
    }

    const duplicateResult = updateTaxonomyNodeFromForm({
      nodeId: identityRetrievalNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
        fullLabel: "Identity Storage",
        shortLabel: "Identity Storage",
      },
    })
    const unchangedLabelResult = updateTaxonomyNodeFromForm({
      nodeId: identityRetrievalNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
        fullLabel: " identity retrieval ",
        shortLabel: " identity retrieval ",
      },
    })
    const unchangedDynamicRbacResult = updateTaxonomyNodeFromForm({
      nodeId: dynamicRbacNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(dynamicRbacNode),
        description: "Updated Dynamic RBAC description.",
      },
    })
    const unchangedAuthzHybridResult = updateTaxonomyNodeFromForm({
      nodeId: authzHybridNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(authzHybridNode),
        description: "Updated AuthZ Hybrid description.",
      },
    })
    const unchangedAccessControlHybridResult = updateTaxonomyNodeFromForm({
      nodeId: accessControlHybridNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(accessControlHybridNode),
        description: "Updated Access Control Hybrid description.",
      },
    })
    const unrelatedHybridAccessControlResult = updateTaxonomyNodeFromForm({
      nodeId: identityRetrievalNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
        fullLabel: "Identity Retrieval Hybrid Candidate",
        shortLabel: "Hybrid Access Control",
      },
    })
    const missingTargetResult = updateTaxonomyNodeFromForm({
      nodeId: "n-missing",
      nodes: initialTaxonomyNodes,
      value: createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
    })
    const missingParentResult = updateTaxonomyNodeFromForm({
      nodeId: identityRetrievalNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
        parentId: "n-missing-parent",
      },
    })
    const rootReassignmentResult = updateTaxonomyNodeFromForm({
      nodeId: rootNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(rootNode),
        parentId: identityRetrievalNode.id,
      },
    })
    const selfParentResult = updateTaxonomyNodeFromForm({
      nodeId: identityRetrievalNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityRetrievalNode),
        parentId: identityRetrievalNode.id,
      },
    })
    const descendantParentResult = updateTaxonomyNodeFromForm({
      nodeId: identityMaintenanceNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(identityMaintenanceNode),
        parentId: identityRetrievalNode.id,
      },
    })

    expect(duplicateResult.status).toBe("invalid")
    expect(unchangedLabelResult.status).toBe("updated")
    expect(unchangedDynamicRbacResult.status).toBe("updated")
    expect(unchangedAuthzHybridResult.status).toBe("updated")
    expect(unchangedAccessControlHybridResult.status).toBe("updated")
    expect(unrelatedHybridAccessControlResult.status).toBe("invalid")
    expect(missingTargetResult.status).toBe("invalid")
    expect(missingParentResult.status).toBe("invalid")
    expect(rootReassignmentResult.status).toBe("invalid")
    expect(selfParentResult.status).toBe("invalid")
    expect(descendantParentResult.status).toBe("invalid")

    if (duplicateResult.status === "invalid") {
      expect(duplicateResult.errors.shortLabel).toBe(
        "Short label must be unique."
      )
      expect(duplicateResult.errors.fullLabel).toBe(
        "Full label must be unique."
      )
    }
    if (unrelatedHybridAccessControlResult.status === "invalid") {
      expect(unrelatedHybridAccessControlResult.errors.shortLabel).toBe(
        "Short label must be unique."
      )
      expect(
        unrelatedHybridAccessControlResult.errors.fullLabel
      ).toBeUndefined()
    }
    if (missingTargetResult.status === "invalid") {
      expect(missingTargetResult.errors.id).toBe("Choose an existing node.")
    }
    if (missingParentResult.status === "invalid") {
      expect(missingParentResult.errors.parentId).toBe(
        "Choose an existing parent node."
      )
    }
    if (rootReassignmentResult.status === "invalid") {
      expect(rootReassignmentResult.errors.parentId).toBe(
        "The root node cannot be reassigned."
      )
    }
    if (selfParentResult.status === "invalid") {
      expect(selfParentResult.errors.parentId).toBe(
        "A node cannot be moved under itself."
      )
    }
    if (descendantParentResult.status === "invalid") {
      expect(descendantParentResult.errors.parentId).toBe(
        "A node cannot be moved under one of its descendants."
      )
    }
  })

  it("derives valid parent options while excluding the edited subtree", () => {
    const operationApprovalNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-operation-approval"
    )

    expect(operationApprovalNode).toBeDefined()

    if (!operationApprovalNode) {
      return
    }

    const parentOptions = deriveTaxonomyNodeParentOptions({
      nodeId: operationApprovalNode.id,
      nodes: initialTaxonomyNodes,
    })

    expect(parentOptions).toContainEqual({
      breadcrumbLabels: ["IAM", "Identity Management", "Identity Maintenance"],
      id: "n-identity-maintenance",
      label: "IAM / Identity Management / Identity Maintenance",
    })
    expect(parentOptions).not.toContainEqual({
      breadcrumbLabels: [
        "IAM",
        "Identity Management",
        "Identity Maintenance",
        "Operation Approval",
      ],
      id: "n-operation-approval",
      label:
        "IAM / Identity Management / Identity Maintenance / Operation Approval",
    })
    expect(
      parentOptions.some((option) => option.id === "n-automated-approval")
    ).toBe(false)
  })
})
