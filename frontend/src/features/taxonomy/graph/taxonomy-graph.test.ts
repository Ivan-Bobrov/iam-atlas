import { describe, expect, it } from "vitest"

import {
  deriveExpandableTaxonomyNodeIds,
  deriveTaxonomyGraph,
  TAXONOMY_NODE_DIMENSIONS,
  TAXONOMY_NODE_TYPE,
  type TaxonomyGraphNode,
} from "./taxonomy-graph"

import { initialTaxonomyNodes } from "@/features/taxonomy/data/initial-taxonomy"
import {
  createTaxonomyNodeFormValueFromNode,
  createTaxonomyNodeFromForm,
  updateTaxonomyNodeFromForm,
} from "@/features/taxonomy/model/taxonomy-node-create"
import { deleteTaxonomyNodeSubtree } from "@/features/taxonomy/model/taxonomy-node-delete"
import { indexTaxonomyChildNodesByParentId } from "@/features/taxonomy/model/taxonomy-node-hierarchy"
import {
  assertCreatedTaxonomyNodeResult,
  assertDeletedTaxonomyNodeResult,
  assertUpdatedTaxonomyNodeResult,
  assertValidTaxonomyTree,
  createDeletionTaxonomyFixture,
  createTaxonomyNodeFixture,
  createValidTaxonomyNodeFormValue,
  createVisibleTreeTaxonomyFixture,
  createWideTaxonomyFixture,
} from "@/features/taxonomy/test-support/taxonomy-scenario-fixtures"
import {
  expectOperationWithinBudget,
  measureSyncOperationMs,
} from "@test/vitest/assertions/performance-budget"

const visualUpdateBudgetMs = 200

