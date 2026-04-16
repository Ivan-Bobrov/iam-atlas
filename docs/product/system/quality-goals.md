# Quality Goals

> [!NOTE]
> This document defines the prioritized quality goals for IAM Atlas.
> They guide architectural and implementation decisions and reflect the system's role as a local, research-oriented
> application for managing the IAM taxonomy.

The goals are listed in descending priority.
When trade-offs arise, higher-priority goals should take precedence.

## 1. Maintainability

Maintainability is the highest-priority quality goal because IAM Atlas is intended to support a broader research
program, not just a one-off prototype.
The system must therefore be structured so that its code, components, and behavior remain understandable and easy to
revise.

This matters because the taxonomy and the research around it will continue to evolve.
If the system is built in a rigid or tightly coupled way, later changes will become harder, riskier, and more expensive.
A maintainable structure keeps modification feasible and reduces the cost of extending or refining the artifact.

It also strengthens the research value of the system.
Clear responsibilities and an understandable internal design make the application easier to document, evaluate, and
improve across project phases.

## 2. Reliability

Reliability is the second-highest priority because IAM Atlas manages a structured taxonomy whose state must remain
coherent during normal use.
The system should behave predictably and preserve a valid taxonomy state across editing operations, application
restarts, and routine failure situations.

This is essential because the usefulness of IAM Atlas depends on the trustworthiness of the taxonomy as a research
artifact.
If ordinary actions can produce broken hierarchies, inconsistent relationships, lost changes, or corrupted local state,
the application loses value as a tool for systematic knowledge management.

In this context, reliability means both stable operation and preservation of structural consistency.
Users must be able to rely on the system to store, restore, and present taxonomy data correctly.

## 3. Interaction Capability

Interaction Capability is a high-priority quality goal because IAM Atlas is an interactive research tool.
Its value depends on how effectively a user can create, explore, modify, and interpret taxonomy content.

The system should therefore support clear and low-friction interaction.
Tasks such as creating nodes, navigating the hierarchy, inspecting details, modifying metadata, and locating relevant
areas of the taxonomy should be straightforward and cognitively manageable.

This is particularly important because IAM Atlas works with hierarchical knowledge structures rather than simple flat
records.
The interface should help the user maintain orientation, understand context, and move smoothly between overview and
detail.
Poor interaction would slow research work even if the underlying functionality were correct.

## 4. Performance Efficiency

Performance Efficiency matters because IAM Atlas should remain responsive during normal use.
Common operations such as loading data, expanding and collapsing subtrees, selecting nodes, searching, and saving
changes should support the user's workflow rather than interrupt it.

The goal is not maximum optimization.
IAM Atlas is not intended for enterprise-scale datasets or highly concurrent workloads.
The relevant requirement is responsive behavior for realistic use on a local machine.

This balance is important.
Noticeable delay in basic interactions would disrupt concentration and make the application harder to use, even at a
modest scale.
Here, performance efficiency supports fluid interaction rather than extreme throughput.

## 5. Flexibility

Flexibility is included because IAM Atlas should remain easy to run and adapt within a local research environment.
The system should be installable, executable, and usable without mandatory dependence on paid cloud services or external
hosting.

This keeps the operational setup proportionate to the scope of the project and avoids unnecessary infrastructure
complexity.
It also supports independent development, testing, and demonstration of the artifact.

From a research perspective, flexibility improves reproducibility and preserves practical freedom in how the system is
used and evaluated.
That makes IAM Atlas easier to sustain as a research artifact while keeping deployment concerns in the background.
