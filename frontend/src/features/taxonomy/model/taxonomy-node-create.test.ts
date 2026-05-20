import { describe, expect, it, vi } from "vitest"

import {
  createEmptyTaxonomyNodeFormValue,
  createTaxonomyNodeFromForm,
} from "./taxonomy-node-create"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"

describe("taxonomy node creation", () => {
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
})
