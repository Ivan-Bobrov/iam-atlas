import { describe, expect, it, vi } from "vitest"

import {
  createEmptyTaxonomyNodeFormValue,
  createTaxonomyNodeFromForm,
  createTaxonomyNodeFormValueFromNode,
  deriveTaxonomyNodeParentOptions,
  updateTaxonomyNodeFromForm,
} from "./taxonomy-node-create"

import type { TaxonomyNode } from "@/features/taxonomy/model/taxonomy-node"
import { createTaxonomyWorkflowFixture } from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"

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
  const fixture = createTaxonomyWorkflowFixture()
  const nodes = fixture.nodes

  it("creates a sanitized child node without mutating the existing nodes", () => {
    const originalNodes = [...nodes]
    const result = createTaxonomyNodeFromForm({
      generateNodeId: () => "new-scenario-node",
      nodes,
      parentId: fixture.detailsLeafNode.id,
      value: {
        ...createEmptyTaxonomyNodeFormValue(fixture.detailsLeafNode.id),
        anchorSource: {
          cite: " Doe et al., 2020 ",
          url: " https://example.invalid/new-scenario-node ",
        },
        description: " New scenario node description. ",
        fullLabel: " New Scenario Node ",
        notes: " ",
        shortLabel: " New Scenario ",
        supportingSources: [
          {
            cite: " ",
            url: " ",
          },
          {
            cite: " Scenario Supporting Source ",
            url: " https://example.invalid/new-scenario-node-support ",
          },
        ],
      },
    })

    expect(result.status).toBe("created")

    if (result.status !== "created") {
      return
    }

    expect(nodes).toEqual(originalNodes)
    expect(result.node).toEqual({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/new-scenario-node",
      },
      description: "New scenario node description.",
      fullLabel: "New Scenario Node",
      id: "n-new-scenario-node",
      parentId: fixture.detailsLeafNode.id,
      shortLabel: "New Scenario",
      supportingSources: [
        {
          cite: "Scenario Supporting Source",
          url: "https://example.invalid/new-scenario-node-support",
        },
      ],
    })
    expect(result.nodes).toHaveLength(nodes.length + 1)
    expect(result.nodes.at(-1)).toEqual(result.node)
  })

  it("rejects missing required fields and a missing parent", () => {
    const generateNodeId = vi.fn(() => "scenario-node")
    const result = createTaxonomyNodeFromForm({
      generateNodeId,
      nodes,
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
      generateNodeId: () => "scenario-node",
      nodes,
      parentId: fixture.detailsLeafNode.id,
      value: {
        ...createEmptyTaxonomyNodeFormValue(fixture.detailsLeafNode.id),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "not a url",
        },
        description: "A duplicate taxonomy node.",
        fullLabel: fixture.detailsLeafNode.fullLabel.toLocaleLowerCase(),
        shortLabel: fixture.detailsLeafNode.shortLabel.toLocaleLowerCase(),
        supportingSources: [
          {
            cite: "Only citation",
            url: "",
          },
        ],
      },
    })
    const duplicateShortLabelResult = createTaxonomyNodeFromForm({
      generateNodeId: () => "duplicate-short-label",
      nodes,
      parentId: fixture.detailsParentNode.id,
      value: {
        ...createEmptyTaxonomyNodeFormValue(fixture.detailsParentNode.id),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/duplicate-short-label",
        },
        description: "A duplicate short-label taxonomy node.",
        fullLabel: "Scenario Third Sibling",
        shortLabel: fixture.detailsSiblingNode.shortLabel,
      },
    })

    expect(result.status).toBe("invalid")
    expect(duplicateShortLabelResult.status).toBe("invalid")

    if (result.status !== "invalid") {
      return
    }

    expect(result.errors.shortLabel).toBe("Short label must be unique.")
    expect(result.errors.fullLabel).toBe("Full label must be unique.")
    expect(result.errors.anchorSource?.url).toBe(
      "Anchor source URL must start with http:// or https://."
    )
    expect(result.errors.supportingSources?.[0]?.url).toBe(
      "Supporting source URL is required when a citation is provided."
    )
    if (duplicateShortLabelResult.status === "invalid") {
      expect(duplicateShortLabelResult.errors.shortLabel).toBe(
        "Short label must be unique."
      )
      expect(duplicateShortLabelResult.errors.fullLabel).toBeUndefined()
    }
  })

  it("retries generated ID collisions and rejects repeated collisions", () => {
    const generatedIds = ["scenario-root", "new-scenario-node"]
    const result = createTaxonomyNodeFromForm({
      generateNodeId: () => generatedIds.shift() ?? "new-scenario-node",
      nodes,
      parentId: fixture.detailsLeafNode.id,
      value: {
        ...createEmptyTaxonomyNodeFormValue(fixture.detailsLeafNode.id),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/new-scenario-node",
        },
        description: "New scenario node description.",
        fullLabel: "New Scenario Node",
        shortLabel: "New Scenario",
      },
    })

    expect(result.status).toBe("created")

    if (result.status !== "created") {
      return
    }

    expect(result.node.id).toBe("n-new-scenario-node")

    const collisionResult = createTaxonomyNodeFromForm({
      generateNodeId: () => "scenario-root",
      maxNodeIdGenerationAttempts: 2,
      nodes,
      parentId: fixture.detailsLeafNode.id,
      value: {
        ...createEmptyTaxonomyNodeFormValue(fixture.detailsLeafNode.id),
        anchorSource: {
          cite: "Doe et al., 2020",
          url: "https://example.invalid/new-scenario-node",
        },
        description: "New scenario node description.",
        fullLabel: "New Scenario Node",
        shortLabel: "New Scenario",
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
    const leafNode = fixture.detailsLeafNode

    expect(createTaxonomyNodeFormValueFromNode(leafNode)).toEqual({
      anchorSource: leafNode.anchorSource,
      description: leafNode.description,
      fullLabel: leafNode.fullLabel,
      notes: "",
      parentId: fixture.detailsParentNode.id,
      shortLabel: leafNode.shortLabel,
      supportingSources: leafNode.supportingSources,
    })
  })

  it("updates sanitized metadata without mutating existing nodes or changing descendants", () => {
    const originalNodes = [...nodes]
    const leafNode = fixture.detailsLeafNode

    const result = updateTaxonomyNodeFromForm({
      nodeId: leafNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(leafNode),
        anchorSource: {
          cite: " Doe et al., 2020 ",
          url: " https://example.invalid/scenario-leaf ",
        },
        description: " Updated scenario leaf description. ",
        fullLabel: " Scenario Leaf Method ",
        notes: " ",
        shortLabel: " Scenario Method ",
        supportingSources: [
          {
            cite: " ",
            url: " ",
          },
          {
            cite: " Scenario Supporting Source ",
            url: " https://example.invalid/scenario-leaf-support ",
          },
        ],
      },
    })

    expect(result.status).toBe("updated")

    if (result.status !== "updated") {
      return
    }

    expect(nodes).toEqual(originalNodes)
    expect(result.node).toEqual({
      anchorSource: {
        cite: "Doe et al., 2020",
        url: "https://example.invalid/scenario-leaf",
      },
      description: "Updated scenario leaf description.",
      fullLabel: "Scenario Leaf Method",
      id: leafNode.id,
      parentId: leafNode.parentId,
      shortLabel: "Scenario Method",
      supportingSources: [
        {
          cite: "Scenario Supporting Source",
          url: "https://example.invalid/scenario-leaf-support",
        },
      ],
    })
    expect(result.nodes).toHaveLength(nodes.length)
    expect(result.nodes.filter((node) => node.id === leafNode.id)).toHaveLength(
      1
    )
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
    const duplicateResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.detailsLeafNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.detailsLeafNode),
        fullLabel: fixture.detailsSiblingNode.fullLabel,
        shortLabel: fixture.detailsSiblingNode.shortLabel,
      },
    })
    const unchangedLabelResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.detailsLeafNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.detailsLeafNode),
        fullLabel: ` ${fixture.detailsLeafNode.fullLabel.toLocaleLowerCase()} `,
        shortLabel: ` ${fixture.detailsLeafNode.shortLabel.toLocaleLowerCase()} `,
      },
    })
    const duplicateShortLabelResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.detailsLeafNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.detailsLeafNode),
        fullLabel: "Scenario Leaf Sibling Candidate",
        shortLabel: fixture.detailsSiblingNode.shortLabel,
      },
    })
    const missingTargetResult = updateTaxonomyNodeFromForm({
      nodeId: "n-missing",
      nodes,
      value: createTaxonomyNodeFormValueFromNode(fixture.detailsLeafNode),
    })
    const missingParentResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.detailsLeafNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.detailsLeafNode),
        parentId: "n-missing-parent",
      },
    })
    const rootReassignmentResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.rootNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.rootNode),
        parentId: fixture.detailsLeafNode.id,
      },
    })
    const selfParentResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.detailsLeafNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.detailsLeafNode),
        parentId: fixture.detailsLeafNode.id,
      },
    })
    const descendantParentResult = updateTaxonomyNodeFromForm({
      nodeId: fixture.detailsParentNode.id,
      nodes,
      value: {
        ...createTaxonomyNodeFormValueFromNode(fixture.detailsParentNode),
        parentId: fixture.detailsLeafNode.id,
      },
    })

    expect(duplicateResult.status).toBe("invalid")
    expect(unchangedLabelResult.status).toBe("updated")
    expect(duplicateShortLabelResult.status).toBe("invalid")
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
    if (duplicateShortLabelResult.status === "invalid") {
      expect(duplicateShortLabelResult.errors.shortLabel).toBe(
        "Short label must be unique."
      )
      expect(duplicateShortLabelResult.errors.fullLabel).toBeUndefined()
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
    const parentOptions = deriveTaxonomyNodeParentOptions({
      nodeId: fixture.collapsibleBranchNode.id,
      nodes,
    })

    expect(parentOptions).toContainEqual({
      breadcrumbLabels: [
        fixture.rootNode.shortLabel,
        fixture.primarySectionNode.shortLabel,
        fixture.detailsParentNode.shortLabel,
      ],
      id: fixture.detailsParentNode.id,
      label: `${fixture.rootNode.shortLabel} / ${fixture.primarySectionNode.shortLabel} / ${fixture.detailsParentNode.shortLabel}`,
    })
    expect(parentOptions).not.toContainEqual({
      breadcrumbLabels: [
        fixture.rootNode.shortLabel,
        fixture.primarySectionNode.shortLabel,
        fixture.detailsParentNode.shortLabel,
        fixture.collapsibleBranchNode.shortLabel,
      ],
      id: fixture.collapsibleBranchNode.id,
      label:
        `${fixture.rootNode.shortLabel} / ${fixture.primarySectionNode.shortLabel} / ` +
        `${fixture.detailsParentNode.shortLabel} / ${fixture.collapsibleBranchNode.shortLabel}`,
    })
    expect(
      parentOptions.some(
        (option) => option.id === fixture.collapsibleBranchChildren[0].id
      )
    ).toBe(false)
  })
})
