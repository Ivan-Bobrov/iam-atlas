# UI Design Foundations

IAM Atlas uses [Figma](https://www.figma.com) as the central environment for interface design and prototyping.
Figma Design is used for durable design-system artifacts, reusable components, and screen mockups.
Figma Make is used for interactive prototyping and early exploration of application flows.
New UI components, component variants, and relevant visual changes are specified in Figma before they are implemented
in code.
This keeps interface decisions explicit, supports consistency across screens, and reduces the risk of introducing
undocumented visual changes during implementation.

## Design Artifacts

The Figma Design artifacts are organized in two separate files:

- [Design System](https://www.figma.com/design/dYwxI836bN9dCta1NFpISU/IAM-Atlas-Design-System)
- [Mockups](https://www.figma.com/design/8ZtMl1g5MSe9RuieHMsmpD/Mockups)

The design system file defines the reusable foundations and components of IAM Atlas.
The mockup file applies these elements to concrete application screens.

## Component Structure and Naming

The component structure is inspired by [Atomic Design](https://atomicdesign.bradfrost.com) and uses
[semantic naming](https://help.figma.com/hc/en-us/articles/360038663994-Name-and-organize-components).
Components, variants, variables, and styles are named according to their role in the interface rather than only their
visual appearance.
For example, names such as `Action/Button`, `Taxonomy/Node`, `Sidebar/NodeDetails`, and
`color/action/primary/background/default` describe intended usage and make the design easier to translate into React
components and implementation tokens.

Figma [variables](https://help.figma.com/hc/en-us/articles/15339657135383-Guide-to-variables-in-Figma) and
[styles](https://help.figma.com/hc/en-us/articles/360039820134-Manage-and-share-styles) provide the foundation for
consistency and maintainability.
Recurring values such as colors, typography, spacing, radii, strokes, and component sizes are centralized in the design
system instead of being redefined manually in every mockup.
Detailed component variants, token values, and visual states are maintained directly in Figma.

## Design Token Translation

Figma remains the place where semantic variable names express design intent, such as
`color/action/primary/background/default`.
The React implementation intentionally translates those meanings into Tailwind CSS and shadcn-compatible variables.
For example, the stylesheet exposes action and surface intent through variables such as `--primary`,
`--primary-hover`, `--secondary-border`, `--destructive`, `--surface-logo`, and `--text-muted`.
The Tailwind theme aliases then make those values available to components through local utility classes.
This translation layer keeps the implementation aligned with the project styling system and is not token drift.

## Color System

The color system is intentionally small.
It consists of seven base colors that are exposed through semantic variables for surfaces, text, actions, borders,
focus states, and destructive actions.

| Color              |       Hex | Primary usage                                                   |
|--------------------|----------:|-----------------------------------------------------------------|
| Cutty Sark         | `#506e73` | Primary brand color, main text, primary actions, taxonomy nodes |
| Deep Space Sparkle | `#405f64` | Primary hover state and darker brand variation                  |
| Pampas             | `#f0ebe6` | Main application background and light surfaces                  |
| Spring Wood        | `#f7f3ef` | Elevated and subtle surface variation                           |
| Copper Rust        | `#9e4c4c` | Destructive actions and error-related elements                  |
| Pot Pourri         | `#f5e8e6` | Destructive hover and background variation                      |
| White              | `#ffffff` | Logo surfaces and high-contrast neutral areas                   |

Using semantic color variables keeps components independent of raw color values.
A button, for example, refers to an action color, while a sidebar border refers to a surface border color.
This makes later visual changes easier because the meaning of a color is preserved across design and implementation.

## Typography

Typography is defined through Figma text styles using the [Inter](https://fonts.google.com/specimen/Inter) font.
The type system covers display text, titles, body text, labels, and captions.

These styles create a consistent hierarchy across the interface.
Page titles, section headings, body copy, form labels, sidebar fields, and compact metadata use predefined styles
instead of manually adjusted text properties.

Responsive typography is part of the implemented Home page design intent.
Figma text styles define the baseline hierarchy, while React may use responsive `clamp(...)` values for the Home hero
and supporting overview text when fixed Figma sizes would not preserve the intended layout across supported viewport
widths.
Once those responsive values are implemented, they are canonical for the implementation and should be reflected in Figma
through notes rather than by forcing every CSS calculation into Figma text styles.

## Iconography

IAM Atlas uses icons from the [Lucide](https://lucide.dev) icon set.
Lucide icons are used for navigation, search, taxonomy controls, source links, sidebar actions, and canvas tools.

Using a single icon family keeps the interface visually consistent and simplifies implementation, because the same icon
set can be reused through the corresponding React library.

## Spacing and Radius

Spacing follows a four-point multiplier system.
The scale starts with `0 = 0px`, followed by `1 = 4px`, `2 = 8px`, `3 = 12px`, and so on.
This creates a predictable layout rhythm and avoids arbitrary spacing values.

Corner radii follow the same principle.
Radius variables define reusable rounding values such as none, small, medium, large, extra large, and full.
These values are used for buttons, form fields, floating controls, taxonomy nodes, and rounded icon buttons.

## Stroke and Size Variables

Stroke widths are defined as variables to keep borders, outlines, focus states, taxonomy connectors, and sidebar
separators consistent.

Additional size variables define recurring component dimensions.
These include icon sizes, control heights, minimum taxonomy node dimensions, sidebar width, and expanded search width.
Shared floating-control offsets define the bottom rail used by canvas controls and persistent navigation.
