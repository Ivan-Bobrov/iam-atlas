import { describe, expect, it } from "vitest"

import { canonicalTaxonomyBundle } from "./canonical-taxonomy"
import { initialTaxonomyNodes } from "./initial-taxonomy"
import { validateCanonicalTaxonomyBundle } from "./taxonomy-runtime-validation"

const targetCanonicalNodeIds = [
  "n-iam",
  "n-access-management",
  "n-authn",
  "n-1fa",
  "n-mfa",
  "n-2fa",
  "n-by-knowledge-and-possession",
  "n-text-passwords-and-id-based",
  "n-text-passwords-and-mobile-based",
  "n-text-passwords-and-otp-tokens",
  "n-by-knowledge-and-inherence",
  "n-text-passwords-and-biometrics",
  "n-graphical-passwords-and-biometrics",
  "n-by-possession-and-inherence",
  "n-id-based-and-biometrics",
  "n-otp-tokens-and-biometrics",
  "n-mobile-based-and-biometrics",
  "n-3fa",
  "n-by-knowledge-and-possession-and-inherence",
  "n-text-passwords-and-id-based-and-biometrics",
  "n-text-passwords-and-otp-tokens-and-biometrics",
  "n-text-passwords-and-mobile-based-and-biometrics",
  "n-dynamic-mfa",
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
  "n-by-inherence",
  "n-physiological-biometrics",
  "n-face-biometrics",
  "n-fingerprints",
  "n-iris-biometrics",
  "n-palmprint-biometrics",
  "n-knuckleprint-biometrics",
  "n-voice-patterns",
  "n-behavioral-biometrics",
  "n-keystroke-biometrics",
  "n-hand-gestures",
  "n-touchstroke-biometrics",
  "n-gait-biometrics",
  "n-bio-signal-biometrics",
  "n-brainwaves",
  "n-heartbeats",
  "n-multi-modal-biometrics",
  "n-authz",
  "n-dac",
  "n-hybrid",
  "n-orgcon",
  "n-mac",
  "n-access-control",
  "n-by-content",
  "n-abac",
  "n-ngac",
  "n-pbac",
  "n-labac",
  "n-sbac",
  "n-scbac",
  "n-blendcac",
  "n-flownac",
  "n-vbac",
  "n-vpd",
  "n-rebac",
  "n-ebac",
  "n-cac",
  "n-kbac",
  "n-by-context",
  "n-embac",
  "n-hbac",
  "n-ribac",
  "n-adribac",
  "n-seqbac",
  "n-hybrid-access-control",
  "n-par-ac",
  "n-by-explicit-object-subject-assignment",
  "n-acm",
  "n-acl",
  "n-authorization-table",
  "n-capac",
  "n-cocapbac",
  "n-fedcac",
  "n-by-model-specific-rules",
  "n-blp",
  "n-biba",
  "n-lipner",
  "n-clark-wilson",
  "n-cw",
  "n-mls-database",
  "n-lbac",
  "n-by-roles",
  "n-rbac",
  "n-arbac97",
  "n-sarbac",
  "n-orbac",
  "n-adorbac",
  "n-tie-rbac",
  "n-trbac",
  "n-gtrbac",
  "n-lot-rbac",
  "n-x-gtrbac",
  "n-hrbac",
  "n-drbac",
  "n-rb-rbac",
  "n-geo-rbac",
  "n-lrbac",
  "n-caac",
  "n-raac",
  "n-relbac",
  "n-caacm",
  "n-fb-caac",
  "n-ca-rbac",
  "n-sa-rbac",
  "n-sa-ac",
  "n-po-saac",
  "n-trustac",
  "n-frbac",
  "n-grbac",
  "n-sc-rbac",
  "n-task-rbac",
  "n-dirbac",
  "n-carbac",
  "n-msac",
  "n-iacac",
  "n-sdn-rbac",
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

const authzBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Jordan, 1987",
      url: "https://doi.org/10.21236/ADA392813",
    },
    id: "n-dac",
    parentId: "n-authz",
  },
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    fullLabel: "Hybrid Authorization Strategy",
    id: "n-hybrid",
    parentId: "n-authz",
  },
  {
    anchorSource: {
      cite: "Abrams et al., 1991",
      url: "https://csrc.nist.gov/files/pubs/conference/1991/10/01/proceedings-14th-national-computer-security-confer/final/docs/1991-14th-ncsc-proceedings-vol-1.pdf",
    },
    id: "n-orgcon",
    parentId: "n-hybrid",
  },
  {
    anchorSource: {
      cite: "Hu et al., 2011",
      url: "https://doi.org/10.1142/S021819401100513X",
    },
    id: "n-mac",
    parentId: "n-authz",
  },
] as const

const accessControlExplicitAssignmentBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    id: "n-by-explicit-object-subject-assignment",
    parentId: "n-access-control",
  },
  {
    anchorSource: {
      cite: "Lampson et al., 1974",
      url: "https://doi.org/10.1145/775265.775268",
    },
    id: "n-acm",
    parentId: "n-by-explicit-object-subject-assignment",
  },
  {
    anchorSource: {
      cite: "Daley and Neumann, 1965",
      url: "https://doi.org/10.1145/1463891.1463915",
    },
    id: "n-acl",
    parentId: "n-acm",
  },
  {
    anchorSource: {
      cite: "Griffiths and Wade, 1976",
      url: "https://doi.org/10.1145/320473.320482",
    },
    id: "n-authorization-table",
    parentId: "n-acm",
  },
  {
    anchorSource: {
      cite: "Dennis and Van Horn, 1966",
      url: "https://doi.org/10.1145/365230.365252",
    },
    id: "n-capac",
    parentId: "n-acm",
  },
  {
    anchorSource: {
      cite: "Mahalle et al., 2013",
      url: "https://doi.org/10.13052/jcsm2245-1439.142",
    },
    id: "n-cocapbac",
    parentId: "n-capac",
  },
  {
    anchorSource: {
      cite: "Xu et al., 2018",
      url: "https://doi.org/10.48550/arXiv.1805.00825",
    },
    id: "n-fedcac",
    parentId: "n-capac",
  },
] as const

const accessControlModelSpecificRulesBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    id: "n-by-model-specific-rules",
    parentId: "n-access-control",
  },
  {
    anchorSource: {
      cite: "Bell and La Padula, 1976",
      url: "https://doi.org/10.21236/ADA023588",
    },
    id: "n-blp",
    parentId: "n-by-model-specific-rules",
  },
  {
    anchorSource: {
      cite: "Biba, 1977",
      url: "https://apps.dtic.mil/sti/tr/pdf/ADA039324.pdf",
    },
    id: "n-biba",
    parentId: "n-by-model-specific-rules",
  },
  {
    anchorSource: {
      cite: "Lipner, 1982",
      url: "https://doi.org/10.1109/SP.1982.10022",
    },
    id: "n-lipner",
    parentId: "n-by-model-specific-rules",
  },
  {
    anchorSource: {
      cite: "Clark and Wilson, 1987",
      url: "https://doi.org/10.1109/SP.1987.10001",
    },
    id: "n-clark-wilson",
    parentId: "n-by-model-specific-rules",
  },
  {
    anchorSource: {
      cite: "Brewer and Nash, 1989",
      url: "https://doi.org/10.1109/SECPRI.1989.36295",
    },
    id: "n-cw",
    parentId: "n-by-model-specific-rules",
  },
  {
    anchorSource: {
      cite: "Keefe et al., 1993",
      url: "https://doi.org/10.1109/69.250090",
    },
    id: "n-mls-database",
    parentId: "n-by-model-specific-rules",
  },
  {
    anchorSource: {
      cite: "Saravanan and Umamakeswari, 2021",
      url: "https://doi.org/10.1016/j.cose.2020.102074",
    },
    id: "n-lbac",
    parentId: "n-by-model-specific-rules",
  },
] as const

const accessControlContentBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    fullLabel: "Access Control by Content",
    id: "n-by-content",
    parentId: "n-access-control",
    shortLabel: "By Content",
    supportingSources: [],
  },
  {
    anchorSource: {
      cite: "Wang et al., 2004",
      url: "https://doi.org/10.1145/1029133.1029140",
    },
    fullLabel: "Attribute-Based Access Control (ABAC)",
    id: "n-abac",
    parentId: "n-by-content",
    shortLabel: "ABAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Huang et al., 2025",
        url: "https://doi.org/10.1145/3773365.3773617",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
      {
        cite: "Wang et al., 2025",
        url: "https://doi.org/10.1016/j.comnet.2025.111718",
      },
      {
        cite: "Díaz and Mendoza, 2025",
        url: "https://doi.org/10.1016/j.iot.2024.101430",
      },
      {
        cite: "Sifou et al., 2017",
        url: "https://doi.org/10.1145/3141128.3141133",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
      {
        cite: "Habiba et al., 2014",
        url: "https://doi.org/10.1186/s40294-014-0005-9",
      },
    ],
  },
  {
    anchorSource: {
      cite: "INCITS, 2016",
      url: "https://webstore.ansi.org/standards/incits/incits5262016?source=blog",
    },
    fullLabel: "Next Generation Access Control (NGAC)",
    id: "n-ngac",
    parentId: "n-abac",
    shortLabel: "NGAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Pal et al., 2019",
      url: "https://doi.org/10.1016/j.jnca.2019.04.013",
    },
    fullLabel: "Policy-Based Access Control (PBAC)",
    id: "n-pbac",
    parentId: "n-abac",
    shortLabel: "PBAC",
    supportingSources: [
      {
        cite: "Huang et al., 2025",
        url: "https://doi.org/10.1145/3773365.3773617",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Xue et al., 2016",
      url: "https://doi.org/10.1109/GLOCOM.2016.7841945",
    },
    fullLabel: "Location-Aware ABAC (LABAC)",
    id: "n-labac",
    parentId: "n-abac",
    shortLabel: "LABAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Lyu et al., 2020",
      url: "https://doi.org/10.1016/j.jnca.2019.102444",
    },
    fullLabel: "Secure Blockchain-Based Access Control",
    id: "n-sbac",
    parentId: "n-abac",
    shortLabel: "SBAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Song et al., 2021",
      url: "https://doi.org/10.1109/IAEAC50856.2021.9390662",
    },
    fullLabel: "Smart Contract-Based Access Control (SCBAC)",
    id: "n-scbac",
    parentId: "n-abac",
    shortLabel: "SCBAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Xu et al., 2018",
      url: "https://doi.org/10.1109/Cybermatics_2018.2018.00191",
    },
    fullLabel:
      "Blockchain-Enabled Decentralized Capability-Based Access Control (BlendCAC)",
    id: "n-blendcac",
    parentId: "n-abac",
    shortLabel: "BlendCAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Matias et al., 2014",
      url: "https://doi.org/10.1109/EWSDN.2014.39",
    },
    fullLabel: "Flow-Based Network Access Control (FlowNAC)",
    id: "n-flownac",
    parentId: "n-abac",
    shortLabel: "FlowNAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Qian, 1996",
      url: "https://doi.org/10.1109/SECPRI.1996.502672",
    },
    fullLabel: "View-Based Access Control (VBAC)",
    id: "n-vbac",
    parentId: "n-by-content",
    shortLabel: "VBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Sahafizadeh and Parsa, 2010",
        url: "https://doi.org/10.1109/ICFCC.2010.5497850",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Browder and Davidson, 2002",
      url: "https://www.cs.purdue.edu/homes/ninghui/readings/AccessControl/VPD9ir2twp.pdf",
    },
    fullLabel: "Virtual Private Database (VPD)",
    id: "n-vpd",
    parentId: "n-vbac",
    shortLabel: "VPD",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Fong and Siahaan, 2011",
      url: "https://doi.org/10.1145/1998441.1998450",
    },
    fullLabel: "Relationship-Based Access Control (ReBAC)",
    id: "n-rebac",
    parentId: "n-by-content",
    shortLabel: "ReBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Bogaerts et al., 2015",
      url: "https://doi.org/10.1145/2818000.2818009",
    },
    fullLabel: "Entity-Based Access Control (EBAC)",
    id: "n-ebac",
    parentId: "n-by-content",
    shortLabel: "EBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Goyal et al., 2006",
      url: "https://doi.org/10.1145/1180405.1180418",
    },
    fullLabel: "Cryptographic Access Control (CAC)",
    id: "n-cac",
    parentId: "n-by-content",
    shortLabel: "CAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Chen, 2008",
      url: "https://doi.org/10.1016/j.compind.2007.12.004",
    },
    fullLabel: "Knowledge-Based Access Control (KBAC)",
    id: "n-kbac",
    parentId: "n-by-content",
    shortLabel: "KBAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
] as const

const accessControlContextAndHybridBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    fullLabel: "Access Control by Context",
    id: "n-by-context",
    parentId: "n-access-control",
    shortLabel: "By Context",
    supportingSources: [],
  },
  {
    anchorSource: {
      cite: "Almehmadi and El-Khatib, 2013",
      url: "https://doi.org/10.1145/2523514.2523612",
    },
    fullLabel: "Emotion-Based Access Control (EmBAC)",
    id: "n-embac",
    parentId: "n-by-context",
    shortLabel: "EmBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Edjlali et al., 1998",
      url: "https://doi.org/10.1145/288090.288102",
    },
    fullLabel: "History-Based Access Control (HBAC)",
    id: "n-hbac",
    parentId: "n-by-context",
    shortLabel: "HBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Cheng et al., 2007",
      url: "https://doi.org/10.1109/SP.2007.21",
    },
    fullLabel: "Risk-Based Access Control (RiBAC)",
    id: "n-ribac",
    parentId: "n-by-context",
    shortLabel: "RiBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Atlam et al., 2017",
      url: "https://doi.org/10.1109/iThings-GreenCom-CPSCom-SmartData.2017.103",
    },
    fullLabel: "Adaptive RiBAC",
    id: "n-adribac",
    parentId: "n-ribac",
    shortLabel: "AdRiBAC",
    supportingSources: [
      {
        cite: "Díaz and Mendoza, 2025",
        url: "https://doi.org/10.1016/j.iot.2024.101430",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Regateiro et al., 2018",
      url: "https://doi.org/10.18293/SEKE2018-099",
    },
    fullLabel: "Sequence-Based Access Control (SeqBAC)",
    id: "n-seqbac",
    parentId: "n-by-context",
    shortLabel: "SeqBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Golightly et al., 2023",
      url: "https://doi.org/10.1016/j.csa.2023.100015",
    },
    fullLabel: "Hybrid Access Control",
    id: "n-hybrid-access-control",
    parentId: "n-access-control",
    shortLabel: "Hybrid",
    supportingSources: [],
  },
  {
    anchorSource: {
      cite: "Mahajan et al., 2018",
      url: "https://doi.org/10.14419/ijet.v7i3.13228",
    },
    fullLabel: "Policy-/Attribute-/Role-Based Access Control (PAR-AC)",
    id: "n-par-ac",
    parentId: "n-hybrid-access-control",
    shortLabel: "PAR-AC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
] as const

const accessControlRolesBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Mohamed et al., 2022",
      url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
    },
    fullLabel: "Access Control by Roles",
    id: "n-by-roles",
    parentId: "n-access-control",
    shortLabel: "By Roles",
    supportingSources: [],
  },
  {
    anchorSource: {
      cite: "Ferraiolo and Kuhn, 1992",
      url: "https://doi.org/10.48550/arXiv.0903.2171",
    },
    fullLabel: "Role-Based Access Control (RBAC)",
    id: "n-rbac",
    parentId: "n-by-roles",
    shortLabel: "RBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Huang et al., 2025",
        url: "https://doi.org/10.1145/3773365.3773617",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
      {
        cite: "Wang et al., 2025",
        url: "https://doi.org/10.1016/j.comnet.2025.111718",
      },
      {
        cite: "Sahafizadeh and Parsa, 2010",
        url: "https://doi.org/10.1109/ICFCC.2010.5497850",
      },
      {
        cite: "Díaz and Mendoza, 2025",
        url: "https://doi.org/10.1016/j.iot.2024.101430",
      },
      {
        cite: "Sifou et al., 2017",
        url: "https://doi.org/10.1145/3141128.3141133",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
      {
        cite: "Habiba et al., 2014",
        url: "https://doi.org/10.1186/s40294-014-0005-9",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Sandhu et al., 1999",
      url: "https://doi.org/10.1145/300830.300839",
    },
    fullLabel: "Administration of RBAC (ARBAC97)",
    id: "n-arbac97",
    parentId: "n-rbac",
    shortLabel: "ARBAC97",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Crampton and Loizou, 2003",
      url: "https://doi.org/10.1145/762476.762478",
    },
    fullLabel: "Scoped Administration of RBAC (SARBAC)",
    id: "n-sarbac",
    parentId: "n-rbac",
    shortLabel: "SARBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Kalam et al., 2003",
      url: "https://doi.org/10.1109/POLICY.2003.1206966",
    },
    fullLabel: "Organization-Based Access Control (OrBAC)",
    id: "n-orbac",
    parentId: "n-rbac",
    shortLabel: "OrBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Sifou et al., 2017",
        url: "https://doi.org/10.1145/3141128.3141133",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Cuppens and Miège, 2003",
      url: "https://doi.org/10.1007/978-3-540-39962-9_76",
    },
    fullLabel: "Administration Model for OrBAC (AdOrBAC)",
    id: "n-adorbac",
    parentId: "n-orbac",
    shortLabel: "AdOrBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Tapiador et al., 2012",
      url: "https://doi.org/10.48550/ARXIV.1205.5720",
    },
    fullLabel: "Tie-RBAC",
    id: "n-tie-rbac",
    parentId: "n-rbac",
    shortLabel: "Tie-RBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Bertino et al., 2001",
      url: "https://doi.org/10.1145/501978.50197",
    },
    fullLabel: "Temporal RBAC (TRBAC)",
    id: "n-trbac",
    parentId: "n-rbac",
    shortLabel: "TRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Joshi et al., 2005",
      url: "https://doi.org/10.1109/TKDE.2005.1",
    },
    fullLabel: "Generalized Temporal RBAC (GTRBAC)",
    id: "n-gtrbac",
    parentId: "n-trbac",
    shortLabel: "GTRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Chandran et al., 2005",
      url: "https://doi.org/10.1007/11581062_27",
    },
    fullLabel: "Location and Time-Based RBAC (LoT-RBAC)",
    id: "n-lot-rbac",
    parentId: "n-gtrbac",
    shortLabel: "LoT-RBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Bhatti et al., 2005",
      url: "https://doi.org/10.1145/1065545.1065547",
    },
    fullLabel: "XML-Based GTRBAC (X-GTRBAC)",
    id: "n-x-gtrbac",
    parentId: "n-gtrbac",
    shortLabel: "X-GTRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Hosseini and Azgomi, 2010",
      url: "https://www.mirlabs.org/jias/vol5-issue1.html",
    },
    fullLabel: "Historical RBAC (HRBAC)",
    id: "n-hrbac",
    parentId: "n-rbac",
    shortLabel: "HRBAC",
    supportingSources: [
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Zheng et al., 2011",
      url: "https://doi.org/10.4304/jsw.6.6.1096-1102",
    },
    fullLabel: "Dynamic RBAC (DRBAC)",
    id: "n-drbac",
    parentId: "n-rbac",
    shortLabel: "DRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Al-Kahtani and Sandhu, 2002",
      url: "https://doi.org/10.1109/CSAC.2002.1176307",
    },
    fullLabel: "Rule-based RBAC (RB-RBAC)",
    id: "n-rb-rbac",
    parentId: "n-rbac",
    shortLabel: "RB-RBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Bertino et al., 2005",
      url: "https://doi.org/10.1145/1063979.1063985",
    },
    fullLabel: "Geometric RBAC (GEO-RBAC)",
    id: "n-geo-rbac",
    parentId: "n-rbac",
    shortLabel: "GEO-RBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Zhang et al., 2006",
      url: "https://doi.org/10.1007/11927587_15",
    },
    fullLabel: "Location-Aware RBAC (LRBAC)",
    id: "n-lrbac",
    parentId: "n-rbac",
    shortLabel: "LRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Kayes et al., 2012",
      url: "https://doi.org/10.1007/978-3-642-31448-3_34",
    },
    fullLabel: "Context-Aware Access Control (CAAC)",
    id: "n-caac",
    parentId: "n-rbac",
    shortLabel: "CAAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Kayes et al., 2014",
      url: "https://doi.org/10.1007/978-3-662-45563-0_15",
    },
    fullLabel: "Relationship-Aware Access Control (RAAC)",
    id: "n-raac",
    parentId: "n-caac",
    shortLabel: "RAAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Zhang et al., 2010",
      url: "https://doi.org/10.1007/s11277-009-9782-4",
    },
    fullLabel: "Relation-Based Access Control (RelBAC)",
    id: "n-relbac",
    parentId: "n-caac",
    shortLabel: "RelBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Zhou et al., 2013",
      url: "https://doi.org/10.14257/ijgdc.2013.6.6.01",
    },
    fullLabel: "Context-Aware Access Control Model for Cloud Computing (CAACM)",
    id: "n-caacm",
    parentId: "n-caac",
    shortLabel: "CAACM",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Kayes et al., 2020",
      url: "https://doi.org/10.1016/j.future.2020.02.001",
    },
    fullLabel: "Fog-Based CAAC (FB-CAAC)",
    id: "n-fb-caac",
    parentId: "n-caac",
    shortLabel: "FB-CAAC",
    supportingSources: [],
  },
  {
    anchorSource: {
      cite: "Saravanan and Umamakeswari, 2021",
      url: "https://doi.org/10.1016/j.cose.2020.102074",
    },
    fullLabel: "Context-Aware RBAC (CA-RBAC)",
    id: "n-ca-rbac",
    parentId: "n-caac",
    shortLabel: "CA-RBAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Kim and Lim, 2007",
      url: "https://doi.org/10.1109/ICCIT.2007.301",
    },
    fullLabel: "Situation-Aware RBAC (SA-RBAC)",
    id: "n-sa-rbac",
    parentId: "n-rbac",
    shortLabel: "SA-RBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Yau and Liu, 2007",
      url: "https://doi.org/10.1109/ICWS.2007.22",
    },
    fullLabel: "Situation-Aware Access Control (SA-AC)",
    id: "n-sa-ac",
    parentId: "n-rbac",
    shortLabel: "SA-AC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Kayes et al., 2014",
      url: "https://doi.org/10.1007/978-3-319-07881-6_5",
    },
    fullLabel: "Purpose-Oriented Situation-Aware Access Control (PO-SAAC)",
    id: "n-po-saac",
    parentId: "n-rbac",
    shortLabel: "PO-SAAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Almenárez et al., 2005",
      url: "https://doi.org/10.1007/11414360_22",
    },
    fullLabel: "Trust-Based Access Control (TrustAC)",
    id: "n-trustac",
    parentId: "n-rbac",
    shortLabel: "TrustAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Díaz and Mendoza, 2025",
        url: "https://doi.org/10.1016/j.iot.2024.101430",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Martínez-García et al., 2011",
      url: "https://doi.org/10.1016/j.ipl.2011.02.010",
    },
    fullLabel: "Fuzzy Role-Based Access Control (FRBAC)",
    id: "n-frbac",
    parentId: "n-rbac",
    shortLabel: "FRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Covington et al., 2000",
      url: "https://csrc.nist.gov/files/pubs/conference/2000/10/19/proceedings-of-the-23rd-nissc-2000/final/docs/papers/040.pdf",
    },
    fullLabel: "Generalized Role-Based Access Control (GRBAC)",
    id: "n-grbac",
    parentId: "n-rbac",
    shortLabel: "GRBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Zhang et al., 2007",
      url: "https://doi.org/10.1007/s11432-007-0033-6",
    },
    fullLabel: "Spatial Context Role-Based Access Control",
    id: "n-sc-rbac",
    parentId: "n-rbac",
    shortLabel: "SC-RBAC",
    supportingSources: [
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Sainan, 2010",
      url: "https://doi.org/10.1109/ICETC.2010.5529541",
    },
    fullLabel: "Task-RBAC",
    id: "n-task-rbac",
    parentId: "n-rbac",
    shortLabel: "Task-RBAC",
    supportingSources: [
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Freudenthal et al., 2002",
      url: "https://doi.org/10.1109/ICDCS.2002.1022279",
    },
    fullLabel: "Distributed RBAC (dRBAC)",
    id: "n-dirbac",
    parentId: "n-rbac",
    shortLabel: "dRBAC",
    supportingSources: [
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Tang et al., 2012",
      url: "https://doi.org/10.1007/978-3-642-30767-6_24",
    },
    fullLabel: "RBAC for Cloud Computing (CARBAC)",
    id: "n-carbac",
    parentId: "n-rbac",
    shortLabel: "CARBAC",
    supportingSources: [
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Zhang et al., 2017",
      url: "https://doi.org/10.23919/TST.2017.8030537",
    },
    fullLabel: "Multi-granularity Spatial Access Control (MSAC)",
    id: "n-msac",
    parentId: "n-rbac",
    shortLabel: "MSAC",
    supportingSources: [
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Mahalle et al., 2013",
      url: "https://doi.org/10.13052/jcsm2245-1439.142",
    },
    fullLabel:
      "Identity Authentication and Capability Based Access Control (IACAC)",
    id: "n-iacac",
    parentId: "n-rbac",
    shortLabel: "IACAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
  },
  {
    anchorSource: {
      cite: "Al-Alaj et al., 2019",
      url: "https://doi.org/10.1109/CCCS.2019.8888031",
    },
    fullLabel: "RBAC for SDN Applications (SDN-RBAC)",
    id: "n-sdn-rbac",
    parentId: "n-rbac",
    shortLabel: "SDN-RBAC",
    supportingSources: [
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ],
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

const authnInherenceBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-inherence",
    parentId: "n-1fa",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-physiological-biometrics",
    parentId: "n-by-inherence",
  },
  {
    anchorSource: {
      cite: "Chellappa et al., 1995",
      url: "https://doi.org/10.1109/5.381842",
    },
    id: "n-face-biometrics",
    parentId: "n-physiological-biometrics",
  },
  {
    anchorSource: {
      cite: "Jain et al., 1997",
      url: "https://doi.org/10.1109/5.628674",
    },
    id: "n-fingerprints",
    parentId: "n-physiological-biometrics",
  },
  {
    anchorSource: {
      cite: "Daugman, 1993",
      url: "https://doi.org/10.1109/34.244676",
    },
    id: "n-iris-biometrics",
    parentId: "n-physiological-biometrics",
  },
  {
    anchorSource: {
      cite: "Shu, 1998",
      url: "https://doi.org/10.1117/1.601756",
    },
    id: "n-palmprint-biometrics",
    parentId: "n-physiological-biometrics",
  },
  {
    anchorSource: {
      cite: "Zhang et al., 2009",
      url: "https://doi.org/10.1109/ICIP.2009.5413734",
    },
    id: "n-knuckleprint-biometrics",
    parentId: "n-physiological-biometrics",
  },
  {
    anchorSource: {
      cite: "Das and Mohn, 1971",
      url: "https://doi.org/10.1109/TAU.1971.1162158",
    },
    id: "n-voice-patterns",
    parentId: "n-physiological-biometrics",
  },
  {
    anchorSource: {
      cite: "Huang et al., 2025",
      url: "https://doi.org/10.1145/3773365.3773617",
    },
    id: "n-behavioral-biometrics",
    parentId: "n-by-inherence",
  },
  {
    anchorSource: {
      cite: "Umphress and Williams, 1985",
      url: "https://doi.org/10.1016/S0020-7373(85)80036-5",
    },
    id: "n-keystroke-biometrics",
    parentId: "n-behavioral-biometrics",
  },
  {
    anchorSource: {
      cite: "Okumura et al., 2006",
      url: "https://doi.org/10.1109/ISPACS.2006.364871",
    },
    id: "n-hand-gestures",
    parentId: "n-behavioral-biometrics",
  },
  {
    anchorSource: {
      cite: "Kambourakis et al., 2016",
      url: "https://doi.org/10.1002/sec.1061",
    },
    id: "n-touchstroke-biometrics",
    parentId: "n-behavioral-biometrics",
  },
  {
    anchorSource: {
      cite: "Cunado et al., 1997",
      url: "https://doi.org/10.1007/BFb0015984",
    },
    id: "n-gait-biometrics",
    parentId: "n-behavioral-biometrics",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-bio-signal-biometrics",
    parentId: "n-by-inherence",
  },
  {
    anchorSource: {
      cite: "Poulos et al., 1998",
      url: "https://ieeexplore.ieee.org/document/7089590",
    },
    id: "n-brainwaves",
    parentId: "n-bio-signal-biometrics",
  },
  {
    anchorSource: {
      cite: "Biel et al., 2001",
      url: "https://doi.org/10.1109/19.930458",
    },
    id: "n-heartbeats",
    parentId: "n-bio-signal-biometrics",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-multi-modal-biometrics",
    parentId: "n-by-inherence",
  },
] as const

