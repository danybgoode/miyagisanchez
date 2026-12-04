# Design system: concrete, ink, spray

Industrial and plain underneath, loud in one place. The page is a concrete wall; headlines are printed on it like wood type;
one thing per section is sprayed. CSS: `src/styles/brand.css` (type, marks, tokens) and `src/styles/material.css` (the material).
Every page wears it through `Landing.astro`; `paper` opts a page out.

## Layers, bottom to top

| Layer | What | How |
|---|---|---|
| Wall | Board-formed concrete, scrolls with the page | `body.concrete`, `public/textures/concrete.webp` (built by `design-system/concrete.py`) |
| Pour | Each section; a joint carved across the wall, a tie hole at each end | `section.band` |
| Slab | Smoother, lighter concrete. Any text longer than two or three lines | `.slab`, `.legal` |
| Ink | Headlines, rules, stencilled marks | `--ink`, `.grit` |
| Spray | The sprayed word, the key bar, drips | `.sprayed`, `--acid` |

## Colour

| Token | Value | Use |
|---|---|---|
| `--wall` | `#B1AEA8` | Average of the concrete tile; what shows before it loads |
| `--slab` | `#DDDAD3` | Text panels |
| `--chalk` | `#F1EFE8` | Poster paper under illustrations |
| `--ink` / `--ink2` / `--mute` | `#0E0E0E` / `#2B2B29` / `#45433D` | Text. `--mute` is darker here than on paper, for contrast |
| `--acid` | `#CDE030` | The one spray colour. A background or a shape, never text on the wall |
| `--cross` | `#FF5A1F` | Crossing something out. Never a button |

## Type

| Role | Face | Rule |
|---|---|---|
| Headline | DB Fayre (`.grit`, `.hl`) | Uppercase. Archivo Condensed Black with worn edges, built by `design-system/woodtype.py`. Real text: the uneven ink is a CSS mask |
| Accent | DB Matriz (`.display`) | One word, 40 px or more. Avoid "ships" and "PMs", which misread |
| Label | Archivo 700, 75% wide (`.label`) | Uppercase |
| Body | Archivo 450 | 16 px or more |
| Code | Space Mono (`.code`) | Section numbers and short facts |

## Rules

- One sprayed thing per section. If two compete, the section has two ideas.
- Illustrations are black, halftone and acid on chalk, through the `#brush` filter. The filter lives inside the SVG (Safari).
- The texture's strength (0.40) and the light tone were picked by the owner. To change them, edit `concrete.py` and rebuild.
- Nothing on the wall is fixed or animated.

## Pieces

| Piece | Where |
|---|---|
| Illustrations, by name | `src/components/Art.astro` (needs `PrintDefs.astro` once on the page) |
| Team map with the habits | `src/components/TeamMap.astro` |
| Cards, dark pours, questions, closer with splatter | `src/styles/studio.css` (homepage and /fde) |
