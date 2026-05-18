# HOME-FEAT-01: Present IAM Atlas Overview

This feature introduces IAM Atlas as a research-oriented application for exploring and maintaining the Identity and
Access Management taxonomy.
It gives users an initial understanding of the project's purpose, summarizes the core taxonomy capabilities, and
provides a direct entry point into the taxonomy workspace.
The Home route introduces this information as a full-viewport entrance before users scroll to the supporting overview
sections.

Home page motion is a decorative orientation aid.
The logo strip, hero content, taxonomy preview, fixed navigation, and supporting overview sections may use subtle fade,
slide, or scale animations.
Supporting overview sections may animate both into and out of view as the user scrolls through the Home page.
These animations must preserve native scrolling, respect reduced-motion preferences, and never change navigation, route
state, or taxonomy data.
Home hero text and preview dimensions may use responsive sizing to preserve the same composition across phone, medium,
and large desktop viewports.

## Scope

- [x] The system shall display the IAM Atlas name and a concise description of the application purpose.
- [x] The system shall display a non-interactive visual preview of the IAM taxonomy on layouts wide enough for the
      preview to remain legible.
- [x] The system shall adapt the Home page layout across phone, medium, and large desktop viewports without relying on
      browser zoom or global page scaling.
- [x] The system shall display project background information that explains why IAM Atlas exists.
- [x] The system shall summarize the core taxonomy capabilities documented in the taxonomy feature specifications.
- [x] The system shall display maintainer information relevant to the current version.
- [x] The system shall allow users to navigate from the Home route to the Taxonomy route.
- [x] The system shall hide primary navigation while the Home hero fills the viewport.
- [x] The system shall show primary navigation as a fixed control after users scroll the hero down.
- [x] The system shall allow the supporting overview sections to align with the top of the viewport after the Home hero
      has scrolled out of view.

## Constraints

- [x] The Home page shall not create, modify, delete, persist, or otherwise mutate taxonomy data.
- [x] The taxonomy preview shall not be treated as the canonical taxonomy visualization.
- [x] The core feature summary shall remain consistent with the taxonomy feature specifications.
- [x] The Home page shall not introduce separate taxonomy behavior outside the Taxonomy route.

## Quality Alignment

### Maintainability

This feature supports maintainability when the Home page remains a route surface for orientation and navigation rather
than a second owner of taxonomy behavior.
The page should summarize the taxonomy capabilities at a high level while leaving detailed behavior in the taxonomy
feature specifications.

### Reliability

This feature supports reliability in a limited way by staying read-only.
Opening the Home page, viewing its taxonomy preview, or using its navigation must not alter stored taxonomy data or
change taxonomy workspace state.

### Interaction Capability

This feature supports interaction capability by giving users a clear starting point before they enter the taxonomy
workspace.
The page should make the purpose of IAM Atlas understandable at a glance, identify the main work users can perform, and
provide an obvious path into taxonomy exploration.
It also helps new users orient themselves without requiring prior knowledge of the taxonomy feature set.

### Performance Efficiency

This quality goal is not meaningfully relevant to this feature beyond normal expectations for route rendering.
The Home page does not introduce taxonomy computation, persistence work, search, graph layout, or other
performance-sensitive behavior that requires feature-specific performance scenarios.

### Flexibility

This quality goal is not meaningfully relevant to this feature.
IAM Atlas as a whole should remain easy to run and adapt in a local research environment, but the Home page does not add
separate flexibility requirements beyond presenting static overview content within the existing application.
