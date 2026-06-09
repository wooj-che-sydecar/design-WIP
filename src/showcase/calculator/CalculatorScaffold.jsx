import { useCallback, useEffect, useReducer, useState } from 'react';
import { Badge, Button, Icon } from '../../components/index.jsx';
import { Sidebar } from '../../components/Shell.jsx';
import SetupModal from './SetupModal.jsx';
import { FeedbackLink } from './feedback.jsx';
import { INITIAL_STATE, reducer, useHoldbackVariant } from './state.js';

/* ──────────────────────────────────────────────────────────────────────────
   CalculatorScaffold — the Lead page + phase/toast/setup that every calculator
   iteration shares. The only thing that varies between iterations is the
   `Calc` component (the Calculations modal layout). `skipSetup` opens straight
   into the calc for the strategies that surface setup as on-canvas toggles.
   ────────────────────────────────────────────────────────────────────────── */

export default function CalculatorScaffold({
  Calc, skipSetup = false,
  onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav,
}) {
  const [phase, setPhase] = useState('lead'); // 'lead' | 'setup' | 'calc'
  const [setupInitial, setSetupInitial] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const holdbackVariant = useHoldbackVariant();

  const openSetup = useCallback(() => { setSetupInitial(null); setPhase('setup'); }, []);
  const openCalc  = useCallback(() => setPhase('calc'), []);
  const close     = useCallback(() => setPhase('lead'), []);
  const openPrimary = skipSetup ? openCalc : openSetup;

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
          borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-surface)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {isMobile ? (
              <button
                onClick={onToggleMobileNav}
                aria-label="Open navigation"
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 32, height: 32, background: 'transparent',
                  border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
                  cursor: 'pointer', color: 'var(--fg-default)', padding: 0, flex: '0 0 32px',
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
                <span className="t-body-sm fg-muted">Close #2 of 3 · Fundraising goal $1,000,000</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <FeedbackLink size="sm" />
              <Button variant="primary" icon="calc" onClick={openPrimary}>Open Calculations</Button>
            </div>
          </div>
        </div>

        {/* Main content area — short banner + help drawer trigger */}
        <div style={{ flex: 1, padding: isMobile ? '20px 16px' : '24px 32px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
            background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
          }}>
            <p className="t-body-sm" style={{ margin: 0, color: 'var(--fg-default)', flex: 1 }}>
              The <strong>Calculations</strong> view opens as a full-screen modal —
              a scratchpad for shaping this close before you commit.
              {skipSetup ? ' Deal options live right on the canvas.' : ' Setup wizard preloads the calc; skip to configure it yourself.'}
            </p>
            <button
              onClick={() => setHelpOpen(true)}
              className="t-body-sm"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 10px', background: 'transparent',
                border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
                color: 'var(--fg-muted)', cursor: 'pointer', flex: '0 0 auto',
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
        <Calc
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
      display: 'inline-flex', alignItems: 'center', padding: '3px 8px',
      borderRadius: 'var(--radius-sm)', background: 'var(--info-bg)', color: 'var(--info-fg)',
      font: '600 var(--t-micro)/1 var(--font-body)', letterSpacing: '0.06em',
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
        background: 'rgba(3, 37, 32, 0.32)', display: 'flex', justifyContent: 'flex-end',
      }}>
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: isMobile ? '100%' : 380, background: 'var(--bg-surface)',
          padding: isMobile ? '20px 20px 28px' : '24px 28px 28px',
          overflowY: 'auto', boxShadow: 'var(--elev-3)',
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
          <li>Switch iterations with the <strong>pill bar</strong> (top-left) to compare the three layouts.</li>
          <li>Adjust <strong>Deal type</strong> in the options bar and watch the recommended reserve change.</li>
          <li>Edit a row's <strong>Mgmt %</strong>, <strong>To Company</strong>, or <strong>Total</strong> — values back-derive through the fee math.</li>
          <li><strong>Switch closes</strong> to see upsize semantics on returning investors.</li>
          <li>On <strong>Fees</strong>, try the Sydecar selector (Deal Lead / Split / Investors).</li>
          <li>Try setting the <strong>expense reserve to $0</strong> — you'll get a recommendation prompt.</li>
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
      position: 'fixed', bottom: 24, right: 24, zIndex: 220, padding: '10px 14px',
      background: bg, color: fg, borderRadius: 'var(--radius-md)', boxShadow: 'var(--elev-2)',
      font: '500 var(--t-body-sm)/1.3 var(--font-body)', maxWidth: 320,
    }}>
      {toast.text}
    </div>
  );
}