const authnMfaBranchNodeExpectations = [
  {
    anchorSource: {
      cite: "Huang et al., 2025",
      url: "https://doi.org/10.1145/3773365.3773617",
    },
    id: "n-mfa",
    parentId: "n-authn",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-2fa",
    parentId: "n-mfa",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-knowledge-and-possession",
    parentId: "n-2fa",
  },
  {
    anchorSource: {
      cite: "Chang and Wu, 1991",
      url: "https://doi.org/10.1049/ip-e.1991.0022",
    },
    id: "n-text-passwords-and-id-based",
    parentId: "n-by-knowledge-and-possession",
  },
  {
    anchorSource: {
      cite: "Al-Qayedi et al., 2004",
      url: "https://doi.org/10.1109/WCNC.2004.1311267",
    },
    id: "n-text-passwords-and-mobile-based",
    parentId: "n-by-knowledge-and-possession",
  },
  {
    anchorSource: {
      cite: "O'Gorman, 2003",
      url: "https://doi.org/10.1109/JPROC.2003.819611",
    },
    id: "n-text-passwords-and-otp-tokens",
    parentId: "n-by-knowledge-and-possession",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-knowledge-and-inherence",
    parentId: "n-2fa",
  },
  {
    anchorSource: {
      cite: "Go et al., 2014",
      url: "https://doi.org/10.1007/s10845-012-0669-y",
    },
    id: "n-text-passwords-and-biometrics",
    parentId: "n-by-knowledge-and-inherence",
  },
  {
    anchorSource: {
      cite: "Martinez-Diaz et al., 2016",
      url: "https://doi.org/10.1109/THMS.2015.2504101",
    },
    id: "n-graphical-passwords-and-biometrics",
    parentId: "n-by-knowledge-and-inherence",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-possession-and-inherence",
    parentId: "n-2fa",
  },
  {
    anchorSource: {
      cite: "Sanchez-Reillo and Gonzalez-Marcos, 2000",
      url: "https://doi.org/10.1109/62.825671",
    },
    id: "n-id-based-and-biometrics",
    parentId: "n-by-possession-and-inherence",
  },
  {
    anchorSource: {
      cite: "Kulkarni and Namboodiri, 2014",
      url: "https://doi.org/10.1145/2683483.2683515",
    },
    id: "n-otp-tokens-and-biometrics",
    parentId: "n-by-possession-and-inherence",
  },
  {
    anchorSource: {
      cite: "Tsai et al., 2012",
      url: "https://doi.org/10.1109/MUSIC.2012.31",
    },
    id: "n-mobile-based-and-biometrics",
    parentId: "n-by-possession-and-inherence",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-3fa",
    parentId: "n-mfa",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-by-knowledge-and-possession-and-inherence",
    parentId: "n-3fa",
  },
  {
    anchorSource: {
      cite: "Kim et al., 2003",
      url: "https://doi.org/10.1145/958965.958969",
    },
    id: "n-text-passwords-and-id-based-and-biometrics",
    parentId: "n-by-knowledge-and-possession-and-inherence",
  },
  {
    anchorSource: {
      cite: "Hirlekar, 2014",
      url: "https://doi.org/10.24297/ijct.v14i2.2078",
    },
    id: "n-text-passwords-and-otp-tokens-and-biometrics",
    parentId: "n-by-knowledge-and-possession-and-inherence",
  },
  {
    anchorSource: {
      cite: "Dhillon and Kalra, 2017",
      url: "https://doi.org/10.1002/dac.3323",
    },
    id: "n-text-passwords-and-mobile-based-and-biometrics",
    parentId: "n-by-knowledge-and-possession-and-inherence",
  },
  {
    anchorSource: {
      cite: "Velásquez et al., 2018",
      url: "https://doi.org/10.1016/j.infsof.2017.09.012",
    },
    id: "n-dynamic-mfa",
    parentId: "n-mfa",
  },
] as const

