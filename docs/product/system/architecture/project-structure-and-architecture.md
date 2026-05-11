# Project Structure and Architecture

> [!NOTE]
> This document is a placeholder for the repository-level structure and application architecture of IAM Atlas.
> It will be expanded as the frontend architecture becomes more stable.

## Purpose

This document will describe where project artifacts belong and how the main parts of IAM Atlas depend on each other.

## Planned Scope

- repository-level directory responsibilities
- frontend source layout
- application composition and routing
- feature module boundaries
- shared UI and utility conventions
- local persistence boundaries
- testing and verification structure

## Current Direction

IAM Atlas currently uses a documentation-first repository structure and a React frontend application in `frontend/`.
The frontend is expected to use a feature-oriented source layout, with application shell code, shared UI components,
feature modules, and technical utilities kept in separate areas.

Detailed architecture rules are intentionally not finalized in this placeholder.
