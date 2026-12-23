# HOME-FEAT-01: Present IAM Atlas Overview

Home is the read-only entry route for IAM Atlas.
It introduces the product, explains why it exists, summarizes core taxonomy capabilities, and gives users a direct path
into the Taxonomy workspace.

## Requirements

- **HOME-FEAT-01-REQ-01:** The system shall display the IAM Atlas name and a concise description of the application
  purpose.
- **HOME-FEAT-01-REQ-02:** The system shall display project background information that explains why IAM Atlas exists.
- **HOME-FEAT-01-REQ-03:** The system shall summarize the core taxonomy capabilities documented in the taxonomy
  feature specifications.
- **HOME-FEAT-01-REQ-04:** The system shall display maintainer information relevant to the current version.
- **HOME-FEAT-01-REQ-05:** The system shall allow users to navigate from the Home route to the Taxonomy route.
- **HOME-FEAT-01-REQ-06:** The system shall display a non-interactive taxonomy preview when the layout is wide enough
  for it to remain legible.
- **HOME-FEAT-01-REQ-07:** The system shall adapt the Home page across phone, medium, and large desktop viewports
  without browser zoom or global page scaling.
- **HOME-FEAT-01-REQ-08:** The system may use subtle decorative motion for the logo strip, hero content, taxonomy
  preview, fixed navigation, and supporting overview sections.
- **HOME-FEAT-01-REQ-09:** The system shall preserve native scrolling and respect reduced-motion preferences.
- **HOME-FEAT-01-REQ-10:** The system shall hide primary navigation while the Home hero fills the viewport.
- **HOME-FEAT-01-REQ-11:** The system shall show primary navigation as a fixed control after users scroll the hero
  down.
- **HOME-FEAT-01-REQ-12:** The maintainer information shall name the copyright holder and link this name to the license
  on GitHub.

## Constraints

- **HOME-FEAT-01-CON-01:** The Home page shall not create, modify, delete, persist, or otherwise mutate taxonomy data.
- **HOME-FEAT-01-CON-02:** The taxonomy preview shall not be treated as the canonical taxonomy visualization.
- **HOME-FEAT-01-CON-03:** The core feature summary shall remain consistent with the taxonomy feature specifications.
- **HOME-FEAT-01-CON-04:** The Home page shall not introduce separate taxonomy behavior outside the Taxonomy route.
- **HOME-FEAT-01-CON-05:** Decorative motion shall not change navigation state, route state, or taxonomy data.
- **HOME-FEAT-01-CON-06:** Decorative motion shall not keep an overview section hidden because it is taller than the
  browser window.

## Quality Scenarios

No separate feature-specific quality scenario is required for the current Home route.
The relevant quality expectation is that the route stays read-only and remains a clear entry point into the taxonomy
workspace.

## Related Sources

- [Users](../../../users.md)
- [Limitations and Extension Points](../limitations-and-extension-points.md)
- [Visualize and Navigate the Taxonomy](../taxonomy/tax-feat-02-visualize-and-navigate-the-taxonomy.md)
