# Personas

The personas in this folder are deliberately lightweight.
They represent stakeholder roles for requirements engineering and design work rather than detailed fictional
biographies.

## Persona Shape

Each persona should contain three elements:

- **Name** gives the role a concrete identity.
- **Usage context** explains how the person relates to IAM Atlas.
- **Key needs** describe what the system must support for that role.

Do not add demographic details, backstory, or personality traits unless they directly affect product requirements.
Personas should stay small enough to use during feature, design, and review decisions.

## When To Update Personas

Update a persona when a stakeholder goal becomes clearer, when a new usage context changes feature priorities, or when a
documented need no longer matches the product direction.
Do not update personas to record implementation status or one-off feedback that has no durable requirement impact.

## Traceability

Use [stakeholders](../stakeholders.md) to connect personas to stakeholder goals, needs, and relevant feature areas.
Use [feature specifications](../system/features/README.md) to trace persona needs to documented system behavior.
When a persona need implies new behavior, update the owning feature specification instead of leaving the requirement
only in the persona.
