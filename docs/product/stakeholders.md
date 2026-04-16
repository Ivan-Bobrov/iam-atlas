# Stakeholders

> [!NOTE]
> This document defines and describes the main stakeholders of IAM Atlas.
> It exists to make clear who will interact with the system so that IAM Atlas can provide a more user-focused and
> role-appropriate experience.

IAM Atlas, like other software systems, is intended to help people achieve specific goals.
To design it well, it is therefore necessary to understand who these people are, what they want to accomplish, and what
they need from the system.

This makes the stakeholder perspective important.
In this document, a stakeholder is any person or group whose goals, tasks, or expectations should influence how IAM
Atlas is designed and developed.
The following table summarizes the stakeholders that are most relevant to the current scope of the project.

| Stakeholder         | Representatives                                                                                                                       | Problem to Solve                                                                                     | Needs and Expectations                                                                                                                                               | Persona Reference                                                         |
|---------------------|---------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------------|
| Taxonomy Maintainer | People who actively develop, curate, and govern the taxonomy and decide how it should evolve                                          | Maintain the taxonomy as a coherent, extensible, and manageable research artifact over time          | Reliable support for creating and updating nodes, editing metadata, restructuring branches, preserving structural consistency, and reviewing proposed changes        | [`taxonomy-maintainer-martin.md`](personas/taxonomy-maintainer-martin.md) |
| Taxonomy Explorer   | Students, researchers, IAM specialists, and other users who consult the taxonomy for concrete needs                                   | Understand the IAM domain efficiently and locate relevant concepts, relationships, or taxonomy areas | Intuitive navigation, effective search, clear node presentation, and enough context to move between overview and detail without losing orientation                   | [`taxonomy-explorer-lea.md`](personas/taxonomy-explorer-lea.md)           |
| Taxonomy Reviewer   | Supervisors, domain experts, and other reviewers who do not maintain the taxonomy themselves but examine and validate it conceptually | Evaluate whether the taxonomy is conceptually correct, coherent, and sufficiently complete           | A transparent and reviewable taxonomy representation with enough local and structural context to validate concepts, identify gaps, and discuss refinements precisely | [`taxonomy-reviewer-dr-weber.md`](personas/taxonomy-reviewer-dr-weber.md) |
