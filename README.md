# Sydecar

A React + Vite prototype of the Sydecar SPV product, built on a token-driven design system.

```bash
npm install
npm run dev      # start the app
npm run build    # production build
npm run smoke:ds # boot the app and smoke-test the design-system reference
```

## Design system reference

An in-app reference for the design system lives behind the **◳ Design system** button (top-right of any product screen), or open it directly with `?screen=ds`. It has two pages:

- **Foundations** — the tokens everything is built from: color primitives + semantic mapping, the type ramp, spacing, radii, and elevation.
- **Components** — every component pulled into `src/components/`, shown as labeled specimens with their variants, states, and a usage annotation.

Three live controls re-render the whole reference so you can preview the system's range — these map to the modes already defined in `src/tokens.css`:

| Control | Drives | Values |
| --- | --- | --- |
| Theme | `data-theme` | Light · Dark |
| Density | `data-typescale` | Compact · Balanced · Editorial |
| Radius | `data-radius` | Sharp · Default · Rounded |

Density and radius apply only while the reference is open and reset when you leave it; the product screens keep their defaults.

## Layout

- `src/tokens.css` — the full token set (primitives, semantic mappings, type, spacing, radii, elevation) and component styles.
- `src/components/` — the product component library (`index.jsx`, `Shell.jsx`, `Icon.jsx`).
- `src/docs/DocKit.jsx` — documentation-only primitives (canvas, frames, specimens, controls) used by the reference page; kept separate from the product library.
- `src/screens/` — product screens plus `DesignSystemScreen` (the reference shell) and its `FoundationsScreen` / `ComponentsScreen` boards.
- `scripts/ds-smoke.mjs` — Playwright smoke test: asserts every component frame renders and screenshots each theme/density/radius mode to `.ds-shots/`.