describe("deriveTaxonomyGraph", () => {
  function getGraphNode(nodes: readonly TaxonomyGraphNode[], nodeId: string) {
    const graphNode = nodes.find((node) => node.id === nodeId)

    if (!graphNode) {
      throw new Error(`Expected taxonomy graph node ${nodeId} to be derived.`)
    }

    return graphNode
  }

  function getGraphEdge(
    graph: ReturnType<typeof deriveTaxonomyGraph>,
    id: string
  ) {
    const graphEdge = graph.edges.find((edge) => edge.id === id)

    if (!graphEdge) {
      throw new Error(`Expected taxonomy graph edge ${id} to be derived.`)
    }

    return graphEdge
  }

  it("derives the expanded default IAM demo taxonomy graph", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
    })

    expect(graph.nodes.map((node) => node.id)).toEqual([
      "n-iam",
      "n-access-management",
      "n-identity-management",
      "n-access-control",
      "n-authn",
      "n-authz",
      "n-identity-deprovisioning",
      "n-identity-maintenance",
      "n-identity-provisioning",
      "n-by-content",
      "n-by-explicit-object-subject-assignment",
      "n-by-model-specific-rules",
      "n-by-roles",
      "n-1fa",
      "n-mfa",
      "n-dac",
      "n-hybrid",
      "n-mac",
      "n-identity-revocation",
      "n-identity-retrieval",
      "n-identity-storage",
      "n-identity-update",
      "n-operation-approval",
      "n-password-management",
      "n-self-service",
      "n-identity-registration",
      "n-abac",
      "n-cac",
      "n-ebac",
      "n-kbac",
      "n-rebac",
      "n-vbac",
      "n-acm",
      "n-biba",
      "n-blp",
      "n-clark-wilson",
      "n-cw",
      "n-lbac",
      "n-lipner",
      "n-mls-database",
      "n-rbac",
      "n-by-inherence",
      "n-by-knowledge",
      "n-by-possession",
      "n-2fa",
      "n-3fa",
      "n-dynamic-mfa",
      "n-orgcon",
      "n-automated-approval",
      "n-conditional-approval",
      "n-group-approval",
      "n-multi-level-approval",
      "n-single-level-approval",
      "n-blendcac",
      "n-flownac",
      "n-labac",
      "n-ngac",
      "n-pbac",
      "n-sbac",
      "n-scbac",
      "n-vpd",
      "n-acl",
      "n-authorization-table",
      "n-capac",
      "n-arbac97",
      "n-caac",
      "n-carbac",
      "n-dirbac",
      "n-drbac",
      "n-frbac",
      "n-geo-rbac",
      "n-grbac",
      "n-hrbac",
      "n-iacac",
      "n-lrbac",
      "n-msac",
      "n-orbac",
      "n-po-saac",
      "n-rb-rbac",
      "n-sa-ac",
      "n-sa-rbac",
      "n-sarbac",
      "n-sc-rbac",
      "n-sdn-rbac",
      "n-task-rbac",
      "n-tie-rbac",
      "n-trbac",
      "n-trustac",
      "n-behavioral-biometrics",
      "n-bio-signal-biometrics",
      "n-multi-modal-biometrics",
      "n-physiological-biometrics",
      "n-cognitive-authentication",
      "n-cryptographic-keys",
      "n-passwords",
      "n-pin",
      "n-questions",
      "n-certificate-based",
      "n-hardware-based",
      "n-id-based",
      "n-mobile-based",
      "n-otp-tokens",
      "n-by-knowledge-and-inherence",
      "n-by-knowledge-and-possession",
      "n-by-possession-and-inherence",
      "n-by-knowledge-and-possession-and-inherence",
      "n-cocapbac",
      "n-fedcac",
      "n-ca-rbac",
      "n-caacm",
      "n-fb-caac",
      "n-raac",
      "n-relbac",
      "n-adorbac",
      "n-gtrbac",
      "n-gait-biometrics",
      "n-hand-gestures",
      "n-keystroke-biometrics",
      "n-touchstroke-biometrics",
      "n-brainwaves",
      "n-heartbeats",
      "n-face-biometrics",
      "n-fingerprints",
      "n-iris-biometrics",
      "n-knuckleprint-biometrics",
      "n-palmprint-biometrics",
      "n-voice-patterns",
      "n-graphical-passwords",
      "n-text-passwords",
      "n-graphical-passwords-and-biometrics",
      "n-text-passwords-and-biometrics",
      "n-text-passwords-and-id-based",
      "n-text-passwords-and-mobile-based",
      "n-text-passwords-and-otp-tokens",
      "n-id-based-and-biometrics",
      "n-mobile-based-and-biometrics",
      "n-otp-tokens-and-biometrics",
      "n-text-passwords-and-id-based-and-biometrics",
      "n-text-passwords-and-mobile-based-and-biometrics",
      "n-text-passwords-and-otp-tokens-and-biometrics",
      "n-lot-rbac",
      "n-x-gtrbac",
    ])
    expect(
      graph.edges.map(({ id, source, target }) => ({ id, source, target }))
    ).toEqual([
      {
        id: "n-iam->n-access-management",
        source: "n-iam",
        target: "n-access-management",
      },
      {
        id: "n-iam->n-identity-management",
        source: "n-iam",
        target: "n-identity-management",
      },
      {
        id: "n-access-management->n-access-control",
        source: "n-access-management",
        target: "n-access-control",
      },
      {
        id: "n-access-management->n-authn",
        source: "n-access-management",
        target: "n-authn",
      },
      {
        id: "n-access-management->n-authz",
        source: "n-access-management",
        target: "n-authz",
      },
      {
        id: "n-identity-management->n-identity-deprovisioning",
        source: "n-identity-management",
        target: "n-identity-deprovisioning",
      },
      {
        id: "n-identity-management->n-identity-maintenance",
        source: "n-identity-management",
        target: "n-identity-maintenance",
      },
      {
        id: "n-identity-management->n-identity-provisioning",
        source: "n-identity-management",
        target: "n-identity-provisioning",
      },
      {
        id: "n-access-control->n-by-content",
        source: "n-access-control",
        target: "n-by-content",
      },
      {
        id: "n-access-control->n-by-explicit-object-subject-assignment",
        source: "n-access-control",
        target: "n-by-explicit-object-subject-assignment",
      },
      {
        id: "n-access-control->n-by-model-specific-rules",
        source: "n-access-control",
        target: "n-by-model-specific-rules",
      },
      {
        id: "n-access-control->n-by-roles",
        source: "n-access-control",
        target: "n-by-roles",
      },
      {
        id: "n-authn->n-1fa",
        source: "n-authn",
        target: "n-1fa",
      },
      {
        id: "n-authn->n-mfa",
        source: "n-authn",
        target: "n-mfa",
      },
      {
        id: "n-authz->n-dac",
        source: "n-authz",
        target: "n-dac",
      },
      {
        id: "n-authz->n-hybrid",
        source: "n-authz",
        target: "n-hybrid",
      },
      {
        id: "n-authz->n-mac",
        source: "n-authz",
        target: "n-mac",
      },
      {
        id: "n-identity-deprovisioning->n-identity-revocation",
        source: "n-identity-deprovisioning",
        target: "n-identity-revocation",
      },
      {
        id: "n-identity-maintenance->n-identity-retrieval",
        source: "n-identity-maintenance",
        target: "n-identity-retrieval",
      },
      {
        id: "n-identity-maintenance->n-identity-storage",
        source: "n-identity-maintenance",
        target: "n-identity-storage",
      },
      {
        id: "n-identity-maintenance->n-identity-update",
        source: "n-identity-maintenance",
        target: "n-identity-update",
      },
      {
        id: "n-identity-maintenance->n-operation-approval",
        source: "n-identity-maintenance",
        target: "n-operation-approval",
      },
      {
        id: "n-identity-maintenance->n-password-management",
        source: "n-identity-maintenance",
        target: "n-password-management",
      },
      {
        id: "n-identity-maintenance->n-self-service",
        source: "n-identity-maintenance",
        target: "n-self-service",
      },
      {
        id: "n-identity-provisioning->n-identity-registration",
        source: "n-identity-provisioning",
        target: "n-identity-registration",
      },
      {
        id: "n-by-content->n-abac",
        source: "n-by-content",
        target: "n-abac",
      },
      {
        id: "n-by-content->n-cac",
        source: "n-by-content",
        target: "n-cac",
      },
      {
        id: "n-by-content->n-ebac",
        source: "n-by-content",
        target: "n-ebac",
      },
      {
        id: "n-by-content->n-kbac",
        source: "n-by-content",
        target: "n-kbac",
      },
      {
        id: "n-by-content->n-rebac",
        source: "n-by-content",
        target: "n-rebac",
      },
      {
        id: "n-by-content->n-vbac",
        source: "n-by-content",
        target: "n-vbac",
      },
      {
        id: "n-by-explicit-object-subject-assignment->n-acm",
        source: "n-by-explicit-object-subject-assignment",
        target: "n-acm",
      },
      {
        id: "n-by-model-specific-rules->n-biba",
        source: "n-by-model-specific-rules",
        target: "n-biba",
      },
      {
        id: "n-by-model-specific-rules->n-blp",
        source: "n-by-model-specific-rules",
        target: "n-blp",
      },
      {
        id: "n-by-model-specific-rules->n-clark-wilson",
        source: "n-by-model-specific-rules",
        target: "n-clark-wilson",
      },
      {
        id: "n-by-model-specific-rules->n-cw",
        source: "n-by-model-specific-rules",
        target: "n-cw",
      },
      {
        id: "n-by-model-specific-rules->n-lbac",
        source: "n-by-model-specific-rules",
        target: "n-lbac",
      },
      {
        id: "n-by-model-specific-rules->n-lipner",
        source: "n-by-model-specific-rules",
        target: "n-lipner",
      },
      {
        id: "n-by-model-specific-rules->n-mls-database",
        source: "n-by-model-specific-rules",
        target: "n-mls-database",
      },
      {
        id: "n-by-roles->n-rbac",
        source: "n-by-roles",
        target: "n-rbac",
      },
      {
        id: "n-1fa->n-by-inherence",
        source: "n-1fa",
        target: "n-by-inherence",
      },
      {
        id: "n-1fa->n-by-knowledge",
        source: "n-1fa",
        target: "n-by-knowledge",
      },
      {
        id: "n-1fa->n-by-possession",
        source: "n-1fa",
        target: "n-by-possession",
      },
      {
        id: "n-mfa->n-2fa",
        source: "n-mfa",
        target: "n-2fa",
      },
      {
        id: "n-mfa->n-3fa",
        source: "n-mfa",
        target: "n-3fa",
      },
      {
        id: "n-mfa->n-dynamic-mfa",
        source: "n-mfa",
        target: "n-dynamic-mfa",
      },
      {
        id: "n-hybrid->n-orgcon",
        source: "n-hybrid",
        target: "n-orgcon",
      },
      {
        id: "n-operation-approval->n-automated-approval",
        source: "n-operation-approval",
        target: "n-automated-approval",
      },
      {
        id: "n-operation-approval->n-conditional-approval",
        source: "n-operation-approval",
        target: "n-conditional-approval",
      },
      {
        id: "n-operation-approval->n-group-approval",
        source: "n-operation-approval",
        target: "n-group-approval",
      },
      {
        id: "n-operation-approval->n-multi-level-approval",
        source: "n-operation-approval",
        target: "n-multi-level-approval",
      },
      {
        id: "n-operation-approval->n-single-level-approval",
        source: "n-operation-approval",
        target: "n-single-level-approval",
      },
      {
        id: "n-abac->n-blendcac",
        source: "n-abac",
        target: "n-blendcac",
      },
      {
        id: "n-abac->n-flownac",
        source: "n-abac",
        target: "n-flownac",
      },
      {
        id: "n-abac->n-labac",
        source: "n-abac",
        target: "n-labac",
      },
      {
        id: "n-abac->n-ngac",
        source: "n-abac",
        target: "n-ngac",
      },
      {
        id: "n-abac->n-pbac",
        source: "n-abac",
        target: "n-pbac",
      },
      {
        id: "n-abac->n-sbac",
        source: "n-abac",
        target: "n-sbac",
      },
      {
        id: "n-abac->n-scbac",
        source: "n-abac",
        target: "n-scbac",
      },
      {
        id: "n-vbac->n-vpd",
        source: "n-vbac",
        target: "n-vpd",
      },
      {
        id: "n-acm->n-acl",
        source: "n-acm",
        target: "n-acl",
      },
      {
        id: "n-acm->n-authorization-table",
        source: "n-acm",
        target: "n-authorization-table",
      },
      {
        id: "n-acm->n-capac",
        source: "n-acm",
        target: "n-capac",
      },
      {
        id: "n-rbac->n-arbac97",
        source: "n-rbac",
        target: "n-arbac97",
      },
      {
        id: "n-rbac->n-caac",
        source: "n-rbac",
        target: "n-caac",
      },
      {
        id: "n-rbac->n-carbac",
        source: "n-rbac",
        target: "n-carbac",
      },
      {
        id: "n-rbac->n-dirbac",
        source: "n-rbac",
        target: "n-dirbac",
      },
      {
        id: "n-rbac->n-drbac",
        source: "n-rbac",
        target: "n-drbac",
      },
      {
        id: "n-rbac->n-frbac",
        source: "n-rbac",
        target: "n-frbac",
      },
      {
        id: "n-rbac->n-geo-rbac",
        source: "n-rbac",
        target: "n-geo-rbac",
      },
      {
        id: "n-rbac->n-grbac",
        source: "n-rbac",
        target: "n-grbac",
      },
      {
        id: "n-rbac->n-hrbac",
        source: "n-rbac",
        target: "n-hrbac",
      },
      {
        id: "n-rbac->n-iacac",
        source: "n-rbac",
        target: "n-iacac",
      },
      {
        id: "n-rbac->n-lrbac",
        source: "n-rbac",
        target: "n-lrbac",
      },
      {
        id: "n-rbac->n-msac",
        source: "n-rbac",
        target: "n-msac",
      },
      {
        id: "n-rbac->n-orbac",
        source: "n-rbac",
        target: "n-orbac",
      },
      {
        id: "n-rbac->n-po-saac",
        source: "n-rbac",
        target: "n-po-saac",
      },
      {
        id: "n-rbac->n-rb-rbac",
        source: "n-rbac",
        target: "n-rb-rbac",
      },
      {
        id: "n-rbac->n-sa-ac",
        source: "n-rbac",
        target: "n-sa-ac",
      },
      {
        id: "n-rbac->n-sa-rbac",
        source: "n-rbac",
        target: "n-sa-rbac",
      },
      {
        id: "n-rbac->n-sarbac",
        source: "n-rbac",
        target: "n-sarbac",
      },
      {
        id: "n-rbac->n-sc-rbac",
        source: "n-rbac",
        target: "n-sc-rbac",
      },
      {
        id: "n-rbac->n-sdn-rbac",
        source: "n-rbac",
        target: "n-sdn-rbac",
      },
      {
        id: "n-rbac->n-task-rbac",
        source: "n-rbac",
        target: "n-task-rbac",
      },
      {
        id: "n-rbac->n-tie-rbac",
        source: "n-rbac",
        target: "n-tie-rbac",
      },
      {
        id: "n-rbac->n-trbac",
        source: "n-rbac",
        target: "n-trbac",
      },
      {
        id: "n-rbac->n-trustac",
        source: "n-rbac",
        target: "n-trustac",
      },
      {
        id: "n-by-inherence->n-behavioral-biometrics",
        source: "n-by-inherence",
        target: "n-behavioral-biometrics",
      },
      {
        id: "n-by-inherence->n-bio-signal-biometrics",
        source: "n-by-inherence",
        target: "n-bio-signal-biometrics",
      },
      {
        id: "n-by-inherence->n-multi-modal-biometrics",
        source: "n-by-inherence",
        target: "n-multi-modal-biometrics",
      },
      {
        id: "n-by-inherence->n-physiological-biometrics",
        source: "n-by-inherence",
        target: "n-physiological-biometrics",
      },
      {
        id: "n-by-knowledge->n-cognitive-authentication",
        source: "n-by-knowledge",
        target: "n-cognitive-authentication",
      },
      {
        id: "n-by-knowledge->n-cryptographic-keys",
        source: "n-by-knowledge",
        target: "n-cryptographic-keys",
      },
      {
        id: "n-by-knowledge->n-passwords",
        source: "n-by-knowledge",
        target: "n-passwords",
      },
      {
        id: "n-by-knowledge->n-pin",
        source: "n-by-knowledge",
        target: "n-pin",
      },
      {
        id: "n-by-knowledge->n-questions",
        source: "n-by-knowledge",
        target: "n-questions",
      },
      {
        id: "n-by-possession->n-certificate-based",
        source: "n-by-possession",
        target: "n-certificate-based",
      },
      {
        id: "n-by-possession->n-hardware-based",
        source: "n-by-possession",
        target: "n-hardware-based",
      },
      {
        id: "n-by-possession->n-id-based",
        source: "n-by-possession",
        target: "n-id-based",
      },
      {
        id: "n-by-possession->n-mobile-based",
        source: "n-by-possession",
        target: "n-mobile-based",
      },
      {
        id: "n-by-possession->n-otp-tokens",
        source: "n-by-possession",
        target: "n-otp-tokens",
      },
      {
        id: "n-2fa->n-by-knowledge-and-inherence",
        source: "n-2fa",
        target: "n-by-knowledge-and-inherence",
      },
      {
        id: "n-2fa->n-by-knowledge-and-possession",
        source: "n-2fa",
        target: "n-by-knowledge-and-possession",
      },
      {
        id: "n-2fa->n-by-possession-and-inherence",
        source: "n-2fa",
        target: "n-by-possession-and-inherence",
      },
      {
        id: "n-3fa->n-by-knowledge-and-possession-and-inherence",
        source: "n-3fa",
        target: "n-by-knowledge-and-possession-and-inherence",
      },
      {
        id: "n-capac->n-cocapbac",
        source: "n-capac",
        target: "n-cocapbac",
      },
      {
        id: "n-capac->n-fedcac",
        source: "n-capac",
        target: "n-fedcac",
      },
      {
        id: "n-caac->n-ca-rbac",
        source: "n-caac",
        target: "n-ca-rbac",
      },
      {
        id: "n-caac->n-caacm",
        source: "n-caac",
        target: "n-caacm",
      },
      {
        id: "n-caac->n-fb-caac",
        source: "n-caac",
        target: "n-fb-caac",
      },
      {
        id: "n-caac->n-raac",
        source: "n-caac",
        target: "n-raac",
      },
      {
        id: "n-caac->n-relbac",
        source: "n-caac",
        target: "n-relbac",
      },
      {
        id: "n-orbac->n-adorbac",
        source: "n-orbac",
        target: "n-adorbac",
      },
      {
        id: "n-trbac->n-gtrbac",
        source: "n-trbac",
        target: "n-gtrbac",
      },
      {
        id: "n-behavioral-biometrics->n-gait-biometrics",
        source: "n-behavioral-biometrics",
        target: "n-gait-biometrics",
      },
      {
        id: "n-behavioral-biometrics->n-hand-gestures",
        source: "n-behavioral-biometrics",
        target: "n-hand-gestures",
      },
      {
        id: "n-behavioral-biometrics->n-keystroke-biometrics",
        source: "n-behavioral-biometrics",
        target: "n-keystroke-biometrics",
      },
      {
        id: "n-behavioral-biometrics->n-touchstroke-biometrics",
        source: "n-behavioral-biometrics",
        target: "n-touchstroke-biometrics",
      },
      {
        id: "n-bio-signal-biometrics->n-brainwaves",
        source: "n-bio-signal-biometrics",
        target: "n-brainwaves",
      },
      {
        id: "n-bio-signal-biometrics->n-heartbeats",
        source: "n-bio-signal-biometrics",
        target: "n-heartbeats",
      },
      {
        id: "n-physiological-biometrics->n-face-biometrics",
        source: "n-physiological-biometrics",
        target: "n-face-biometrics",
      },
      {
        id: "n-physiological-biometrics->n-fingerprints",
        source: "n-physiological-biometrics",
        target: "n-fingerprints",
      },
      {
        id: "n-physiological-biometrics->n-iris-biometrics",
        source: "n-physiological-biometrics",
        target: "n-iris-biometrics",
      },
      {
        id: "n-physiological-biometrics->n-knuckleprint-biometrics",
        source: "n-physiological-biometrics",
        target: "n-knuckleprint-biometrics",
      },
      {
        id: "n-physiological-biometrics->n-palmprint-biometrics",
        source: "n-physiological-biometrics",
        target: "n-palmprint-biometrics",
      },
      {
        id: "n-physiological-biometrics->n-voice-patterns",
        source: "n-physiological-biometrics",
        target: "n-voice-patterns",
      },
      {
        id: "n-passwords->n-graphical-passwords",
        source: "n-passwords",
        target: "n-graphical-passwords",
      },
      {
        id: "n-passwords->n-text-passwords",
        source: "n-passwords",
        target: "n-text-passwords",
      },
      {
        id: "n-by-knowledge-and-inherence->n-graphical-passwords-and-biometrics",
        source: "n-by-knowledge-and-inherence",
        target: "n-graphical-passwords-and-biometrics",
      },
      {
        id: "n-by-knowledge-and-inherence->n-text-passwords-and-biometrics",
        source: "n-by-knowledge-and-inherence",
        target: "n-text-passwords-and-biometrics",
      },
      {
        id: "n-by-knowledge-and-possession->n-text-passwords-and-id-based",
        source: "n-by-knowledge-and-possession",
        target: "n-text-passwords-and-id-based",
      },
      {
        id: "n-by-knowledge-and-possession->n-text-passwords-and-mobile-based",
        source: "n-by-knowledge-and-possession",
        target: "n-text-passwords-and-mobile-based",
      },
      {
        id: "n-by-knowledge-and-possession->n-text-passwords-and-otp-tokens",
        source: "n-by-knowledge-and-possession",
        target: "n-text-passwords-and-otp-tokens",
      },
      {
        id: "n-by-possession-and-inherence->n-id-based-and-biometrics",
        source: "n-by-possession-and-inherence",
        target: "n-id-based-and-biometrics",
      },
      {
        id: "n-by-possession-and-inherence->n-mobile-based-and-biometrics",
        source: "n-by-possession-and-inherence",
        target: "n-mobile-based-and-biometrics",
      },
      {
        id: "n-by-possession-and-inherence->n-otp-tokens-and-biometrics",
        source: "n-by-possession-and-inherence",
        target: "n-otp-tokens-and-biometrics",
      },
      {
        id: "n-by-knowledge-and-possession-and-inherence->n-text-passwords-and-id-based-and-biometrics",
        source: "n-by-knowledge-and-possession-and-inherence",
        target: "n-text-passwords-and-id-based-and-biometrics",
      },
      {
        id: "n-by-knowledge-and-possession-and-inherence->n-text-passwords-and-mobile-based-and-biometrics",
        source: "n-by-knowledge-and-possession-and-inherence",
        target: "n-text-passwords-and-mobile-based-and-biometrics",
      },
      {
        id: "n-by-knowledge-and-possession-and-inherence->n-text-passwords-and-otp-tokens-and-biometrics",
        source: "n-by-knowledge-and-possession-and-inherence",
        target: "n-text-passwords-and-otp-tokens-and-biometrics",
      },
      {
        id: "n-gtrbac->n-lot-rbac",
        source: "n-gtrbac",
        target: "n-lot-rbac",
      },
      {
        id: "n-gtrbac->n-x-gtrbac",
        source: "n-gtrbac",
        target: "n-x-gtrbac",
      },
    ])

    expect(graph.nodes).toHaveLength(142)
    expect(graph.edges).toHaveLength(141)
    expect(getGraphNode(graph.nodes, "n-iam")).toMatchObject({
      connectable: false,
      data: {
        fullLabel: "Identity and Access Management (IAM)",
        hasChildren: true,
        isExpanded: true,
        nodeId: "n-iam",
        shortLabel: "IAM",
        visualState: "default",
      },
      deletable: false,
      draggable: false,
      height: TAXONOMY_NODE_DIMENSIONS.height,
      id: "n-iam",
      position: {
        x: 0,
        y: 0,
      },
      selectable: false,
      type: TAXONOMY_NODE_TYPE,
      width: TAXONOMY_NODE_DIMENSIONS.width,
    })
    expect(getGraphNode(graph.nodes, "n-identity-management").position).toEqual(
      {
        x: 5477.5,
        y: 150,
      }
    )
    expect(getGraphNode(graph.nodes, "n-access-management").position).toEqual({
      x: -5477.5,
      y: 150,
    })
    expect(getGraphNode(graph.nodes, "n-access-control").position).toEqual({
      x: -14332.5,
      y: 300,
    })
    expect(getGraphNode(graph.nodes, "n-by-content").position).toEqual({
      x: -17342.5,
      y: 450,
    })
    expect(
      getGraphNode(graph.nodes, "n-by-explicit-object-subject-assignment")
        .position
    ).toEqual({
      x: -15802.5,
      y: 450,
    })
    expect(
      getGraphNode(graph.nodes, "n-by-model-specific-rules").position
    ).toEqual({
      x: -13562.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-by-roles").position).toEqual({
      x: -11322.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-abac").position).toEqual({
      x: -18042.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-vbac").position).toEqual({
      x: -16642.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-blendcac").position).toEqual({
      x: -18882.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-vpd").position).toEqual({
      x: -16642.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-acm").position).toEqual({
      x: -15802.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-acl").position).toEqual({
      x: -16082.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-authorization-table").position).toEqual(
      {
        x: -15802.5,
        y: 750,
      }
    )
    expect(getGraphNode(graph.nodes, "n-capac").position).toEqual({
      x: -15522.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-cocapbac").position).toEqual({
      x: -15662.5,
      y: 900,
    })
    expect(getGraphNode(graph.nodes, "n-fedcac").position).toEqual({
      x: -15382.5,
      y: 900,
    })
    expect(getGraphNode(graph.nodes, "n-biba").position).toEqual({
      x: -14402.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-blp").position).toEqual({
      x: -14122.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-clark-wilson").position).toEqual({
      x: -13842.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-cw").position).toEqual({
      x: -13562.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-lbac").position).toEqual({
      x: -13282.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-lipner").position).toEqual({
      x: -13002.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-mls-database").position).toEqual({
      x: -12722.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-authn").position).toEqual({
      x: -1190,
      y: 300,
    })
    expect(getGraphNode(graph.nodes, "n-authz").position).toEqual({
      x: 3377.5,
      y: 300,
    })
    expect(getGraphNode(graph.nodes, "n-dac").position).toEqual({
      x: 3097.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-hybrid").position).toEqual({
      x: 3377.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-mac").position).toEqual({
      x: 3657.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-orgcon").position).toEqual({
      x: 3377.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-1fa").position).toEqual({
      x: -3972.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-mfa").position).toEqual({
      x: 1592.5,
      y: 450,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-deprovisioning").position
    ).toEqual({
      x: 4217.5,
      y: 300,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-maintenance").position
    ).toEqual({
      x: 5477.5,
      y: 300,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-provisioning").position
    ).toEqual({
      x: 6737.5,
      y: 300,
    })
    expect(getGraphNode(graph.nodes, "n-identity-retrieval").position).toEqual({
      x: 4777.5,
      y: 450,
    })
    expect(getGraphNode(graph.nodes, "n-operation-approval").position).toEqual({
      x: 5617.5,
      y: 450,
    })
    expect(
      getGraphNode(graph.nodes, "n-single-level-approval").position
    ).toEqual({
      x: 6177.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-by-inherence").position).toEqual({
      x: -6142.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-by-knowledge").position).toEqual({
      x: -3482.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-by-possession").position).toEqual({
      x: -1802.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-2fa").position).toEqual({
      x: 367.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-3fa").position).toEqual({
      x: 2537.5,
      y: 600,
    })
    expect(getGraphNode(graph.nodes, "n-dynamic-mfa").position).toEqual({
      x: 2817.5,
      y: 600,
    })
    expect(
      getGraphNode(graph.nodes, "n-behavioral-biometrics").position
    ).toEqual({
      x: -7402.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-bio-signal-biometrics").position
    ).toEqual({
      x: -6282.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-multi-modal-biometrics").position
    ).toEqual({
      x: -5582.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-physiological-biometrics").position
    ).toEqual({
      x: -4882.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-cognitive-authentication").position
    ).toEqual({
      x: -4042.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-passwords").position).toEqual({
      x: -3482.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-certificate-based").position).toEqual({
      x: -2362.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-id-based").position).toEqual({
      x: -1802.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-by-knowledge-and-inherence").position
    ).toEqual({
      x: -682.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-by-knowledge-and-possession").position
    ).toEqual({
      x: 297.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-by-possession-and-inherence").position
    ).toEqual({
      x: 1417.5,
      y: 750,
    })
    expect(
      getGraphNode(graph.nodes, "n-by-knowledge-and-possession-and-inherence")
        .position
    ).toEqual({
      x: 2537.5,
      y: 750,
    })
    expect(getGraphNode(graph.nodes, "n-text-passwords").position).toEqual({
      x: -3342.5,
      y: 900,
    })
    expect(
      getGraphNode(graph.nodes, "n-text-passwords-and-id-based").position
    ).toEqual({
      x: 17.5,
      y: 900,
    })
    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: 142 }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 141 }, () => "default")
    )
  })

  it("emphasizes the selected node, its ancestors, and the connections on that branch", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
      selectedNodeId: "n-identity-retrieval",
    })

    expect(
      getGraphNode(graph.nodes, "n-identity-retrieval").data
    ).toMatchObject({
      visualState: "selected",
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-maintenance").data
    ).toMatchObject({
      visualState: "context",
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-management").data
    ).toMatchObject({
      visualState: "context",
    })
    expect(getGraphNode(graph.nodes, "n-iam").data).toMatchObject({
      visualState: "context",
    })
    expect(getGraphNode(graph.nodes, "n-identity-storage").data).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphEdge(graph, "n-iam->n-identity-management").data
    ).toMatchObject({
      visualState: "active",
    })
    expect(getGraphEdge(graph, "n-iam->n-identity-management").style).toEqual(
      expect.objectContaining({
        opacity: 1,
      })
    )
    expect(
      getGraphEdge(graph, "n-identity-maintenance->n-identity-retrieval").data
    ).toMatchObject({
      visualState: "active",
    })
    expect(
      getGraphEdge(graph, "n-identity-maintenance->n-identity-storage").data
    ).toMatchObject({
      visualState: "dimmed",
    })
    expect(
      getGraphEdge(graph, "n-identity-maintenance->n-identity-storage").style
    ).toEqual(
      expect.objectContaining({
        opacity: 0.2,
      })
    )
    expect(
      getGraphEdge(graph, "n-identity-management->n-identity-provisioning").data
    ).toMatchObject({
      visualState: "dimmed",
    })
  })

  it("dims every connection when the selected node is the root", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: deriveExpandableTaxonomyNodeIds(initialTaxonomyNodes),
      selectedNodeId: "n-iam",
    })

    expect(getGraphNode(graph.nodes, "n-iam").data).toMatchObject({
      visualState: "selected",
    })
    expect(
      graph.nodes
        .filter((node) => node.id !== "n-iam")
        .map((node) => node.data.visualState)
    ).toEqual(Array.from({ length: 141 }, () => "dimmed"))
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 141 }, () => "dimmed")
    )
    expect(graph.edges.map((edge) => edge.style?.opacity)).toEqual(
      Array.from({ length: 141 }, () => 0.2)
    )
  })

  it("falls back to the default visual state when the selected node is not visible", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: new Set(["n-iam", "n-identity-management"]),
      selectedNodeId: "n-identity-retrieval",
    })

    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: 6 }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 5 }, () => "default")
    )
  })

  it("hides only the descendants of a collapsed branch", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: new Set(["n-iam", "n-identity-management"]),
    })

    expect(graph.nodes.map((node) => node.id)).toEqual([
      "n-iam",
      "n-access-management",
      "n-identity-management",
      "n-identity-deprovisioning",
      "n-identity-maintenance",
      "n-identity-provisioning",
    ])
    expect(graph.edges.map((edge) => edge.id)).toEqual([
      "n-iam->n-access-management",
      "n-iam->n-identity-management",
      "n-identity-management->n-identity-deprovisioning",
      "n-identity-management->n-identity-maintenance",
      "n-identity-management->n-identity-provisioning",
    ])
    expect(
      getGraphNode(graph.nodes, "n-identity-maintenance").data
    ).toMatchObject({
      hasChildren: true,
      isExpanded: false,
    })
    expect(
      getGraphNode(graph.nodes, "n-identity-management").data
    ).toMatchObject({
      hasChildren: true,
      isExpanded: true,
    })
  })

  it("keeps the root visible when the root branch is collapsed", () => {
    const graph = deriveTaxonomyGraph(initialTaxonomyNodes, {
      expandedNodeIds: new Set(),
    })

    expect(graph.edges).toEqual([])
    expect(graph.nodes).toHaveLength(1)
    expect(getGraphNode(graph.nodes, "n-iam")).toMatchObject({
      data: {
        hasChildren: true,
        isExpanded: false,
      },
      position: {
        x: 0,
        y: 0,
      },
    })
  })

  it("TAX-FEAT-01-QS-PER-02 derives first-child placement for a created node under 1,000 siblings within 200 ms", () => {
    const fixture = createWideTaxonomyFixture({
      childCount: 1_000,
      parentId: "n-create-visual-parent",
      parentLabel: "Create Visual Parent",
      rootId: "n-create-visual-root",
      rootLabel: "Create Visual Root",
    })

    function createAndDeriveGraph() {
      const creationResult = assertCreatedTaxonomyNodeResult(
        createTaxonomyNodeFromForm({
          generateNodeId: () => "created-first-child",
          nodes: fixture.nodes,
          parentId: fixture.parentNode.id,
          value: createValidTaxonomyNodeFormValue({
            parentId: fixture.parentNode.id,
            shortLabel: "AAA Created First Child",
          }),
        })
      )
      const graph = deriveTaxonomyGraph(creationResult.nodes, {
        expandedNodeIds: deriveExpandableTaxonomyNodeIds(creationResult.nodes),
      })

      return {
        creationResult,
        graph,
      }
    }

    createAndDeriveGraph()

    const { durationMs, result } = measureSyncOperationMs(createAndDeriveGraph)
    const parentGraphNodeIndex = result.graph.nodes.findIndex(
      (node) => node.id === fixture.parentNode.id
    )
    const firstVisibleChildNode = result.graph.nodes[parentGraphNodeIndex + 1]
    const sortedChildNodeIds = indexTaxonomyChildNodesByParentId(
      result.creationResult.nodes
    )
      .get(fixture.parentNode.id)
      ?.map((node) => node.id)

    expectOperationWithinBudget(durationMs, visualUpdateBudgetMs)
    expect(firstVisibleChildNode?.id).toBe("n-created-first-child")
    expect(sortedChildNodeIds?.slice(0, 3)).toEqual([
      "n-created-first-child",
      "n-create-visual-parent-child-0000",
      "n-create-visual-parent-child-0001",
    ])
  })

  it("TAX-FEAT-02-QS-PER-01 derives expanded and collapsed graph states for 1,000 visible nodes within 200 ms each", () => {
    const fixture = createVisibleTreeTaxonomyFixture(1_000)
    const expandedNodeIds = deriveExpandableTaxonomyNodeIds(fixture.nodes)
    const collapsedNodeIds = new Set([fixture.rootNode.id])

    deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds })
    deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds: collapsedNodeIds })

    const expandedMeasurement = measureSyncOperationMs(() =>
      deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds })
    )
    const collapsedMeasurement = measureSyncOperationMs(() =>
      deriveTaxonomyGraph(fixture.nodes, { expandedNodeIds: collapsedNodeIds })
    )

    expectOperationWithinBudget(
      expandedMeasurement.durationMs,
      visualUpdateBudgetMs
    )
    expectOperationWithinBudget(
      collapsedMeasurement.durationMs,
      visualUpdateBudgetMs
    )
    expect(expandedMeasurement.result.nodes).toHaveLength(1_000)
    expect(collapsedMeasurement.result.nodes.map((node) => node.id)).toEqual([
      fixture.rootNode.id,
      fixture.parentNode.id,
    ])
  })

  it("TAX-FEAT-03-QS-PER-02 derives first-child placement for a moved node under 1,000 siblings within 200 ms", () => {
    const fixture = createWideTaxonomyFixture({
      childCount: 1_000,
      childLabelPrefix: "Existing Child",
      parentId: "n-move-new-parent",
      parentLabel: "Move New Parent",
      rootId: "n-move-root",
      rootLabel: "Move Root",
    })
    const oldParentNode = createTaxonomyNodeFixture({
      id: "n-move-old-parent",
      parentId: fixture.rootNode.id,
      shortLabel: "Move Old Parent",
    })
    const movedNode = createTaxonomyNodeFixture({
      id: "n-moved-node",
      parentId: oldParentNode.id,
      shortLabel: "AAA Moved Node",
    })
    const movedChildNode = createTaxonomyNodeFixture({
      id: "n-moved-node-child",
      parentId: movedNode.id,
      shortLabel: "Moved Node Child",
    })
    const nodes = [...fixture.nodes, oldParentNode, movedNode, movedChildNode]

    function moveAndDeriveGraph() {
      const updateResult = assertUpdatedTaxonomyNodeResult(
        updateTaxonomyNodeFromForm({
          nodeId: movedNode.id,
          nodes,
          value: {
            ...createTaxonomyNodeFormValueFromNode(movedNode),
            parentId: fixture.parentNode.id,
          },
        })
      )
      const graph = deriveTaxonomyGraph(updateResult.nodes, {
        expandedNodeIds: deriveExpandableTaxonomyNodeIds(updateResult.nodes),
      })

      return {
        graph,
        updateResult,
      }
    }

    moveAndDeriveGraph()

    const { durationMs, result } = measureSyncOperationMs(moveAndDeriveGraph)
    const hasMovedNodeEdge = result.graph.edges.some(
      (edge) =>
        edge.source === fixture.parentNode.id && edge.target === movedNode.id
    )
    const sortedChildNodeIds = indexTaxonomyChildNodesByParentId(
      result.updateResult.nodes
    )
      .get(fixture.parentNode.id)
      ?.map((node) => node.id)

    expectOperationWithinBudget(durationMs, visualUpdateBudgetMs)
    expect(hasMovedNodeEdge).toBe(true)
    expect(sortedChildNodeIds?.slice(0, 3)).toEqual([
      movedNode.id,
      "n-move-new-parent-child-0000",
      "n-move-new-parent-child-0001",
    ])
    expect(
      result.updateResult.nodes.find((node) => node.id === movedChildNode.id)
        ?.parentId
    ).toBe(movedNode.id)
  })

  it("TAX-FEAT-04-QS-PER-02 derives the visible graph after deleting a non-root subtree from 1,000 visible nodes within 200 ms", () => {
    const fixture = createDeletionTaxonomyFixture(1_000)

    function deleteAndDeriveGraph() {
      const deletionResult = assertDeletedTaxonomyNodeResult(
        deleteTaxonomyNodeSubtree({
          nodeId: fixture.deletedNode.id,
          nodes: fixture.nodes,
        })
      )
      const graph = deriveTaxonomyGraph(deletionResult.nodes, {
        expandedNodeIds: deriveExpandableTaxonomyNodeIds(deletionResult.nodes),
      })

      return {
        deletionResult,
        graph,
      }
    }

    deleteAndDeriveGraph()

    const { durationMs, result } = measureSyncOperationMs(deleteAndDeriveGraph)
    const graphNodeIds = result.graph.nodes.map((node) => node.id)

    expectOperationWithinBudget(durationMs, visualUpdateBudgetMs)
    expect(graphNodeIds).not.toContain(fixture.deletedNode.id)
    expect(graphNodeIds).not.toContain(fixture.deletedChildNode.id)
    expect(result.graph.nodes).toHaveLength(998)
    assertValidTaxonomyTree(result.deletionResult.nodes)
  })

  it("returns an empty graph when no root taxonomy node exists", () => {
    expect(deriveTaxonomyGraph([])).toEqual({
      edges: [],
      nodes: [],
    })
  })
})
