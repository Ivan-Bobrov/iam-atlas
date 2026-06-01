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
      "n-by-context",
      "n-by-explicit-object-subject-assignment",
      "n-by-model-specific-rules",
      "n-by-roles",
      "n-hybrid-access-control",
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
      "n-embac",
      "n-hbac",
      "n-ribac",
      "n-seqbac",
      "n-acm",
      "n-biba",
      "n-blp",
      "n-clark-wilson",
      "n-cw",
      "n-lbac",
      "n-lipner",
      "n-mls-database",
      "n-rbac",
      "n-par-ac",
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
      "n-adribac",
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
        id: "n-access-control->n-by-context",
        source: "n-access-control",
        target: "n-by-context",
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
        id: "n-access-control->n-hybrid-access-control",
        source: "n-access-control",
        target: "n-hybrid-access-control",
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
        id: "n-by-context->n-embac",
        source: "n-by-context",
        target: "n-embac",
      },
      {
        id: "n-by-context->n-hbac",
        source: "n-by-context",
        target: "n-hbac",
      },
      {
        id: "n-by-context->n-ribac",
        source: "n-by-context",
        target: "n-ribac",
      },
      {
        id: "n-by-context->n-seqbac",
        source: "n-by-context",
        target: "n-seqbac",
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
        id: "n-hybrid-access-control->n-par-ac",
        source: "n-hybrid-access-control",
        target: "n-par-ac",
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
        id: "n-ribac->n-adribac",
        source: "n-ribac",
        target: "n-adribac",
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

    expect(graph.nodes).toHaveLength(150)
    expect(graph.edges).toHaveLength(149)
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
    const expectedGraphNodePositions = {
      "n-identity-management": { x: 5547.5, y: 150 },
      "n-access-management": { x: -5547.5, y: 150 },
      "n-access-control": { x: -14542.5, y: 300 },
      "n-by-content": { x: -18392.5, y: 450 },
      "n-by-context": { x: -16712.5, y: 450 },
      "n-by-explicit-object-subject-assignment": { x: -15732.5, y: 450 },
      "n-by-model-specific-rules": { x: -13492.5, y: 450 },
      "n-by-roles": { x: -11252.5, y: 450 },
      "n-hybrid-access-control": { x: -10692.5, y: 450 },
      "n-abac": { x: -19092.5, y: 600 },
      "n-vbac": { x: -17692.5, y: 600 },
      "n-blendcac": { x: -19932.5, y: 750 },
      "n-vpd": { x: -17692.5, y: 750 },
      "n-embac": { x: -17132.5, y: 600 },
      "n-hbac": { x: -16852.5, y: 600 },
      "n-ribac": { x: -16572.5, y: 600 },
      "n-seqbac": { x: -16292.5, y: 600 },
      "n-adribac": { x: -16572.5, y: 750 },
      "n-acm": { x: -15732.5, y: 600 },
      "n-acl": { x: -16012.5, y: 750 },
      "n-authorization-table": { x: -15732.5, y: 750 },
      "n-capac": { x: -15452.5, y: 750 },
      "n-cocapbac": { x: -15592.5, y: 900 },
      "n-fedcac": { x: -15312.5, y: 900 },
      "n-biba": { x: -14332.5, y: 600 },
      "n-blp": { x: -14052.5, y: 600 },
      "n-clark-wilson": { x: -13772.5, y: 600 },
      "n-cw": { x: -13492.5, y: 600 },
      "n-lbac": { x: -13212.5, y: 600 },
      "n-lipner": { x: -12932.5, y: 600 },
      "n-mls-database": { x: -12652.5, y: 600 },
      "n-par-ac": { x: -10692.5, y: 600 },
      "n-authn": { x: -1120, y: 300 },
      "n-authz": { x: 3447.5, y: 300 },
      "n-dac": { x: 3167.5, y: 450 },
      "n-hybrid": { x: 3447.5, y: 450 },
      "n-mac": { x: 3727.5, y: 450 },
      "n-orgcon": { x: 3447.5, y: 600 },
      "n-1fa": { x: -3902.5, y: 450 },
      "n-mfa": { x: 1662.5, y: 450 },
      "n-identity-deprovisioning": { x: 4287.5, y: 300 },
      "n-identity-maintenance": { x: 5547.5, y: 300 },
      "n-identity-provisioning": { x: 6807.5, y: 300 },
      "n-identity-retrieval": { x: 4847.5, y: 450 },
      "n-operation-approval": { x: 5687.5, y: 450 },
      "n-single-level-approval": { x: 6247.5, y: 600 },
      "n-by-inherence": { x: -6072.5, y: 600 },
      "n-by-knowledge": { x: -3412.5, y: 600 },
      "n-by-possession": { x: -1732.5, y: 600 },
      "n-2fa": { x: 437.5, y: 600 },
      "n-3fa": { x: 2607.5, y: 600 },
      "n-dynamic-mfa": { x: 2887.5, y: 600 },
      "n-behavioral-biometrics": { x: -7332.5, y: 750 },
      "n-bio-signal-biometrics": { x: -6212.5, y: 750 },
      "n-multi-modal-biometrics": { x: -5512.5, y: 750 },
      "n-physiological-biometrics": { x: -4812.5, y: 750 },
      "n-cognitive-authentication": { x: -3972.5, y: 750 },
      "n-passwords": { x: -3412.5, y: 750 },
      "n-certificate-based": { x: -2292.5, y: 750 },
      "n-id-based": { x: -1732.5, y: 750 },
      "n-by-knowledge-and-inherence": { x: -612.5, y: 750 },
      "n-by-knowledge-and-possession": { x: 367.5, y: 750 },
      "n-by-possession-and-inherence": { x: 1487.5, y: 750 },
      "n-by-knowledge-and-possession-and-inherence": { x: 2607.5, y: 750 },
      "n-text-passwords": { x: -3272.5, y: 900 },
      "n-text-passwords-and-id-based": { x: 87.5, y: 900 },
    } as const

    for (const [nodeId, position] of Object.entries(
      expectedGraphNodePositions
    )) {
      expect(getGraphNode(graph.nodes, nodeId).position).toEqual(position)
    }
    expect(graph.nodes.map((node) => node.data.visualState)).toEqual(
      Array.from({ length: 150 }, () => "default")
    )
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 149 }, () => "default")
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
    ).toEqual(Array.from({ length: 149 }, () => "dimmed"))
    expect(graph.edges.map((edge) => edge.data?.visualState)).toEqual(
      Array.from({ length: 149 }, () => "dimmed")
    )
    expect(graph.edges.map((edge) => edge.style?.opacity)).toEqual(
      Array.from({ length: 149 }, () => 0.2)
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
