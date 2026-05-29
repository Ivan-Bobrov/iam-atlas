# Stakeholders

> [!NOTE]
> This document identifies the main stakeholders of IAM Atlas.
> It helps connect product decisions to the people and roles they affect.

IAM Atlas should help specific people achieve specific goals.
A stakeholder is any person or group whose goals, tasks, or expectations should influence the product.
The following sections summarize the stakeholders that are most relevant to the current scope of the project.

## Taxonomy Maintainer

- **Representatives:** People who develop, curate, govern, and evolve the taxonomy.
- **Problem to solve:** Keep the taxonomy coherent, extensible, and manageable as a research artifact.
- **Needs and expectations:** Create and update nodes, edit metadata, restructure branches, preserve structural
  consistency, and review proposed changes.
- **Persona reference:** [Taxonomy Maintainer](personas/taxonomy-maintainer-martin.md).
- **Relevant feature areas:** [Create Nodes](system/features/taxonomy/tax-feat-01-create-nodes.md),
  [Modify Nodes](system/features/taxonomy/tax-feat-03-modify-nodes.md),
  [Delete Nodes](system/features/taxonomy/tax-feat-04-delete-nodes.md),
  [Import And Export Taxonomy JSON](system/features/taxonomy/tax-feat-05-import-and-export-taxonomy-json.md), and
  [Taxonomy Node Schema](system/features/taxonomy/taxonomy-node-schema.md).

## Taxonomy Explorer

- **Representatives:** Students, researchers, IAM specialists, and other users who consult the taxonomy.
- **Problem to solve:** Understand the IAM domain and locate relevant concepts, relationships, or taxonomy areas.
- **Needs and expectations:** Navigate clearly, search effectively, read node details, and move between overview and
  detail without losing orientation.
- **Persona reference:** [Taxonomy Explorer](personas/taxonomy-explorer-lea.md).
- **Relevant feature areas:** [Home Overview](system/features/home/home-feat-01-present-iam-atlas-overview.md) and
  [Visualize And Navigate The Taxonomy](system/features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md).

## Taxonomy Reviewer

- **Representatives:** Supervisors, domain experts, and other reviewers who examine the taxonomy conceptually.
- **Problem to solve:** Evaluate whether the taxonomy is conceptually correct, coherent, and sufficiently complete.
- **Needs and expectations:** Review concepts with enough local and structural context to validate placements,
  identify gaps, and discuss refinements precisely.
- **Persona reference:** [Taxonomy Reviewer](personas/taxonomy-reviewer-dr-weber.md).
- **Relevant feature areas:**
  [Visualize And Navigate The Taxonomy](system/features/taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md),
  [Import And Export Taxonomy JSON](system/features/taxonomy/tax-feat-05-import-and-export-taxonomy-json.md), and
  [Taxonomy Node Schema](system/features/taxonomy/taxonomy-node-schema.md).
