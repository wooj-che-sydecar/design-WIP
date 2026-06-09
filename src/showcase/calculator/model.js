import { useMemo } from 'react';
import {
  INTL_FEE, PASS_FEE, PER_CLOSE_FEE, REFERRAL_CREDIT, ALL_CLOSES,
  sydForMode, perInvestorSyd, subInClose, priorSubBefore, cumulativeThrough,
  fmt,
} from './math.js';

/* ──────────────────────────────────────────────────────────────────────────
   Shared model for the calculator strategies (A · Statement, B · Result panel,
   C · Single flow). One selector, one recommendation engine — so the three
   layouts never fork the fee math.
   ────────────────────────────────────────────────────────────────────────── */

/* Deal-type reserve baselines. Fund-of-funds run more deals and incur more
   legal/admin spend, so they default to a larger reserve (per Dan's note). */
export const DEAL_TYPES = {
  standard:    { label: 'Standard SPV',  base: 2_500 },
  fundOfFunds: { label: 'Fund of funds', base: 7_500 },
  realEstate:  { label: 'Real estate',   base: 5_000 },
};

/* Recommended expense holdback: deal-type base + a size bump that scales with
   the raise, rounded to the nearest $500. Pure — number in, number out. */
export function recommendedHoldback(state, totals) {
  const base = DEAL_TYPES[state.dealType]?.base ?? DEAL_TYPES.standard.base;
  const subs = totals?.totalSubsThis ?? 0;
  const bump = Math.min(5_000, Math.max(0, subs - 500_000) / 250_000 * 1_000);
  return Math.round((base + bump) / 500) * 500;
}

/* Social-proof sentence that frames the reserve as a norm, not a fee. */
export function holdbackRationale(state, totals) {
  const label = DEAL_TYPES[state.dealType]?.label ?? 'SPV';
  return `${label} deals this size typically reserve ${fmt(recommendedHoldback(state, totals))} for legal & admin.`;
}

/* The one selector every strategy shares. Mirrors the baseline modal's useMemo
   and adds a few derived fields (sydSplit, holdback totals) the summaries need. */
export function useCalculatorModel(state, holdbackVariant) {
  const {
    investors, activeClose, sydMode, holdback,
    international, passthrough, additionalCloses,
  } = state;
  return useMemo(() => {
    const active = investors.filter(i => !i.removed);
    const enriched = active.map(i => {
      const thisClose = subInClose(i.closes, activeClose);
      const prior = priorSubBefore(i.closes, activeClose);
      const cumulative = cumulativeThrough(i.closes, activeClose);
      const mgmtFeeThis = thisClose * (i.mgmtPct / 100);
      const mgmtFeeCum = cumulative * (i.mgmtPct / 100);
      return { ...i, thisClose, prior, cumulative, mgmtFeeThis, mgmtFeeCum };
    });
    const filtered = activeClose === ALL_CLOSES
      ? enriched.filter(r => r.cumulative > 0 || r.isNew)
      : enriched.filter(r => r.closes?.[activeClose] != null || r.isNew);

    const totalSubsThis = filtered.reduce((s, r) => s + r.thisClose, 0);
    const totalMgmtThis = filtered.reduce((s, r) => s + r.mgmtFeeThis, 0);
    const sydSplit = sydForMode(totalSubsThis, sydMode);
    const withSyd = filtered.map(r => {
      const syd = perInvestorSyd(r.thisClose, totalSubsThis, sydMode);
      const asset = r.thisClose - syd - r.mgmtFeeThis;
      return { ...r, syd, asset };
    });
    const totalAmountFunded = filtered.reduce((s, r) => s + r.amountFunded, 0);
    const totalEstToTarget = withSyd.reduce((s, r) => s + r.asset, 0);
    const intl = international ? -INTL_FEE : 0;
    const pass = passthrough ? -PASS_FEE : 0;
    const extraCloses = Math.max(0, additionalCloses - 1) * PER_CLOSE_FEE;
    const effectiveHoldback = holdbackVariant === 'no-holdback' ? 0 : holdback;
    const totalHoldback = effectiveHoldback + sydSplit.dealLeadBorne;
    const allIn =
      -totalMgmtThis - sydSplit.investorBorne + intl + pass
      - totalHoldback - extraCloses + REFERRAL_CREDIT;
    return {
      visibleRows: withSyd,
      totals: {
        totalSubsThis, totalMgmtThis,
        totalSydInvestor: sydSplit.investorBorne,
        totalAmountFunded, totalEstToTarget, allIn,
        sydSplit, effectiveHoldback, totalHoldback,
      },
    };
  }, [investors, activeClose, sydMode, holdback, international, passthrough, additionalCloses, holdbackVariant]);
}
