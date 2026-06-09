import { useState } from 'react';
import { Icon } from '../../components/index.jsx';
import { fmt } from './math.js';
import { useCalculatorModel, DEAL_TYPES, recommendedHoldback, holdbackRationale } from './model.js';
import CalculatorScaffold from './CalculatorScaffold.jsx';
import {
  useModalChrome, CalcModalHeader, CalcModalFooter, CalcTabs,
  InvestorsTable, FeesBreakdown, HoldbackRecommendation, DealOptionsBar, SummaryLine,
  useFlashDelta, DeltaChip,
} from './shared.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Strategy B — "Result panel". Keep the two-pane, but reframe it: the left is
   the OUTCOME ("What lands at the company"), the right is the INPUTS you edit.
   The holdback recommendation lives in the result card so the "reserve more"
   nudge sits in the primary sightline. (FB-2 via relabel; smallest delta.)
   ────────────────────────────────────────────────────────────────────────── */

function OptionsSummary({ state }) {
  const bits = [
    DEAL_TYPES[state.dealType]?.label,
    state.multipleCloses ? 'Multi-close' : 'Single close',
    state.international ? 'Intl' : null,
    state.passthrough ? 'Passthrough' : null,
  ].filter(Boolean);
  return <span className="t-caption fg-subtle">{bits.join(' · ')}</span>;
}

