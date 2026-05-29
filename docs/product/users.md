# Users

> [!NOTE]
> This explanation owns IAM Atlas user roles, goals, usage contexts, and feature relevance.
> Update it when the product serves a new role or an existing role's needs change.

IAM Atlas decisions are shaped by three main user roles.
Each role below captures a goal, usage context, key needs, and relevant feature areas.

## Taxonomy Maintainer

- **Role:** Person who develops, curates, governs, and evolves the IAM taxonomy.
- **Primary goal:** Keep the taxonomy coherent, extensible, and manageable as a research artifact.
- **Usage context:** The maintainer actively shapes the taxonomy by adding nodes, refining descriptions, correcting
  labels, reorganizing branches, and deciding how new concepts fit into the hierarchy.
- **Key needs:** The maintainer needs safe create, edit, move, delete, import, and export workflows with enough
  structural context to avoid accidental damage.
- **Relevant feature areas:** [Create Nodes](system/features/taxonomy/tax-feat-01-create-nodes.md),
  [Modify Nodes](system/features/taxonomy/tax-feat-03-modify-nodes.md),
  [Delete Nodes](system/features/taxonomy/tax-feat-04-delete-nodes.md),
  [Import and Export Taxonomy JSON](system/features/taxonomy/tax-feat-05-import-and-export-taxonomy-json.md), and
  [Taxonomy Node Schema](system/features/taxonomy/taxonomy-node-schema.md).

## Taxonomy Explorer

- **Role:** Person who consults the taxonomy to learn, orient, or locate IAM concepts.
- **Primary goal:** Understand the IAM domain and find relevant concepts, relationships, or taxonomy areas.
- **Usage context:** The explorer may begin with a term, question, paper, or lecture topic rather than a precise
  destination.
- **Key needs:** The explorer needs legible navigation, useful search, clear node details, and enough surrounding
  hierarchy to understand where a concept sits.
- **Relevant feature areas:** [Home Overview](system/features/home/home-feat-01-present-iam-atlas-overview.md) and
  [Visualize and Navigate the Taxonomy](system/features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md).

## Taxonomy Reviewer

- **Role:** Person who evaluates the taxonomy conceptually.
- **Primary goal:** Judge whether the taxonomy is coherent, sufficiently complete, and theoretically convincing.
- **Usage context:** The reviewer inspects categories, branch structure, concept placement, boundaries, gaps, and
  possible redundancies.
- **Key needs:** The reviewer needs precise node information, structural context, comparable nearby concepts, and a
  shared view that supports discussion with maintainers.
- **Relevant feature areas:** See
  [TAX-FEAT-02](system/features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md),
  [TAX-FEAT-05](system/features/taxonomy/tax-feat-05-import-and-export-taxonomy-json.md), and
  [Taxonomy Node Schema](system/features/taxonomy/taxonomy-node-schema.md).
