# HOME-FEAT-01: Present IAM Atlas Overview

This feature presents IAM Atlas as a research-oriented application for exploring and maintaining the Identity and
Access Management taxonomy.
It explains the project's purpose, summarizes the core taxonomy capabilities, and gives users a direct path into the
taxonomy workspace.
The Home route presents this information as a full-viewport entrance before users scroll to the supporting overview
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

- The system shall display the IAM Atlas name and a concise description of the application purpose.
- The system shall display a non-interactive visual preview of the IAM taxonomy on layouts wide enough for the
  preview to remain legible.
- The system shall adapt the Home page layout across phone, medium, and large desktop viewports without relying on
  browser zoom or global page scaling.
- The system shall display project background information that explains why IAM Atlas exists.
- The system shall summarize the core taxonomy capabilities documented in the taxonomy feature specifications.
- The system shall display maintainer information relevant to the current version.
- The system shall allow users to navigate from the Home route to the Taxonomy route.
- The system shall hide primary navigation while the Home hero fills the viewport.
- The system shall show primary navigation as a fixed control after users scroll the hero down.
- The system shall allow the supporting overview sections to align with the top of the viewport after the Home hero
  has scrolled out of view.

## Constraints

- The Home page shall not create, modify, delete, persist, or otherwise mutate taxonomy data.
- The taxonomy preview shall not be treated as the canonical taxonomy visualization.
- The core feature summary shall remain consistent with the taxonomy feature specifications.
- The Home page shall not introduce separate taxonomy behavior outside the Taxonomy route.

## Quality Alignment

### Maintainability

This feature supports maintainability by keeping the Home page focused on orientation and navigation.
The page should summarize taxonomy capabilities without becoming a second owner of detailed taxonomy behavior.

### Reliability

This feature supports reliability by staying read-only.
Opening the Home page, viewing its taxonomy preview, or using its navigation must not alter stored taxonomy data or
change taxonomy workspace state.

### Interaction Capability

This feature supports interaction capability by giving users a clear starting point.
The page should make the purpose of IAM Atlas understandable at a glance, show the main taxonomy work users can perform,
and provide an obvious path into taxonomy exploration.
It should help new users orient themselves without requiring prior knowledge of the feature set.

### Performance Efficiency

This quality goal is only lightly relevant to this feature beyond normal route-rendering expectations.
The Home page does not introduce taxonomy computation, persistence work, search, graph layout, or other
performance-sensitive behavior that requires feature-specific performance scenarios.

### Flexibility

This quality goal is only lightly relevant to this feature.
IAM Atlas as a whole should remain easy to run and adapt in a local research environment, but the Home page does not add
separate flexibility requirements beyond presenting static overview content within the existing application.