function ResultCalc({ state, dispatch, onClose, onCommit, onDiscard, onReopenSetup, holdbackVariant, isMobile }) {
  useModalChrome(onClose);
  const [selected, setSelected] = useState({});
  const [optsOpen, setOptsOpen] = useState(false);
  const { visibleRows, totals } = useCalculatorModel(state, holdbackVariant);
  const tab = state.tab;
  const toco = useFlashDelta(totals.totalEstToTarget);
  const allin = useFlashDelta(totals.allIn);

  const card = (
    <aside style={{
      flex: isMobile ? '0 0 auto' : '0 0 360px',
      padding: isMobile ? '16px' : '24px',
      borderRight: isMobile ? 0 : '1px solid var(--border-subtle)',
      borderBottom: isMobile ? '1px solid var(--border-subtle)' : 0,
      overflow: isMobile ? 'visible' : 'auto', background: 'var(--bg-surface-2)',
    }}>
      <div className="sd-card sd-card-elev" style={{ padding: 0, position: isMobile ? 'static' : 'sticky', top: 0 }}>
        {/* Card header — brand-accent rule marks this as the answer */}
        <div style={{ borderTop: '3px solid var(--brand-accent)', padding: '16px 18px 0' }}>
          <div className="t-micro fg-muted">DEAL RESULT</div>
          <div className="t-body-sm fg-muted" style={{ marginTop: 4 }}>What lands at the company</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
            <span style={{
              font: '600 var(--t-display)/1.05 var(--font-display)', letterSpacing: '-0.01em',
              color: 'var(--brand-primary)', fontVariantNumeric: 'tabular-nums',
              display: 'inline-block', padding: '0 6px', margin: '0 -6px', borderRadius: 'var(--radius-sm)',
              transition: 'background .3s ease', background: toco.flash ? 'var(--positive-bg)' : 'transparent',
            }}>
              {fmt(totals.totalEstToTarget)}
            </span>
            {toco.flash ? <DeltaChip delta={toco.delta} /> : null}
          </div>
        </div>

        {/* Total → components, mirroring the row breakdown */}
        <div style={{ padding: '12px 18px' }}>
          <SummaryLine label="Est. subscriptions" value={fmt(totals.totalSubsThis)} />
          <SummaryLine label="− Sydecar (investor)" value={fmt(totals.totalSydInvestor)} indent />
          <SummaryLine label="− Management fee" value={fmt(totals.totalMgmtThis)} indent />
          <hr className="sd-divider" style={{ margin: '8px 0' }} />
          <SummaryLine label="To company" value={fmt(totals.totalEstToTarget)} strong accent />
        </div>

        {/* Holdback recommendation — editor lives here for this strategy */}
        <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <span className="t-body-sm" style={{ fontWeight: 600 }}>Expense reserve</span>
          </div>
          <HoldbackRecommendation
            value={state.holdback}
            recommended={recommendedHoldback(state, totals)}
            rationale={holdbackRationale(state, totals)}
            onChange={(v) => dispatch({ type: 'holdback', value: v })}
            onEdited={(v) => dispatch({ type: 'holdbackEdited', value: v })}
            dealLeadBorne={totals.sydSplit.dealLeadBorne}
            subs={totals.totalSubsThis}
            isMobile={isMobile}
          />
        </div>

        {/* All-in + deal options */}
        <div style={{ padding: '14px 18px', borderTop: '1px solid var(--border-subtle)' }}>
          <SummaryLine label="All-in fees" value={fmt(totals.allIn)} strong
            flash={allin.flash} after={allin.flash ? <DeltaChip delta={allin.delta} /> : null} />
          <button
            onClick={() => setOptsOpen(o => !o)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, width: '100%',
              marginTop: 8, padding: '6px 0', background: 'transparent', border: 0,
              color: 'var(--fg-muted)', cursor: 'pointer', font: '500 var(--t-caption)/1 var(--font-body)',
            }}>
            <span>Deal options</span>
            {!optsOpen ? <OptionsSummary state={state} /> : null}
            <span style={{ flex: 1 }} />
            <Icon name="chevD" size={14} style={{ transform: optsOpen ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} />
          </button>
          {optsOpen ? (
            <div style={{ marginTop: 10 }}>
              <DealOptionsBar state={state} dispatch={dispatch} isMobile={isMobile} style={{ border: 0, padding: 0, background: 'transparent' }} />
            </div>
          ) : null}
        </div>
      </div>
    </aside>
  );

  const inputs = (
    <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: isMobile ? 'visible' : 'auto' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: isMobile ? '12px 16px 0' : '16px 24px 0',
      }}>
        <Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', transform: 'rotate(180deg)' }} />
        <span className="t-body-sm fg-muted">
          <strong style={{ color: 'var(--fg-default)' }}>Inputs</strong> — edit any value and the result updates live
        </span>
      </div>
      <CalcTabs tab={tab} onTab={(t) => dispatch({ type: 'tab', value: t })} investorCount={visibleRows.length} isMobile={isMobile} />
      <div style={{ padding: isMobile ? '20px 16px' : '24px' }}>
        {tab === 'Investors' ? (
          <InvestorsTable
            rows={visibleRows}
            activeClose={state.activeClose}
            updateInvestor={(id, key, value) => dispatch({ type: 'updateInvestor', id, key, value })}
            removeInvestor={(id) => dispatch({ type: 'removeInvestor', id })}
            addInvestor={() => dispatch({ type: 'addInvestor' })}
            bulkRemove={(ids) => dispatch({ type: 'bulkRemove', ids })}
            selected={selected} setSelected={setSelected}
            isMobile={isMobile}
          />
        ) : (
          <FeesBreakdown state={state} totals={totals} dispatch={dispatch}
            holdbackVariant={holdbackVariant} isMobile={isMobile} renderHoldback="static" />
        )}
      </div>
    </main>
  );

  return (
    <div role="dialog" aria-modal="true" style={{
      position: 'fixed', inset: 0, zIndex: 200, background: 'var(--bg-surface)',
      display: 'flex', flexDirection: 'column',
    }}>
      <CalcModalHeader
        state={state} dispatch={dispatch} label="B · RESULT"
        onClose={onClose} onCommit={onCommit} onDiscard={onDiscard} onReopenSetup={onReopenSetup} isMobile={isMobile} />
      <div style={{
        flex: 1, display: 'flex', minHeight: 0,
        flexDirection: isMobile ? 'column' : 'row', overflow: isMobile ? 'auto' : 'hidden',
      }}>
        {card}
        {inputs}
      </div>
      <CalcModalFooter isMobile={isMobile} />
    </div>
  );
}

export default function CalculatorResult(props) {
  return <CalculatorScaffold Calc={ResultCalc} skipSetup {...props} />;
}
