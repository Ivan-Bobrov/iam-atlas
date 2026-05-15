# Figma Mockup Implementation

> [!NOTE]
> Use this prompt to implement a new IAM Atlas page or view, or update an existing one, from a Figma mockup.

## Prompt

Requested action: [implement-new-page | update-existing-page]
Target page: [page-name]
Target Figma mockup: [figma-page-mockup-link]
IAM Atlas design system: [figma-design-system-link]
Optional reference links or notes: [optional-reference-links-or-notes]

Complete the requested action for the target IAM Atlas page from Figma.

Use the `ai-supported-ddd` skill as the implementation workflow.
Do not treat the implementation order below as a replacement for that workflow.

Before changing files, compare the target mockup, IAM Atlas design system, current project documentation, and existing
frontend implementation.
Identify which design-system variables, styles, assets, and components the target mockup uses.
Check whether equivalent project tokens, assets, and components already exist, and reuse them where appropriate.
For an update, also compare the mockup with the existing page and keep changes scoped to the requested target.

Within that workflow, apply the requested action in this order:

1. Add missing or outdated variables and styles to the project using the existing project conventions.
2. Add required assets, such as images or icons, if they are not already present.
3. Add or update reusable components shown in the mockup only where needed.
4. Add or update the target page following the mockup's visual guidance.

Keep the result maintainable, responsive, accessible, and idiomatic for the existing React codebase.
Avoid unnecessary rewrites when updating existing code.

If the mockup conflicts with existing project conventions or the design system, prefer the established project
convention unless the mockup clearly introduces an intentional change.
Report any such conflict after completing the requested action.

You may adjust component or page internals when it improves responsiveness, reuse, accessibility, or maintainability.
After completing the requested action, report intentional differences from the Figma mockup with a brief reason for
each.
Verify the result with the checks identified through `ai-supported-ddd` and, when possible, a rendered browser review.
