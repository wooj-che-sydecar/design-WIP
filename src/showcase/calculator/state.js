import { useMemo } from 'react';
import { DEAL_TYPES } from './model.js';

/* ──────────────────────────────────────────────────────────────────────────
   Shared calculator state — reducer, seed, and the holdback variant hook.
   The baseline (Original) and all three strategies dispatch into one reducer,
   so there is a single source of truth for the scratchpad.

   Seed data — Close #2 of Acme Capital · Series A.
   `closes: { idx: amount }` stores the *increment* committed in each close.
   Continental rolled $50k forward; Okafor upsized $25k; Bridgepoint + Tanaka
   are new in Close #2; Acme was Close #1 only.
   ────────────────────────────────────────────────────────────────────────── */

export const SEED_INVESTORS = [
  { id: 'continental', name: 'Continental Family Office',
    closes: { 1: 50_000,  2: 50_000 },
    status: 'Funding complete', mgmtPct: 2, amountFunded: 100_000 },
  { id: 'acme',        name: 'Acme Capital Partners',
    closes: { 1: 100_000 },
    status: 'Funding complete', mgmtPct: 2, amountFunded: 100_000 },
  { id: 'okafor',      name: 'D. Okafor',
    closes: { 1: 100_000, 2: 25_000 },
    status: 'Needs to fund', mgmtPct: 2, amountFunded: 100_000 },
  { id: 'bridgepoint', name: 'Bridgepoint Group',
    closes: { 2: 50_000 },
    status: 'Invited', mgmtPct: 2, amountFunded: 0 },
  { id: 'tanaka',      name: 'M. Tanaka',
    closes: { 2: 25_000 },
    status: 'Draft', mgmtPct: 2, amountFunded: 0 },
];

export const INITIAL_STATE = {
  investors:        SEED_INVESTORS,
  sydMode:          'investors',
  dealType:         'standard',
  holdback:         DEAL_TYPES.standard.base, // bigger default than the old flat 1,500
  holdbackEdited:   false,
  international:    true,
  passthrough:      true,
  additionalCloses: 1,
  fundraisingGoal:  1_000_000,
  view:             'estimates',
  tab:              'Investors',
  activeClose:      2,
  fixedAmount:      0,
  userTarget:       null, // null = matches computed; number = user-typed target
  targetEdited:     false,
  multipleCloses:   true,
};

