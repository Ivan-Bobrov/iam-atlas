# Product Documentation

> [!NOTE]
> This entry point owns product-documentation scope and product-level source routing.
> Keep it focused on where product intent belongs, not on detailed behavior or implementation status.

Product decisions depend on users, intended behavior, quality priorities, and deliberate boundaries.
The sources below route those decisions to the document that should carry the durable product knowledge.

## Product Sources

- [Users](users.md) identifies user roles and their needs.
- [System Documentation](system/README.md) explains how product intent becomes behavior, quality goals, architecture,
  and frontend design direction.
- [Limitations and Extension Points](system/features/limitations-and-extension-points.md) records deliberate boundaries
  and extension points.

Product documentation should describe goals, behavior, constraints, and decisions.
It should not record implementation status or duplicate source code.

When product intent changes observable behavior, update the owning feature specification.
When product intent changes responsibility boundaries or technical direction, update the owning architecture or process
document.
