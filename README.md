# Sydecar Design System

A token-driven design system, with the Sydecar SPV product as its reference implementation. Open the site to browse Foundations, Components, Patterns, and the showcase product itself.

```bash
npm install
npm run dev      # start the site
npm run build    # production build
npm run smoke:ds # boot the site and walk every route in light + dark
npm run tokens:figma # export the primitive tokens to design/figma-primitives.json
```

## Information architecture

The site mirrors the canonical design-system shape ([Base](https://base.uber.com/), [CDS](https://cds.coinbase.com/), Polaris, Carbon): system first, product as proof.

| Section | What lives there |
| --- | --- |
| **Overview** | Hero, principles, what's new, an entry into the showcase. |
| **Foundations** | One URL per topic: Color, Typography, Spacing, Radii, Elevation, Iconography. |
| **Components** | One URL per component (Button, Field & Input, Select, Selection controls, Badge, Avatar & user pill, Tabs, Card, Table & stat, Navigation chrome). |
| **Patterns** | Empty states, Forms, Tables, Wizards (content lands incrementally). |
| **Resources** | Audit (the migration story), Figma export, Changelog. |
| **Showcase** | Sydecar SPV — the product where this system ships. |

Pages are addressable via hash routes — e.g. `/#/foundations/color`, `/#/components/button`, `/#/showcase/spv/fees`. Legacy `?screen=` deep links redirect to their new hash equivalents.

## Live token-mode controls

Three controls in the site header re-render the reference so you can preview the system's range. They map to modes defined in `src/tokens.css`:

| Control | Drives | Values | Scope |
| --- | --- | --- | --- |
| Theme | `data-theme` | Light · Dark | Whole site, persisted to `localStorage` |
| Density | `data-typescale` | Compact · Balanced · Editorial | Doc pages only |
| Radius | `data-radius` | Sharp · Default · Rounded | Doc pages only |

Density and radius do not apply on Showcase routes — the product looks like itself there.

## Export tokens to Figma

`npm run tokens:figma` reads the primitive custom properties from `src/tokens.css` (color scales, spacing, radii, type — everything in `:root` above the semantic layer) and writes `design/figma-primitives.json`. Re-run after editing tokens to keep Figma in sync.

| Flag | Effect |
| --- | --- |
| _(none)_ | Tokens Studio format — imports as a `primitives` collection |
| `--format dtcg` | W3C DTCG (`$type`/`$value`) for native variable-import plugins |
| `--shadows` | Also emit `--elev-*` / `--stroke-*` as `boxShadow` tokens |

To import: in Figma, open the **Tokens Studio for Figma** plugin → Tokens → Load → single file → select `design/figma-primitives.json`, then **Create Variables** to generate the native variable collection. Only primitives are exported; the semantic layer and its light/dark modes stay in code.

## Layout

- `src/tokens.css` — the full token set (primitives, semantic mappings, type, spacing, radii, elevation) and component styles.
- `src/components/` — the product component library (`index.jsx`, `Shell.jsx`, `Icon.jsx`) used by both the site and the showcase.
- `src/docs/DocKit.jsx` — documentation-only primitives (DocSection, Specimen, Swatch, VariantGrid, Token) used by every doc page; kept separate from the product library.
- `src/site/` — the design-system site itself: `SiteShell`, `SiteHeader`, `SiteNav`, the hash `router.js`, the `routes.js` IA source of truth, and one page per nav entry under `pages/`.
- `src/showcase/` — the SPV product (the system's reference implementation), wrapped by `ShowcaseFrame` so it can render its own chrome without conflicting with the site chrome.
- `scripts/ds-smoke.mjs` — Playwright smoke test: walks every route from `routes.js`, asserts each page mounted, and screenshots in light + dark.
- `scripts/tokens-to-figma.mjs` — parses primitives from `src/tokens.css` and writes the Figma token map.
- `design/figma-primitives.json` — generated primitive token map for import into Figma.

## Adding a new page

1. Create the page component under `src/site/pages/<group>/<Name>Page.jsx` (reuse `DocSection` and `Specimen` from `DocKit`).
2. Add an entry to `ROUTES` in `src/site/routes.js` (path, title, page, subtitle).
3. `npm run smoke:ds` to verify it mounts and to capture screenshots.

That's the contract — the nav, the URLs, and the smoke-test coverage all flow from `routes.js`.