function expectAbsoluteUrl(url: string) {
  expect(() => new URL(url)).not.toThrow()
}

describe("canonical taxonomy bundle", () => {
  it("bundles the versioned canonical IAM taxonomy data", () => {
    const { taxonomy } = canonicalTaxonomyBundle
    const nodeIds = taxonomy.nodes.map((node) => node.id)
    const exactShortLabelGroups = new Map<
      string,
      (typeof taxonomy.nodes)[number][]
    >()
    const normalizedShortLabelGroups = new Map<
      string,
      (typeof taxonomy.nodes)[number][]
    >()

    for (const node of taxonomy.nodes) {
      const exactShortLabel = node.shortLabel.trim()
      const normalizedShortLabel = node.shortLabel.toLocaleLowerCase()
      const exactMatchingNodes =
        exactShortLabelGroups.get(exactShortLabel) ?? []
      const matchingNodes =
        normalizedShortLabelGroups.get(normalizedShortLabel) ?? []

      exactMatchingNodes.push(node)
      exactShortLabelGroups.set(exactShortLabel, exactMatchingNodes)
      matchingNodes.push(node)
      normalizedShortLabelGroups.set(normalizedShortLabel, matchingNodes)
    }

    const exactShortLabelCollisions = [...exactShortLabelGroups.entries()]
      .filter(([, nodes]) => nodes.length > 1)
      .map(([shortLabel, nodes]) => ({
        nodeIds: nodes.map((node) => node.id).sort(),
        shortLabel,
      }))
      .sort((firstCollision, secondCollision) =>
        firstCollision.shortLabel.localeCompare(secondCollision.shortLabel)
      )
    const caseInsensitiveShortLabelCollisions = [
      ...normalizedShortLabelGroups.entries(),
    ]
      .filter(([, nodes]) => nodes.length > 1)
      .map(([normalizedShortLabel, nodes]) => ({
        nodeIds: nodes.map((node) => node.id).sort(),
        normalizedShortLabel,
        shortLabels: nodes
          .map((node) => node.shortLabel)
          .sort((firstLabel, secondLabel) =>
            firstLabel.localeCompare(secondLabel)
          ),
      }))
      .sort((firstCollision, secondCollision) =>
        firstCollision.normalizedShortLabel.localeCompare(
          secondCollision.normalizedShortLabel
        )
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
    const byExplicitAssignmentNode = taxonomy.nodes.find(
      (node) => node.id === "n-by-explicit-object-subject-assignment"
    )
    const acmNode = taxonomy.nodes.find((node) => node.id === "n-acm")
    const aclNode = taxonomy.nodes.find((node) => node.id === "n-acl")
    const authorizationTableNode = taxonomy.nodes.find(
      (node) => node.id === "n-authorization-table"
    )
    const capacNode = taxonomy.nodes.find((node) => node.id === "n-capac")
    const cocapbacNode = taxonomy.nodes.find((node) => node.id === "n-cocapbac")
    const fedcacNode = taxonomy.nodes.find((node) => node.id === "n-fedcac")
    const byModelSpecificRulesNode = taxonomy.nodes.find(
      (node) => node.id === "n-by-model-specific-rules"
    )
    const blpNode = taxonomy.nodes.find((node) => node.id === "n-blp")
    const bibaNode = taxonomy.nodes.find((node) => node.id === "n-biba")
    const lipnerNode = taxonomy.nodes.find((node) => node.id === "n-lipner")
    const clarkWilsonNode = taxonomy.nodes.find(
      (node) => node.id === "n-clark-wilson"
    )
    const cwNode = taxonomy.nodes.find((node) => node.id === "n-cw")
    const mlsDatabaseNode = taxonomy.nodes.find(
      (node) => node.id === "n-mls-database"
    )
    const lbacNode = taxonomy.nodes.find((node) => node.id === "n-lbac")
    const dacNode = taxonomy.nodes.find((node) => node.id === "n-dac")
    const hybridNode = taxonomy.nodes.find((node) => node.id === "n-hybrid")
    const orgconNode = taxonomy.nodes.find((node) => node.id === "n-orgcon")
    const macNode = taxonomy.nodes.find((node) => node.id === "n-mac")
    const identityDeprovisioningNode = taxonomy.nodes.find(
      (node) => node.id === "n-identity-deprovisioning"
    )
    const identityRevocationNode = taxonomy.nodes.find(
      (node) => node.id === "n-identity-revocation"
    )
    const contentNodeById = new Map(
      taxonomy.nodes.map((node) => [node.id, node])
    )
    const roleNodeById = new Map(taxonomy.nodes.map((node) => [node.id, node]))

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
    expect(taxonomy.nodes).toHaveLength(150)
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
    for (const expectedNode of authzBranchNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    for (const expectedNode of accessControlContentBranchNodeExpectations) {
      const contentNode = contentNodeById.get(expectedNode.id)

      expect(contentNode).toMatchObject(expectedNode)
      expect(contentNode?.supportingSources).toEqual(
        expectedNode.supportingSources
      )
    }
    for (const expectedNode of accessControlContextAndHybridBranchNodeExpectations) {
      const contextOrHybridNode = contentNodeById.get(expectedNode.id)

      expect(contextOrHybridNode).toMatchObject(expectedNode)
      expect(contextOrHybridNode?.supportingSources).toEqual(
        expectedNode.supportingSources
      )
    }
    for (const expectedNode of accessControlExplicitAssignmentBranchNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    for (const expectedNode of accessControlModelSpecificRulesBranchNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    for (const expectedNode of accessControlRolesBranchNodeExpectations) {
      const roleNode = roleNodeById.get(expectedNode.id)

      expect(roleNode).toMatchObject(expectedNode)
      expect(roleNode?.supportingSources).toEqual(
        expectedNode.supportingSources
      )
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
    for (const expectedNode of authnInherenceBranchNodeExpectations) {
      expect(
        taxonomy.nodes.find((node) => node.id === expectedNode.id)
      ).toMatchObject(expectedNode)
    }
    for (const expectedNode of authnMfaBranchNodeExpectations) {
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
    expect(dacNode?.supportingSources).toEqual([
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
      {
        cite: "Díaz and Mendoza, 2025",
        url: "https://doi.org/10.1016/j.iot.2024.101430",
      },
      {
        cite: "Sifou et al., 2017",
        url: "https://doi.org/10.1145/3141128.3141133",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(hybridNode?.supportingSources).toEqual([])
    expect(orgconNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ])
    expect(macNode?.supportingSources).toEqual([
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
      {
        cite: "Sahafizadeh and Parsa, 2010",
        url: "https://doi.org/10.1109/ICFCC.2010.5497850",
      },
      {
        cite: "Díaz and Mendoza, 2025",
        url: "https://doi.org/10.1016/j.iot.2024.101430",
      },
      {
        cite: "Sifou et al., 2017",
        url: "https://doi.org/10.1145/3141128.3141133",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(dacNode?.description).toMatch(
      /capabilities|profiles|access control lists|protection bits|owner-controlled permissions/
    )
    expect(hybridNode?.description).toMatch(/discretionary|mandatory|hybrid/)
    expect(hybridNode?.description).toContain("authorization")
    expect(orgconNode?.description).toContain(
      "generalized framework for access control"
    )
    expect(orgconNode?.description).toContain("ORGCON")
    expect(macNode?.description).toContain("users or processes")
    expect(macNode?.description).toContain("resources")
    expect(macNode?.description).toMatch(/policies|models/)
    expect(macNode?.description).toContain("security properties")
    expect(identityDeprovisioningNode?.supportingSources).toEqual([
      {
        cite: "Habiba et al., 2014",
        url: "https://doi.org/10.1186/s40294-014-0005-9",
      },
      {
        cite: "Wang et al., 2025",
        url: "https://doi.org/10.1016/j.comnet.2025.111718",
      },
    ])
    expect(identityRevocationNode?.fullLabel).toBe("Identity Revocation")
    expect(byExplicitAssignmentNode?.supportingSources).toEqual([])
    expect(acmNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(aclNode?.supportingSources).toEqual([
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Wang et al., 2025",
        url: "https://doi.org/10.1016/j.comnet.2025.111718",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(authorizationTableNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ])
    expect(capacNode?.supportingSources).toEqual([
      {
        cite: "Kayes et al., 2020",
        url: "https://doi.org/10.3390/s20092464",
      },
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Wang et al., 2025",
        url: "https://doi.org/10.1016/j.comnet.2025.111718",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(cocapbacNode?.supportingSources).toEqual([
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(fedcacNode?.supportingSources).toEqual([
      {
        cite: "Wang et al., 2025",
        url: "https://doi.org/10.1016/j.comnet.2025.111718",
      },
    ])
    expect(byExplicitAssignmentNode?.description).toContain(
      "subject-object privileges"
    )
    expect(byExplicitAssignmentNode?.description).toContain("access matrices")
    expect(acmNode?.description).toMatch(/subjects|domains/)
    expect(acmNode?.description).toContain("protected objects")
    expect(acmNode?.description).toContain("access rights")
    expect(aclNode?.description).toContain("file-system access-control")
    expect(aclNode?.description).toMatch(/permissions|protected entries/)
    expect(authorizationTableNode?.description).toContain(
      "relational database authorization"
    )
    expect(authorizationTableNode?.description).toMatch(/grants|revocation/)
    expect(capacNode?.description).toMatch(/capabilities|C-lists/)
    expect(capacNode?.description).toContain("computing objects")
    expect(capacNode?.description).toContain("actions")
    expect(cocapbacNode?.description).toContain("Evidence review pending")
    expect(cocapbacNode?.description).toContain(
      "Community Capability-Based Access Control"
    )
    expect(fedcacNode?.description).toContain(
      "Federated capability-based access control"
    )
    expect(fedcacNode?.description).toContain("capability tokens")
    expect(fedcacNode?.description).toContain("local service-provider")
    expect(byModelSpecificRulesNode?.supportingSources).toEqual([])
    expect(blpNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Shan et al., 2018",
        url: "https://doi.org/10.1109/TAFGEN.2018.8580489",
      },
      {
        cite: "Parkinson and Khan, 2023",
        url: "https://doi.org/10.1145/3533703",
      },
      {
        cite: "Sahafizadeh and Parsa, 2010",
        url: "https://doi.org/10.1109/ICFCC.2010.5497850",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(bibaNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(lipnerNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ])
    expect(clarkWilsonNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ])
    expect(cwNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
    ])
    expect(mlsDatabaseNode?.supportingSources).toEqual([
      {
        cite: "Mohamed et al., 2022",
        url: "https://doi.org/10.1108/IJWIS-04-2022-0077",
      },
      {
        cite: "Sahafizadeh and Parsa, 2010",
        url: "https://doi.org/10.1109/ICFCC.2010.5497850",
      },
    ])
    expect(lbacNode?.supportingSources).toEqual([
      {
        cite: "Golightly et al., 2023",
        url: "https://doi.org/10.1016/j.csa.2023.100015",
      },
    ])
    expect(byModelSpecificRulesNode?.description).toMatch(/predefined rules/)
    expect(byModelSpecificRulesNode?.description).toMatch(/grants|denies/)
    expect(blpNode?.description).toContain("security levels")
    expect(blpNode?.description).toMatch(/simple security|\*-property/)
    expect(bibaNode?.description).toContain("integrity")
    expect(bibaNode?.description).toContain("mandatory integrity policies")
    expect(lipnerNode?.description).toContain("commercial applications")
    expect(lipnerNode?.description).toMatch(/lattice|integrity/)
    expect(clarkWilsonNode?.description).toContain("well-formed transactions")
    expect(clarkWilsonNode?.description).toContain("constrained data items")
    expect(clarkWilsonNode?.description).toContain("separation of duty")
    expect(cwNode?.description).toContain("Chinese Wall security policy")
    expect(mlsDatabaseNode?.description).toContain(
      "multilevel-secure database management systems"
    )
    expect(lbacNode?.description).toMatch(
      /lattice-based access-control|lattice-based security/
    )
    expect(contentNodeById.get("n-abac")?.description).toContain(
      "logic-based framework"
    )
    expect(contentNodeById.get("n-ngac")?.description).toContain(
      "generic operations and data structures"
    )
    expect(contentNodeById.get("n-pbac")?.description).toContain(
      "constrained healthcare resources"
    )
    expect(contentNodeById.get("n-blendcac")?.description).toContain(
      "blockchain-enabled decentralized capability-based access-control"
    )
    expect(contentNodeById.get("n-vpd")?.description).toContain(
      "server-enforced fine-grained access control"
    )
    expect(contentNodeById.get("n-vpd")?.description).toContain(
      "secure application context"
    )
    expect(contentNodeById.get("n-vpd")?.description).toContain("row level")
    expect(contentNodeById.get("n-rebac")?.description).toContain(
      "relationship-based access-control policies"
    )
    expect(contentNodeById.get("n-ebac")?.description).toContain(
      "entity-based access control"
    )
    expect(contentNodeById.get("n-cac")?.description).toContain(
      "fine-grained access control over encrypted data"
    )
    expect(contentNodeById.get("n-kbac")?.description).toContain(
      "ontology-based access-control"
    )
    expect(contentNodeById.get("n-embac")?.description).toContain(
      "detected user emotion"
    )
    expect(contentNodeById.get("n-embac")?.description).toContain(
      "brain signals"
    )
    expect(contentNodeById.get("n-ribac")?.description).toContain(
      "quantifying risk"
    )
    expect(contentNodeById.get("n-ribac")?.description).toContain(
      "balancing access benefits"
    )
    expect(contentNodeById.get("n-adribac")?.description).toContain(
      "dynamically estimates the risk"
    )
    expect(contentNodeById.get("n-adribac")?.description).toContain(
      "user behavior"
    )
    expect(contentNodeById.get("n-seqbac")?.description).toContain(
      "ordered sequences of actions"
    )
    expect(
      contentNodeById.get("n-hybrid-access-control")?.description
    ).toContain("combine multiple access-control models or technologies")
    expect(
      contentNodeById.get("n-hybrid-access-control")?.description
    ).toContain("PBAC, ABAC, and RBAC combinations")
    expect(contentNodeById.get("n-par-ac")?.description).toContain(
      "policy-based, attribute-based, and role-based"
    )
    expect(contentNodeById.get("n-par-ac")?.description).toContain(
      "fine-grained cloud access control"
    )
    expect(roleNodeById.get("n-rbac")?.description).toContain(
      "permissions through roles"
    )
    expect(roleNodeById.get("n-trbac")?.description).toContain(
      "temporal role-based access control"
    )
    expect(roleNodeById.get("n-gtrbac")?.description).toContain(
      "generalizes temporal role-based access control"
    )
    expect(roleNodeById.get("n-caac")?.description).toContain(
      "context-aware framework for access control"
    )
    expect(roleNodeById.get("n-raac")?.description).toContain(
      "relationship-aware access control"
    )
    expect(roleNodeById.get("n-fb-caac")?.description).toContain(
      "fog-based context-aware access control"
    )
    expect(roleNodeById.get("n-ca-rbac")?.description).toContain(
      "Evidence review pending"
    )
    expect(roleNodeById.get("n-ca-rbac")?.description).toContain(
      "Context-Aware RBAC"
    )
    expect(roleNodeById.get("n-orbac")?.description).toContain(
      "organization-based access control"
    )
    expect(roleNodeById.get("n-adorbac")?.description).toContain(
      "administration model for OrBAC"
    )
    expect(roleNodeById.get("n-dirbac")?.description).toContain(
      "distributed role-based access control"
    )
    expect(roleNodeById.get("n-drbac")?.description).toContain(
      "dynamic role-based access control"
    )
    expect(roleNodeById.get("n-sdn-rbac")?.description).toContain(
      "SDN controller applications"
    )
    expect(exactShortLabelCollisions).toEqual([
      {
        nodeIds: ["n-hybrid", "n-hybrid-access-control"],
        shortLabel: "Hybrid",
      },
    ])
    expect(caseInsensitiveShortLabelCollisions).toEqual([
      {
        nodeIds: ["n-dirbac", "n-drbac"],
        normalizedShortLabel: "drbac",
        shortLabels: ["dRBAC", "DRBAC"],
      },
      {
        nodeIds: ["n-hybrid", "n-hybrid-access-control"],
        normalizedShortLabel: "hybrid",
        shortLabels: ["Hybrid", "Hybrid"],
      },
    ])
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
    expect(cocapbacNode?.description).toContain("Evidence review pending")
    expect(roleNodeById.get("n-ca-rbac")?.description).toContain(
      "Evidence review pending"
    )
    expect(
      taxonomy.nodes
        .filter((node) => node.description.includes("Evidence review pending"))
        .map((node) => node.id)
        .sort()
    ).toEqual(["n-ca-rbac", "n-cocapbac", "n-self-service"])
    const behavioralBiometricsNode = taxonomy.nodes.find(
      (node) => node.id === "n-behavioral-biometrics"
    )

    expect(behavioralBiometricsNode?.description).not.toContain(
      "Evidence review pending"
    )
    expect(behavioralBiometricsNode?.description).toContain("behavior patterns")
    expect(behavioralBiometricsNode?.description).toContain(
      "touch-screen operation habits"
    )
    const dynamicMfaNode = taxonomy.nodes.find(
      (node) => node.id === "n-dynamic-mfa"
    )
    const otpTokensAndBiometricsNode = taxonomy.nodes.find(
      (node) => node.id === "n-otp-tokens-and-biometrics"
    )

    expect(dynamicMfaNode?.description).not.toContain("Evidence review pending")
    expect(dynamicMfaNode?.description).toContain(
      "adapt to different environments"
    )
    expect(otpTokensAndBiometricsNode?.description).toContain(
      "one-time biometric token"
    )
    expect(otpTokensAndBiometricsNode?.description).toContain(
      "biometrics-based one-time password"
    )
    for (const { id } of authnMfaBranchNodeExpectations) {
      const mfaNode = taxonomy.nodes.find((node) => node.id === id)

      expect(mfaNode?.description).not.toContain("Evidence review pending")
      expect(mfaNode?.description).not.toMatch(
        /Text-password-and|Text-passwords-ID-based|Text-passwords-OTP-token|Text-passwords-mobile-based|Knowledge-possession-and-inherence/
      )
    }
    expect(initialTaxonomyNodes).toEqual(taxonomy.nodes)
    expect(initialTaxonomyNodes).toHaveLength(taxonomy.nodes.length)
  })
})
