# Design export

Code-generated artifacts that bridge the design system's **primitive tokens** in
`src/tokens.css` into Figma. Everything here is generated — don't hand-edit it;
edit `src/tokens.css` and re-run the commands below.

## Contents

| File | What it is |
| --- | --- |
| `figma-primitives.json` | Color, space, radius, type primitives, and elevation for the **Tokens Studio for Figma** plugin. |
| `figma-typography.json` | Composite text styles (GT America + Gestura ramps) — a self-contained `typescale` set. |
| `foundations/*.png` | Reference screenshots of the five foundations pages (light + dark). |

## Regenerate

```bash
npm run tokens:figma        # → figma-primitives.json + figma-typography.json  (Tokens Studio)
npm run shots:foundations   # → design/foundations/*.png                       (needs Chromium for Playwright)
```

Raw script flags (see `scripts/tokens-to-figma.mjs`):

```bash
node scripts/tokens-to-figma.mjs              # Tokens Studio, no shadows
node scripts/tokens-to-figma.mjs --shadows    # + elevation/stroke as boxShadow (what npm run uses)
node scripts/tokens-to-figma.mjs --format dtcg --shadows   # W3C DTCG ($type/$value)
```

The export self-checks: an unclassified `--foo-*` primitive, a `fontFamily` that
isn't a single Figma-ready name, or a typography reference that doesn't resolve are
all hard failures — so the bugs that broke earlier imports can't recur silently.
Run `npm run tokens:figma` before a PR that touches `tokens.css`.

## What's exported

Primitives only — the `:root` custom properties **above** the `Semantic` marker.

**`figma-primitives.json`** (`primitives` set):

- `color` — tonal scales (`grey`, `neutral`, `red`, `amber`, `green`, `blue`,
  `primary`), `brand`, and `base` (`white` / `black`).
- `space`, `radius` — unitless px numbers.
- `fontFamily` (single Figma-ready names), `fontSize`, `lineHeight` (normalized to %), `letterSpacing`.
- `shadow` — `elev-1`…`elev-4` and the `stroke-*` insets, as multi-layer `boxShadow`.

**`figma-typography.json`** (`typescale` set, Tokens Studio format only):

- Composite text styles that map 1:1 to Figma text styles, in two ramps:
  - `gt-america` — 14 steps (`display-lg`…`micro`). Weights: body → Regular/400;
    display, headings, caption, micro → Medium/500. (Bold/700 is exported as a
    weight token but unused by default.)
  - `gestura` — 10 steps (`display-lg`, `display`, `h1`–`h6`, `body-lg`, `body`),
    Regular/400 throughout (Gestura has no 500).
- Self-contained: bundles its own `fontFamily` / `fontWeight` / `fontSize` /
  `lineHeight` / `letterSpacing` so every `{reference}` resolves on import.

**Not exported:** the semantic layer (`--bg-*`, `--fg-*`, status colors…) and its
light/dark + density/radius modes. Those are computed and theme-dependent, so they
stay in code.

## Import into Figma (Tokens Studio)

1. Open the **Tokens Studio for Figma** plugin.
2. Tokens → Load → select `figma-primitives.json` and `figma-typography.json`.
3. **Create Variables** for primitives; apply the `typescale` set as text styles.

`$metadata.tokenSetOrder` pins each file to a single set (`primitives` / `typescale`).
The GT America and Gestura fonts must be available in Figma for the text styles to
bind — otherwise Figma substitutes.

## Provenance

Generated from `src/tokens.css` (working tree atop commit `c1368f5`). Re-run the
commands above after any token change so Figma and code don't drift.