export function reducer(state, action) {
  switch (action.type) {
    case 'view':            return { ...state, view: action.value };
    case 'tab':             return { ...state, tab: action.value };
    case 'activeClose':     return { ...state, activeClose: action.value };
    case 'sydMode':         return { ...state, sydMode: action.value };
    case 'holdback':        return { ...state, holdback: action.value };
    case 'holdbackEdited':  return { ...state, holdbackEdited: action.value };

    /* On-canvas deal-option toggles (strategies). Additive — the baseline
       seeds these through `seedFromAnswers` instead. */
    case 'international':    return { ...state, international: action.value };
    case 'passthrough':     return { ...state, passthrough: action.value };
    case 'multipleCloses':  return { ...state, multipleCloses: action.value };
    case 'fixedAmount':     return { ...state, fixedAmount: action.value, targetEdited: true };

    case 'dealType':
      return {
        ...state,
        dealType: action.value,
        // keep the reserve synced to the deal-type base until the user edits it
        holdback: state.holdbackEdited
          ? state.holdback
          : (DEAL_TYPES[action.value]?.base ?? state.holdback),
      };

    case 'additionalCloses':
      return { ...state, additionalCloses: action.value, targetEdited: true };

    case 'userTarget':
      return { ...state, userTarget: action.value, targetEdited: true };

    case 'redistribute': {
      // Scale each active investor's current-close sub by (target / currentATR).
      const { ratio } = action;
      if (!Number.isFinite(ratio) || ratio <= 0) return state;
      const idx = state.activeClose;
      return {
        ...state, targetEdited: true, userTarget: null,
        investors: state.investors.map(i => {
          if (i.removed) return i;
          if (idx === 'all') {
            // Scale every close evenly.
            const scaled = {};
            for (const [k, v] of Object.entries(i.closes || {})) {
              scaled[k] = Math.round(v * ratio);
            }
            return { ...i, closes: scaled };
          }
          const current = i.closes?.[idx] || 0;
          if (current === 0) return i;
          return {
            ...i,
            closes: { ...i.closes, [idx]: Math.round(current * ratio) },
          };
        }),
      };
    }

    case 'updateInvestor': {
      const { id, key, value } = action;
      return {
        ...state, targetEdited: true,
        investors: state.investors.map(i => {
          if (i.id !== id) return i;
          if (key === 'subscription') {
            const idx = state.activeClose === 'all' ? 1 : state.activeClose;
            return { ...i, closes: { ...i.closes, [idx]: Math.max(0, value) } };
          }
          return { ...i, [key]: value };
        }),
      };
    }

    case 'removeInvestor':
      return {
        ...state, targetEdited: true,
        investors: state.investors.map(i =>
          i.id === action.id ? { ...i, removed: !i.removed } : i),
      };

    case 'bulkRemove':
      return {
        ...state, targetEdited: true,
        investors: state.investors.map(i =>
          action.ids.includes(i.id) ? { ...i, removed: true } : i),
      };

    case 'addInvestor': {
      const idx = state.activeClose === 'all' ? 1 : state.activeClose;
      return {
        ...state, targetEdited: true,
        investors: [
          ...state.investors,
          {
            id: 'new-' + Date.now(),
            name: '',
            status: 'Draft',
            closes: { [idx]: 0 },
            amountFunded: 0, mgmtPct: 2,
            isNew: true,
          },
        ],
      };
    }

    case 'seedFromAnswers': {
      const { international, passthrough, fixedAmount, multipleCloses, dealType } = action.answers;
      let investors = state.investors;
      // Fixed-amount nudges the lead row's current-close sub so the asset
      // total lands at the requested figure. Cheap but makes the wizard land.
      if (fixedAmount && fixedAmount > 0) {
        const idx = state.activeClose === 'all' ? 1 : state.activeClose;
        const lead = investors[0];
        if (lead) {
          const others = investors.slice(1).filter(i => !i.removed);
          const othersAsset = others.reduce((s, i) => {
            const sub = i.closes?.[idx] || 0;
            const syd = sub * 0.02;
            const mgmt = sub * (i.mgmtPct / 100);
            return s + (sub - syd - mgmt);
          }, 0);
          const need = Math.max(0, fixedAmount - othersAsset);
          const sub = need / (1 - 0.02 - (lead.mgmtPct / 100));
          investors = investors.map((i, n) =>
            n === 0
              ? { ...i, closes: { ...i.closes, [idx]: Math.round(sub) } }
              : i);
        }
      }
      return {
        ...state,
        international, passthrough,
        multipleCloses: multipleCloses ?? state.multipleCloses,
        dealType: dealType ?? state.dealType,
        fixedAmount: fixedAmount || 0,
        investors,
      };
    }

    case 'reset':
      return {
        ...INITIAL_STATE,
        view: state.view,
        tab: state.tab,
        activeClose: state.activeClose,
        fixedAmount: state.fixedAmount,
      };

    default: return state;
  }
}

/* Detect ?variant=no-holdback once on mount. Lets the PM run a side-by-side
   customer test of the Expense Holdback without two prototypes. */
export function useHoldbackVariant() {
  return useMemo(() => {
    if (typeof window === 'undefined') return 'default';
    const hash = window.location.hash || '';
    const q = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
    const variant = new URLSearchParams(q).get('variant');
    const v = variant === 'no-holdback' ? 'no-holdback' : 'default';
    // eslint-disable-next-line no-console
    console.info('[calculator] holdback variant:', v);
    return v;
  }, []);
}
