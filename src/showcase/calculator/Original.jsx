import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
import { Badge, Button, Icon } from '../../components/index.jsx';
import { Sidebar } from '../../components/Shell.jsx';
import SetupModal from './SetupModal.jsx';
import CalculationsModal from './CalculationsModal.jsx';
import { FeedbackLink } from './feedback.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Seed data — Close #2 of Acme Capital · Series A.
   `closes: { idx: amount }` stores the *increment* committed in each close.
   Continental rolled $50k forward; Okafor upsized $25k; Bridgepoint + Tanaka
   are new in Close #2; Acme was Close #1 only.
   ────────────────────────────────────────────────────────────────────────── */

const SEED_INVESTORS = [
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

const INITIAL_STATE = {
  investors:        SEED_INVESTORS,
  sydMode:          'investors',
  holdback:         1_500,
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

function reducer(state, action) {
  switch (action.type) {
    case 'view':            return { ...state, view: action.value };
    case 'tab':             return { ...state, tab: action.value };
    case 'activeClose':     return { ...state, activeClose: action.value };
    case 'sydMode':         return { ...state, sydMode: action.value };
    case 'holdback':        return { ...state, holdback: action.value };
    case 'holdbackEdited':  return { ...state, holdbackEdited: action.value };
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
      const { international, passthrough, fixedAmount, multipleCloses } = action.answers;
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
function useHoldbackVariant() {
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

export default function CalculatorOriginal({
  onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav,
}) {
  const [phase, setPhase] = useState('lead'); // 'lead' | 'setup' | 'calc'
  const [setupInitial, setSetupInitial] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const holdbackVariant = useHoldbackVariant();

  const openSetup     = useCallback(() => { setSetupInitial(null); setPhase('setup'); }, []);
  const openCalc      = useCallback(() => setPhase('calc'), []);
  const close         = useCallback(() => setPhase('lead'), []);

  const onSetupSubmit = (answers) => {
    dispatch({ type: 'seedFromAnswers', answers });
    setPhase('calc');
  };

  // Re-open Setup from inside the calculator, preserving current answers.
  const reopenSetup = useCallback(() => {
    setSetupInitial({
      fixedAmount:    state.fixedAmount,
      multipleCloses: state.multipleCloses,
      international:  state.international,
      passthrough:    state.passthrough,
    });
    setPhase('setup');
  }, [state.fixedAmount, state.multipleCloses, state.international, state.passthrough]);

  const commit = useCallback(() => {
    setToast({ kind: 'positive', text: 'Scenario committed to deal.' });
    setPhase('lead');
  }, []);
  const discard = useCallback(() => {
    dispatch({ type: 'reset' });
    setToast({ kind: 'neutral', text: 'Scratchpad discarded.' });
    setPhase('lead');
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-surface)' }}>
      <Sidebar active="Lead" onNavigate={onNavigate}
        isMobile={isMobile} isOpen={mobileNavOpen} onClose={onCloseMobileNav} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'auto' }}>
        {/* Lead-style top bar — breadcrumbs and title */}
        <div style={{
          padding: isMobile ? '16px 16px 12px' : '20px 32px 16px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {isMobile ? (
              <button
                onClick={onToggleMobileNav}
                aria-label="Open navigation"
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 32, height: 32,
                  background: 'transparent', border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  color: 'var(--fg-default)', padding: 0, flex: '0 0 32px',
                }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            ) : null}
            <div className="sd-crumbs" style={{ flexWrap: 'wrap' }}>
              <span className="crumb">Lead</span>
              <Icon name="chev" size={14} className="sep" style={{ opacity: 0.5 }} />
              <span className="crumb">Closings</span>
              <Icon name="chev" size={14} className="sep" style={{ opacity: 0.5 }} />
              <span className="crumb">Acme Capital · Series A SPV</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                <h1 className={isMobile ? 't-h2' : 't-h1'} style={{ margin: 0, fontWeight: 600 }}>
                  Acme Capital · Series A SPV — Close #2
                </h1>
                <BetaPill />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <Badge variant="positive" dot>Open close</Badge>
                <span className="t-body-sm fg-muted">
                  Close #2 of 3 · Fundraising goal $1,000,000
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <FeedbackLink size="sm" />
              <Button variant="primary" icon="calc" onClick={openSetup}>
                Open Calculations
              </Button>
            </div>
          </div>
        </div>

        {/* Main content area — short banner + help drawer trigger */}
        <div style={{ flex: 1, padding: isMobile ? '20px 16px' : '24px 32px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 16px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
          }}>
            <p className="t-body-sm" style={{ margin: 0, color: 'var(--fg-default)', flex: 1 }}>
              The <strong>Calculations</strong> view opens as a full-screen modal —
              a scratchpad for shaping this close before you commit. Setup wizard preloads the calc;
              skip to configure it yourself.
            </p>
            <button
              onClick={() => setHelpOpen(true)}
              className="t-body-sm"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 10px', background: 'transparent',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--fg-muted)', cursor: 'pointer',
                flex: '0 0 auto',
              }}
              title="What to try in this prototype">
              <span>?</span>
              <span>How to test this</span>
            </button>
          </div>
        </div>
      </div>

      {helpOpen ? <HelpDrawer onClose={() => setHelpOpen(false)} isMobile={isMobile} /> : null}

      {phase === 'setup' ? (
        <SetupModal
          initial={setupInitial}
          isMobile={isMobile}
          onClose={close}
          onSkip={openCalc}
          onSubmit={onSetupSubmit}
        />
      ) : null}

      {phase === 'calc' ? (
        <CalculationsModal
          state={state}
          dispatch={dispatch}
          onClose={close}
          onCommit={commit}
          onDiscard={discard}
          onReopenSetup={reopenSetup}
          holdbackVariant={holdbackVariant}
          isMobile={isMobile}
        />
      ) : null}

      {toast ? <Toast toast={toast} /> : null}
    </div>
  );
}

