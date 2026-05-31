import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import { initialTaxonomyNodes } from "./initial-taxonomy"
import { validateCanonicalTaxonomyBundle } from "./taxonomy-runtime-validation"

const targetCanonicalNodeIds = [
  "n-iam",
  "n-access-management",
  "n-authn",
  "n-1fa",
  "n-by-knowledge",
  "n-passwords",
  "n-text-passwords",
  "n-graphical-passwords",
  "n-cognitive-authentication",
  "n-pin",
  "n-questions",
  "n-cryptographic-keys",
  "n-by-possession",
  "n-id-based",
  "n-otp-tokens",
  "n-mobile-based",
  "n-certificate-based",
  "n-hardware-based",
  "n-authz",
  "n-access-control",
  "n-identity-management",
  "n-identity-provisioning",
  "n-identity-registration",
  "n-identity-maintenance",
  "n-identity-storage",
  "n-identity-retrieval",
  "n-identity-update",
  "n-operation-approval",
  "n-single-level-approval",
  "n-multi-level-approval",
  "n-conditional-approval",
  "n-group-approval",
  "n-automated-approval",
  "n-self-service",
  "n-password-management",
  "n-identity-deprovisioning",
  "n-identity-revocation",
] as const

const removedDummyNodeIds = ["n-authentication", "n-authorization"] as const

const accessManagementNodeExpectations = [
  {
    anchorSource: {
      cite: "Wang et al., 2025",
      url: "https://doi.org/10.1016/j.comnet.2025.111718",
    },
    id: "n-access-management",
    parentId: "n-iam",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-authn",
    parentId: "n-access-management",
  },
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    id: "n-authz",
    parentId: "n-access-management",
  },
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    id: "n-access-control",
    parentId: "n-access-management",
  },
] as const

const authnKnowledgeBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-1fa",
    parentId: "n-authn",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-knowledge",
    parentId: "n-1fa",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-passwords",
    parentId: "n-by-knowledge",
  },
  {
    anchorSource: {
      cite: "Klein, 1992",
      url: "https://www.osti.gov/biblio/459485",
    },
    id: "n-text-passwords",
    parentId: "n-passwords",
  },
  {
    anchorSource: {
      cite: "Jermyn et al., 1999",
      url: "https://doi.org/10.5555/1251421.1251422",
    },
    id: "n-graphical-passwords",
    parentId: "n-passwords",
  },
  {
    anchorSource: {
      cite: "Weinshall, 2006",
      url: "https://doi.org/10.1109/SP.2006.10",
    },
    id: "n-cognitive-authentication",
    parentId: "n-by-knowledge",
  },
  {
    anchorSource: {
      cite: "Wang et al., 2017",
      url: "https://doi.org/10.1145/3052973.3053031",
    },
    id: "n-pin",
    parentId: "n-by-knowledge",
  },
  {
    anchorSource: {
      cite: "Haga and Zviran, 1991",
      url: "https://doi.org/10.1016/0306-4379(91)90005-T",
    },
    id: "n-questions",
    parentId: "n-by-knowledge",
  },
  {
    anchorSource: {
      cite: "Needham and Schroeder, 1978",
      url: "https://doi.org/10.1145/359657.359659",
    },
    id: "n-cryptographic-keys",
    parentId: "n-by-knowledge",
  },
] as const

const authnPossessionBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-possession",
    parentId: "n-1fa",
  },
  {
    anchorSource: {
      cite: "Abadi et al., 1993",
      url: "https://doi.org/10.1016/0167-6423(93)90002-7",
    },
    id: "n-id-based",
    parentId: "n-by-possession",
  },
  {
    anchorSource: {
      cite: "Rubin, 1995",
      url: "https://www.usenix.org/conference/5th-usenix-unix-security-symposium/independent-one-time-passwords",
    },
    id: "n-otp-tokens",
    parentId: "n-by-possession",
  },
  {
    anchorSource: {
      cite: "Zhu et al., 2014",
      url: "https://doi.org/10.1109/INFCOMW.2014.6849280",
    },
    id: "n-mobile-based",
    parentId: "n-by-possession",
  },
  {
    anchorSource: {
      cite: "Tardo and Alagappan, 1991",
      url: "https://doi.org/10.1109/RISP.1991.130791",
    },
    id: "n-certificate-based",
    parentId: "n-by-possession",
  },
  {
    anchorSource: {
      cite: "O'Gorman, 2003",
      url: "https://doi.org/10.1109/JPROC.2003.819611",
    },
    id: "n-hardware-based",
    parentId: "n-by-possession",
  },
] as const

function expectAbsoluteUrl(url: string) {
  expect(() => new URL(url)).not.toThrow()
}

describe("canonical taxonomy bundle", () => {
  it("bundles the versioned canonical IAM taxonomy data", () => {
    const { taxonomy } = canonicalTaxonomyBundle
    const nodeIds = taxonomy.nodes.map((node) => node.id)
    const shortLabels = taxonomy.nodes.map((node) =>
      node.shortLabel.toLocaleLowerCase()
    )
    const fullLabels = taxonomy.nodes.map((node) =>
      node.fullLabel.toLocaleLowerCase()
    )
    const selfServiceNode = taxonomy.nodes.find(
      (node) => node.id === "n-self-service"
    )
    const accessControlNode = taxonomy.nodes.find(
      (node) => node.id === "n-access-control"
    )

    expect(canonicalTaxonomyBundle).toMatchObject({
      format: "iam-atlas-canonical-taxonomy",
      formatVersion: 1,
      taxonomy: {
        rootNodeId: "n-iam",
        schemaVersion: 1,
      },
    })
    expect(validateCanonicalTaxonomyBundle(canonicalTaxonomyBundle)).toEqual({
      bundle: canonicalTaxonomyBundle,
      status: "valid",
    })
    expect(taxonomy.revision.length).toBeGreaterThan(0)
    expect(Number.isNaN(Date.parse(taxonomy.updatedAt))).toBe(false)
    expect(taxonomy.nodes).toHaveLength(37)
    expect(taxonomy.nodes.some((node) => node.id === taxonomy.rootNodeId)).toBe(
      true
    )
    expect(nodeIds).toEqual(expect.arrayContaining([...targetCanonicalNodeIds]))
    for (const removedNodeId of removedDummyNodeIds) {
      expect(nodeIds).not.toContain(removedNodeId)
    }
    for (const expectedNode of accessManagementNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    for (const expectedNode of authnKnowledgeBranchNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    for (const expectedNode of authnPossessionBranchNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    expect(accessControlNode?.supportingSources).toEqual(
      expect.arrayContaining([
        {
          cite: "Kayes et al., 2020",
          url: "https://doi.org/10.3390/s20092464",
        },
      ])
    )
    expect(new Set(shortLabels).size).toBe(shortLabels.length)
    expect(new Set(fullLabels).size).toBe(fullLabels.length)
    for (const node of taxonomy.nodes) {
      expect(node.description.trim().length).toBeGreaterThan(0)
      expect(node.description).not.toMatch(
        /\b(?:node tag|zotero tag|tagged)\b/i
      )
      expectAbsoluteUrl(node.anchorSource.url)
      for (const supportingSource of node.supportingSources) {
        expectAbsoluteUrl(supportingSource.url)
      }
    }
    expect(selfServiceNode?.description).toContain("Evidence review pending")
    expect(initialTaxonomyNodes).toEqual(taxonomy.nodes)
    expect(initialTaxonomyNodes).toHaveLength(taxonomy.nodes.length)
  })
})
