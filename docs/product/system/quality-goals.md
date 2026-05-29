# Quality Goals

> [!NOTE]
> This explanation owns the prioritized quality goals used for IAM Atlas trade-offs.
> Update it when the product's quality priorities or decision rationale changes.

The goals are ordered by priority.
Higher-priority goals should guide decisions when goals conflict.

## 1. Maintainability

IAM Atlas is a research software artifact that will evolve with the taxonomy and the surrounding research program.
The system should remain understandable, modular, and practical to change.

Maintainability favors clear ownership, small responsibility boundaries, explicit documentation, and tests that make
important behavior easy to verify.

## 2. Reliability

IAM Atlas manages a structured taxonomy whose state must remain coherent during normal use.
The system should preserve valid hierarchy, stored data, and predictable behavior across editing, import, export,
reload, and failure cases.

Reliability favors validation, guarded persistence, recoverable failures, and behavior that does not silently corrupt
local taxonomy work.

## 3. Interaction Capability

IAM Atlas is an interactive research tool.
Users should be able to create, explore, modify, review, and exchange taxonomy content without losing orientation.

Interaction capability favors clear workflows, visible system feedback, stable spatial orientation, accessible controls,
and interfaces that make hierarchy context easy to understand.

## 4. Performance Efficiency

IAM Atlas should remain responsive for realistic local taxonomy sizes.
The goal is fluid interaction on a local machine, not enterprise-scale throughput.

Performance efficiency favors targeted budgets for common operations such as loading, search, expand and collapse,
selection, editing, import, export, and graph refresh.

## 5. Flexibility

IAM Atlas should remain easy to run, test, adapt, and demonstrate in a local research environment.
IAM Atlas should not require paid cloud services, remote infrastructure, or unnecessary operational complexity.

Flexibility favors local-first workflows, source-managed knowledge, replaceable boundaries, and deliberate extension
points.