/* ── Beta pill — softer than PROTOTYPE (info-bg / info-fg) ───────────────── */
function BetaPill() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '3px 8px', borderRadius: 'var(--radius-sm)',
      background: 'var(--info-bg)', color: 'var(--info-fg)',
      font: '600 var(--t-micro)/1 var(--font-body)',
      letterSpacing: '0.06em',
    }}>
      BETA
    </span>
  );
}

/* ── Help drawer — short list of "things to try" ─────────────────────────── */
function HelpDrawer({ onClose, isMobile }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 150,
        background: 'rgba(3, 37, 32, 0.32)',
        display: 'flex', justifyContent: 'flex-end',
      }}>
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: isMobile ? '100%' : 380,
          background: 'var(--bg-surface)',
          padding: isMobile ? '20px 20px 28px' : '24px 28px 28px',
          overflowY: 'auto',
          boxShadow: 'var(--elev-3)',
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <h3 className="t-h3" style={{ margin: 0, flex: 1 }}>How to test this prototype</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 28, height: 28, border: 0, background: 'transparent',
              cursor: 'pointer', color: 'var(--fg-muted)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <ol style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 10 }} className="t-body-sm">
          <li><strong>Open the wizard</strong> → answer the 4 setup questions, or skip.</li>
          <li>Try <strong>typing a new target</strong> in the hero (e.g. <code>500,000</code>) to trigger excess/shortfall banners.</li>
          <li><strong>Edit a row's</strong> Mgmt %, To Target Company, or Total — all values back-derive through the fee math.</li>
          <li><strong>Switch closes</strong> in the modal header to see upsize semantics on returning investors.</li>
          <li>On <strong>Fees</strong>, try the Sydecar selector (Deal Lead / Split / Investors) — Holdback rebalances.</li>
          <li><strong>Check rows</strong> to bulk-remove. The × on a row preserves it with strikethrough.</li>
          <li>Test the holdback variant by adding <code>?variant=no-holdback</code> to the URL.</li>
        </ol>
        <div className="t-caption fg-subtle" style={{ marginTop: 4 }}>
          Send reactions via the feedback button — the prototype is wired to a Typeform.
        </div>
      </aside>
    </div>
  );
}

/* ── Toast — minimal positive/neutral confirmation ───────────────────────── */
function Toast({ toast }) {
  const bg = toast.kind === 'positive' ? 'var(--positive-bg)' : 'var(--bg-surface-2)';
  const fg = toast.kind === 'positive' ? 'var(--positive-fg)' : 'var(--fg-default)';
  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 220,
      padding: '10px 14px',
      background: bg, color: fg,
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--elev-2)',
      font: '500 var(--t-body-sm)/1.3 var(--font-body)',
      maxWidth: 320,
    }}>
      {toast.text}
    </div>
  );
}
