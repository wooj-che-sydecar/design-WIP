/* ──────────────────────────────────────────────────────────────────────────
   Pure calculation helpers for the Estimates Calculator showcase.
   No React, no state — just numbers in, numbers out. Keeps the modal code
   readable and makes the back-derivation math obvious in one place.
   ────────────────────────────────────────────────────────────────────────── */

export const SYD_RATE = 0.02;
export const SYD_MIN  = 4_500;
export const SYD_MAX  = 12_500;
export const INTL_FEE = 1_000;
export const PASS_FEE = 1_000;
export const PER_CLOSE_FEE = 3_000;
export const REFERRAL_CREDIT = 3_500;

export const fmt = (n) =>
  (n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');

export const fmtSigned = (n) =>
  (n > 0 ? '+' : n < 0 ? '-' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');

export const pctText = (x) => `${(x * 100).toFixed(2).replace(/\.?0+$/, '')}%`;

export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

/* Total Sydecar Fee at the deal level — 2% × subscriptions, clamped. */
export function clampSyd(totalSubs) {
  if (totalSubs <= 0) return 0;
  return clamp(totalSubs * SYD_RATE, SYD_MIN, SYD_MAX);
}

/* Per-mode split of the total Sydecar fee between investors and the deal lead.
   `investorBorne` is what gets pro-rata'd across investors; `dealLeadBorne`
   gets folded into the expense holdback. */
export function sydForMode(totalSubs, mode) {
  const full = clampSyd(totalSubs);
  if (mode === 'dealLead') return { investorBorne: 0, dealLeadBorne: full, full };
  if (mode === 'split')    return { investorBorne: full / 2, dealLeadBorne: full / 2, full };
  return { investorBorne: full, dealLeadBorne: 0, full };
}

/* One investor's Sydecar fee — pro-rata of the investor-borne portion. */
export function perInvestorSyd(investorSubs, totalSubs, mode) {
  if (totalSubs <= 0) return 0;
  const { investorBorne } = sydForMode(totalSubs, mode);
  return investorBorne * (investorSubs / totalSubs);
}

/* Back-derive subscription from a target "Est. to Asset" amount.
   asset = sub − sydPerInvestor − mgmtFee
        = sub − (sub × sydRate) − (sub × mgmtPct)
        = sub × (1 − sydRate − mgmtPct)
   ⇒ sub = asset / (1 − sydRate − mgmtPct)
   `sydRate` here is the effective rate this investor pays — pre-clamp at the
   row level — which is fine for the scratchpad math. */
export function deriveSubFromAsset(asset, sydRate, mgmtPct) {
  const denom = 1 - sydRate - mgmtPct;
  if (denom <= 0) return asset;
  return asset / denom;
}

/* ── Multi-close helpers ─────────────────────────────────────────────────
   Each investor stores `closes: { 1: n, 2: n }` — the *increment* committed
   per close. Cumulative subscription is the sum through a given close index.
   ────────────────────────────────────────────────────────────────────────── */

export const ALL_CLOSES = 'all';
export const CLOSE_INDICES = [1, 2, 3];

export function subInClose(closes, closeIdx) {
  if (closeIdx === ALL_CLOSES) return totalSub(closes);
  return closes?.[closeIdx] || 0;
}

export function priorSubBefore(closes, closeIdx) {
  if (closeIdx === ALL_CLOSES) return 0;
  return Object.entries(closes || {})
    .filter(([k]) => Number(k) < closeIdx)
    .reduce((s, [, v]) => s + v, 0);
}

export function cumulativeThrough(closes, closeIdx) {
  if (closeIdx === ALL_CLOSES) return totalSub(closes);
  return Object.entries(closes || {})
    .filter(([k]) => Number(k) <= closeIdx)
    .reduce((s, [, v]) => s + v, 0);
}

export function totalSub(closes) {
  return Object.values(closes || {}).reduce((s, v) => s + v, 0);
}

/* Did this investor appear in any prior close? Used to decide whether their
   current-close commitment is an upsize or a fresh entry. */
export function hasPriorParticipation(closes, closeIdx) {
  return priorSubBefore(closes, closeIdx) > 0;
}
