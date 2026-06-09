/* ──────────────────────────────────────────────────────────────────────────
   Holdback coverage model — the single source of truth shared by the Fees page
   (fees/Original.jsx) and the calculator dialog (fees/HoldbackModal.jsx). Pure
   data + math, no React, so the two surfaces can never drift on what the line
   items are or how they total.

   Two groups:
   • core       — Sydecar + Blue Sky are real platform/filing costs (locked-on);
                  Buffer is the one adjustable, optional cushion.
   • additional — opt-in deal expenses. Closes is a quantity ($3k each, can have
                  several); International + Passthrough are one-time toggles.

   Only the summed total is ever persisted as the expense reserve — the per-line
   selections live in page state and are scratch.
   ────────────────────────────────────────────────────────────────────────── */

export const CLOSE_UNIT = 3_000;  // per additional close
export const INTL_FEE   = 3_000;  // one-time
export const PASS_FEE   = 3_000;  // one-time
export const MAX_CLOSES = 5;

export const DEFAULT_HOLDBACK_ITEMS = [
  { key: 'sydecar', group: 'core', label: 'Est. Sydecar Fee',       short: 'Sydecar fee', amount: 12_500, included: true, locked: true },
  { key: 'buffer',  group: 'core', label: 'Buffer (legal / admin)', short: 'buffer', sub: 'Adjustable cushion for legal & admin costs', amount: 1_000, included: true, editable: true },
  { key: 'blueSky', group: 'core', label: 'Blue Sky Fee',           short: 'Blue Sky fee', amount: 2_000, included: true, locked: true },

  { key: 'closes',  group: 'additional', kind: 'quantity', label: 'Additional closes', short: 'closes',
    sub: '$3,000 per additional close', unit: CLOSE_UNIT, count: 0 },
  { key: 'intl',    group: 'additional', kind: 'toggle', label: 'International fee', short: 'international', sub: 'One-time · charged once', amount: INTL_FEE, included: false },
  { key: 'passthrough', group: 'additional', kind: 'toggle', label: 'Passthrough fee', short: 'passthrough', sub: 'One-time · charged once', amount: PASS_FEE, included: false },
];

/* Quantity rows carry a count × unit; everything else carries a flat amount. */
export const itemAmount   = (it) => (it.kind === 'quantity' ? it.unit * it.count : it.amount);
export const itemIncluded = (it) => (it.kind === 'quantity' ? it.count > 0 : !!it.included);

export const sumIncluded = (items) =>
  items.reduce((s, it) => s + (itemIncluded(it) ? itemAmount(it) : 0), 0);

/* Short names of the included items, for the page's "Covers …" summary. */
export const includedSummary = (items) =>
  items.filter(itemIncluded).map((it) =>
    it.kind === 'quantity' ? `${it.count} close${it.count > 1 ? 's' : ''}` : (it.short || it.label));
