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
      generateNodeId: () => "mfa",
      nodes: initialTaxonomyNodes,
      parentId: "n-authentication",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-authentication"),
        anchorSource: {
          cite: " Doe et al., 2020 ",
          url: " https://example.invalid/mfa ",
        },
        description: " MFA requires more than one authentication factor. ",
        fullLabel: " Multi-Factor Authentication ",
        notes: " ",
        shortLabel: " MFA ",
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
        url: "https://example.invalid/mfa",
      },
      description: "MFA requires more than one authentication factor.",
      fullLabel: "Multi-Factor Authentication",
      id: "n-mfa",
      parentId: "n-authentication",
      shortLabel: "MFA",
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
      parentId: "n-authentication",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-authentication"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "not a url",
        },
        description: "A duplicate taxonomy node.",
        fullLabel: "authentication",
        shortLabel: "authn",
        supportingSources: [
          {
            cite: "Only citation",
            url: "",
          },
        ],
      },
    })

    expect(result.status).toBe("invalid")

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
  })

  it("retries generated ID collisions and rejects repeated collisions", () => {
    const generatedIds = ["iam", "mfa"]
    const result = createTaxonomyNodeFromForm({
      generateNodeId: () => generatedIds.shift() ?? "mfa",
      nodes: initialTaxonomyNodes,
      parentId: "n-authentication",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-authentication"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/mfa",
        },
        description: "MFA requires more than one authentication factor.",
        fullLabel: "Multi-Factor Authentication",
        shortLabel: "MFA",
      },
    })

    expect(result.status).toBe("created")

    if (result.status !== "created") {
      return
    }

    expect(result.node.id).toBe("n-mfa")

    const collisionResult = createTaxonomyNodeFromForm({
      generateNodeId: () => "iam",
      maxNodeIdGenerationAttempts: 2,
      nodes: initialTaxonomyNodes,
      parentId: "n-authentication",
      value: {
        ...createEmptyTaxonomyNodeFormValue("n-authentication"),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/mfa",
        },
        description: "MFA requires more than one authentication factor.",
        fullLabel: "Multi-Factor Authentication",
        shortLabel: "MFA",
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
    const authenticationNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-authentication"
    )

    expect(authenticationNode).toBeDefined()

    if (!authenticationNode) {
      return
    }

    expect(createTaxonomyNodeFormValueFromNode(authenticationNode)).toEqual({
      anchorSource: authenticationNode.anchorSource,
      description: authenticationNode.description,
      fullLabel: authenticationNode.fullLabel,
      notes: "",
      parentId: "n-access-management",
      shortLabel: authenticationNode.shortLabel,
      supportingSources: authenticationNode.supportingSources,
    })
  })

  it("updates sanitized metadata without mutating existing nodes or changing descendants", () => {
    const originalNodes = [...initialTaxonomyNodes]
    const authenticationNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-authentication"
    )

    expect(authenticationNode).toBeDefined()

    if (!authenticationNode) {
      return
    }

    const result = updateTaxonomyNodeFromForm({
      nodeId: authenticationNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(authenticationNode),
        anchorSource: {
          cite: " Doe et al., 2020 ",
          url: " https://example.invalid/authentication ",
        },
        description: " Updated authentication description. ",
        fullLabel: " Authentication Method ",
        notes: " ",
        shortLabel: " AuthN Method ",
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
        url: "https://example.invalid/authentication",
      },
      description: "Updated authentication description.",
      fullLabel: "Authentication Method",
      id: authenticationNode.id,
      parentId: authenticationNode.parentId,
      shortLabel: "AuthN Method",
      supportingSources: [
        {
          cite: "NIST SP 800-63",
          url: "https://doi.org/10.6028/NIST.SP.800-63-3",
        },
      ],
    })
    expect(result.nodes).toHaveLength(initialTaxonomyNodes.length)
    expect(
      result.nodes.filter((node) => node.id === authenticationNode.id)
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
    const authenticationNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-authentication"
    )
    const accessManagementNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-access-management"
    )
    const rootNode = initialTaxonomyNodes.find((node) => node.parentId === null)

    expect(authenticationNode).toBeDefined()
    expect(accessManagementNode).toBeDefined()
    expect(rootNode).toBeDefined()

    if (!authenticationNode || !accessManagementNode || !rootNode) {
      return
    }

    const duplicateResult = updateTaxonomyNodeFromForm({
      nodeId: authenticationNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(authenticationNode),
        fullLabel: "Authorization",
        shortLabel: "AuthZ",
      },
    })
    const unchangedLabelResult = updateTaxonomyNodeFromForm({
      nodeId: authenticationNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(authenticationNode),
        fullLabel: " authentication ",
        shortLabel: " authn ",
      },
    })
    const missingTargetResult = updateTaxonomyNodeFromForm({
      nodeId: "n-missing",
      nodes: initialTaxonomyNodes,
      value: createTaxonomyNodeFormValueFromNode(authenticationNode),
    })
    const missingParentResult = updateTaxonomyNodeFromForm({
      nodeId: authenticationNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(authenticationNode),
        parentId: "n-missing-parent",
      },
    })
    const rootReassignmentResult = updateTaxonomyNodeFromForm({
      nodeId: rootNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(rootNode),
        parentId: authenticationNode.id,
      },
    })
    const selfParentResult = updateTaxonomyNodeFromForm({
      nodeId: authenticationNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(authenticationNode),
        parentId: authenticationNode.id,
      },
    })
    const descendantParentResult = updateTaxonomyNodeFromForm({
      nodeId: accessManagementNode.id,
      nodes: initialTaxonomyNodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(accessManagementNode),
        parentId: authenticationNode.id,
      },
    })

    expect(duplicateResult.status).toBe("invalid")
    expect(unchangedLabelResult.status).toBe("updated")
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
    const accessManagementNode = initialTaxonomyNodes.find(
      (node) => node.id === "n-access-management"
    )

    expect(accessManagementNode).toBeDefined()

    if (!accessManagementNode) {
      return
    }

    const parentOptions = deriveTaxonomyNodeParentOptions({
      nodeId: accessManagementNode.id,
      nodes: initialTaxonomyNodes,
    })

    expect(parentOptions).toContainEqual({
      breadcrumbLabels: ["IAM", "Identity Management"],
      id: "n-identity-management",
      label: "IAM / Identity Management",
    })
    expect(parentOptions).not.toContainEqual({
      breadcrumbLabels: ["IAM", "Access Management"],
      id: "n-access-management",
      label: "IAM / Access Management",
    })
    expect(
      parentOptions.some((option) => option.id === "n-authentication")
    ).toBe(false)
  })
})
