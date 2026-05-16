# Taxonomy Storage

This directory contains the taxonomy persistence boundary for the local-first IAM Atlas frontend.

Browser persistence stays behind a small storage interface instead of being called directly from UI components.
The taxonomy workspace uses this boundary to load and save canonical taxonomy snapshots while keeping IndexedDB-specific
code replaceable.

The owning architecture decisions are documented in
[Frontend Architecture](../../../../../docs/product/system/frontend/architecture/frontend-architecture.md).
