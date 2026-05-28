# Sydecar

A React + Vite prototype of the Sydecar SPV product, built on a token-driven design system.

```bash
npm install
npm run dev      # start the app
npm run build    # production build
npm run smoke:ds # boot the app and smoke-test the design-system reference
npm run tokens:figma # export the primitive tokens to design/figma-primitives.json
```

## Design system reference

An in-app reference for the design system lives behind the **◳ Design system** button (top-right of any product screen), or open it directly with `?screen=ds`. It has three pages:

- **Foundations** — the tokens everything is built from: color primitives + semantic mapping, the type ramp, spacing, radii, and elevation.
- **Components** — every component pulled into `src/components/`, shown as labeled specimens with their variants, states, and a usage annotation.
- **Audit** — the migration story: an analysis of the current product's token sprawl (color, type, spacing, hard-coded values) and how each piece maps onto this system. Jump straight to it with the **◷ Audit** button or `?screen=audit`.

Three live controls re-render the whole reference so you can preview the system's range — these map to the modes already defined in `src/tokens.css`:

| Control | Drives | Values |
| --- | --- | --- |
| Theme | `data-theme` | Light · Dark |
| Density | `data-typescale` | Compact · Balanced · Editorial |
| Radius | `data-radius` | Sharp · Default · Rounded |

Density and radius apply only while the reference is open and reset when you leave it; the product screens keep their defaults.

## Export tokens to Figma

`npm run tokens:figma` reads the primitive custom properties from `src/tokens.css` (the color scales, spacing, radii, and type — everything in `:root` above the semantic layer) and writes `design/figma-primitives.json`. Re-run it after editing tokens to keep Figma in sync.

| Flag | Effect |
| --- | --- |
| _(none)_ | Tokens Studio format — imports as a `primitives` collection |
| `--format dtcg` | W3C DTCG (`$type`/`$value`) for native variable-import plugins |
| `--shadows` | also emit `--elev-*` / `--stroke-*` as `boxShadow` tokens |

To import: in Figma, open the **Tokens Studio for Figma** plugin → Tokens → Load → single file → select `design/figma-primitives.json`, then **Create Variables** to generate the native variable collection. Only primitives are exported; the semantic layer and its light/dark modes stay in code.

## Layout

- `src/tokens.css` — the full token set (primitives, semantic mappings, type, spacing, radii, elevation) and component styles.
- `src/components/` — the product component library (`index.jsx`, `Shell.jsx`, `Icon.jsx`).
- `src/docs/DocKit.jsx` — documentation-only primitives (canvas, frames, specimens, controls) used by the reference page; kept separate from the product library.
- `src/screens/` — product screens plus `DesignSystemScreen` (the reference shell) and its `FoundationsScreen` / `ComponentsScreen` boards.
- `scripts/ds-smoke.mjs` — Playwright smoke test: asserts every component frame renders and screenshots each theme/density/radius mode to `.ds-shots/`.
- `scripts/tokens-to-figma.mjs` — parses the primitives from `src/tokens.css` and writes the Figma token map.
- `design/figma-primitives.json` — generated primitive token map for import into Figma.
