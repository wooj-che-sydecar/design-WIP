import { useEffect, useRef, useState } from 'react';
import { Button, Icon } from '../../components/index.jsx';
import { fmt } from './math.js';
import { useCalculatorModel, recommendedHoldback, holdbackRationale } from './model.js';
import CalculatorScaffold from './CalculatorScaffold.jsx';
import {
  useModalChrome, CalcModalHeader,
  InvestorsTable, FeesBreakdown, HoldbackRecommendation, DealOptionsBar, SummaryLine,
  BottomSheet, useFlashDelta, DeltaChip,
} from './shared.jsx';

const SECTION_IDS = ['investors', 'reserve', 'fees'];

/* Highlight the section nearest the top of the scroll container. */
function useScrollSpy(rootRef, ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = ids.map(id => root.querySelector(`[data-section="${id}"]`)).filter(Boolean);
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.getAttribute('data-section')); });
    }, { root, rootMargin: '-15% 0px -75% 0px', threshold: 0 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [rootRef, ids]);
  return active;
}

/* ──────────────────────────────────────────────────────────────────────────
   Strategy C — "Single flow". No rail, no tabs: one scrolling column of
   steps (Setup → Investors → Reserve → Fees) with a pinned result bar that
   follows you like a cart total. Reserve is its own step so the
   recommendation can't be missed. Identical on mobile and desktop. (FB-2 by
   removing the axis entirely; FB-4 as a station you pass through.)
   ────────────────────────────────────────────────────────────────────────── */

function StepHead({ n, title, hint }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
      <span style={{
        width: 22, height: 22, flex: '0 0 22px', borderRadius: 999,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--brand-primary)', color: 'var(--brand-accent)',
        font: '600 12px/1 var(--font-body)', alignSelf: 'center',
      }}>
        {n}
      </span>
      <h3 className="t-h4" style={{ margin: 0, fontWeight: 600 }}>{title}</h3>
      {hint ? <span className="t-caption fg-subtle">{hint}</span> : null}
    </div>
  );
}

function ResultBar({ totals, isMobile, onCommit, onDiscard }) {
  const [open, setOpen] = useState(false);
  const toco = useFlashDelta(totals.totalEstToTarget);
  const bigNum = { font: '600 var(--t-h3)/1.1 var(--font-display)', fontVariantNumeric: 'tabular-nums' };
  return (
    <div style={{ flex: '0 0 auto' }}>
      <button
        onClick={() => setOpen(true)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: isMobile ? 16 : 28,
          padding: isMobile ? '12px 16px' : '14px 24px', cursor: 'pointer',
          background: 'var(--bg-surface-2)', border: 0, borderTop: '1px solid var(--border-default)',
          textAlign: 'left',
        }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span className="t-micro fg-muted">TO COMPANY</span>
          <span style={{
            ...bigNum, color: 'var(--brand-primary)',
            display: 'inline-block', padding: '0 4px', margin: '0 -4px', borderRadius: 'var(--radius-sm)',
            transition: 'background .3s ease', background: toco.flash ? 'var(--positive-bg)' : 'transparent',
          }}>
            {fmt(totals.totalEstToTarget)}
          </span>
        </div>
        {toco.flash ? <DeltaChip delta={toco.delta} /> : null}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span className="t-micro fg-muted">ALL-IN FEES</span>
          <span style={{ ...bigNum, color: 'var(--fg-default)' }}>{fmt(totals.allIn)}</span>
        </div>
        <span style={{ flex: 1 }} />
        <span className="t-caption fg-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          Breakdown
          <Icon name="chevD" size={16} style={{ transform: 'rotate(180deg)' }} />
        </span>
      </button>

      <BottomSheet open={open} onClose={() => setOpen(false)} isMobile={isMobile}>
        <div className="t-micro fg-muted" style={{ marginBottom: 6 }}>HOW THE TOTAL BREAKS DOWN</div>
        <SummaryLine label="Est. subscriptions" value={fmt(totals.totalSubsThis)} />
        <SummaryLine label="− Sydecar (investor)" value={fmt(totals.totalSydInvestor)} indent />
        <SummaryLine label="− Management fee" value={fmt(totals.totalMgmtThis)} indent />
        <hr className="sd-divider" style={{ margin: '8px 0' }} />
        <SummaryLine label="To company" value={fmt(totals.totalEstToTarget)} strong accent />
        <SummaryLine label="Reserve held (refundable)" value={fmt(totals.totalHoldback)} />
        <SummaryLine label="All-in fees" value={fmt(totals.allIn)} strong />
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 18 }}>
          <Button variant="secondary" onClick={onDiscard}>Discard</Button>
          <div style={{ flex: 1 }} />
          <Button variant="primary" onClick={onCommit}>Commit scenario</Button>
        </div>
      </BottomSheet>
    </div>
  );
}

function FlowCalc({ state, dispatch, onClose, onCommit, onDiscard, onReopenSetup, holdbackVariant, isMobile }) {
  useModalChrome(onClose);
  const [selected, setSelected] = useState({});
  const { visibleRows, totals } = useCalculatorModel(state, holdbackVariant);

  const scrollRef = useRef(null);
  const investorsRef = useRef(null);
  const reserveRef = useRef(null);
  const feesRef = useRef(null);
  const active = useScrollSpy(scrollRef, SECTION_IDS);
  const jump = (ref) => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const jumpBtn = (label, ref, id) => {
    const on = active === id;
    return (
      <button
        onClick={() => jump(ref)}
        style={{
          padding: '5px 12px', cursor: 'pointer', borderRadius: 'var(--radius-pill)',
          border: `1px solid ${on ? 'var(--brand-primary)' : 'var(--border-default)'}`,
          background: on ? 'var(--brand-primary)' : 'var(--bg-surface)',
          color: on ? 'var(--fg-inverse)' : 'var(--fg-muted)',
          font: '500 var(--t-caption)/1 var(--font-body)',
          transition: 'background .12s, color .12s, border-color .12s',
        }}>
        {label}
      </button>
    );
  };

  const card = { background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: isMobile ? '16px' : '20px' };

  return (
    <div role="dialog" aria-modal="true" style={{
      position: 'fixed', inset: 0, zIndex: 200, background: 'var(--bg-surface)',
      display: 'flex', flexDirection: 'column',
    }}>
      <CalcModalHeader
        state={state} dispatch={dispatch} label="C · FLOW"
        onClose={onClose} onCommit={onCommit} onDiscard={onDiscard} onReopenSetup={onReopenSetup} isMobile={isMobile} />

      <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
        {/* Mini-jump — sticky, scroll-spy highlights the active step */}
        <div style={{
          position: 'sticky', top: 0, zIndex: 5, display: 'flex', gap: 6, flexWrap: 'wrap',
          padding: isMobile ? '10px 16px' : '10px 24px', background: 'var(--bg-surface)',
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          {jumpBtn('Investors', investorsRef, 'investors')}
          {jumpBtn('Reserve', reserveRef, 'reserve')}
          {jumpBtn('Fees', feesRef, 'fees')}
        </div>

        <div style={{ maxWidth: 920, margin: '0 auto', padding: isMobile ? '20px 16px' : '24px' }}>
          {/* §1 Setup */}
          <section style={{ marginBottom: 28 }}>
            <StepHead n={1} title="Deal setup" hint="toggle what applies — guidance on the ?" />
            <DealOptionsBar state={state} dispatch={dispatch} isMobile={isMobile} />
          </section>

          {/* §2 Investors */}
          <section ref={investorsRef} data-section="investors" style={{ marginBottom: 28, scrollMarginTop: 56 }}>
            <StepHead n={2} title="Investors" hint={`${visibleRows.length} in ${state.activeClose === 'all' ? 'all closes' : `Close #${state.activeClose}`}`} />
            <InvestorsTable
              rows={visibleRows}
              activeClose={state.activeClose}
              updateInvestor={(id, key, value) => dispatch({ type: 'updateInvestor', id, key, value })}
              removeInvestor={(id) => dispatch({ type: 'removeInvestor', id })}
              addInvestor={() => dispatch({ type: 'addInvestor' })}
              bulkRemove={(ids) => dispatch({ type: 'bulkRemove', ids })}
              selected={selected} setSelected={setSelected}
              isMobile={isMobile} title={false}
            />
          </section>

          {/* §3 Reserve — its own step so the recommendation lands */}
          <section ref={reserveRef} data-section="reserve" style={{ marginBottom: 28, scrollMarginTop: 56 }}>
            <StepHead n={3} title="Expense reserve" hint="held for legal & admin · refundable" />
            <div style={card}>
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
          </section>

          {/* §4 Fees */}
          <section ref={feesRef} data-section="fees" style={{ marginBottom: 8, scrollMarginTop: 56 }}>
            <StepHead n={4} title="Fees" hint="auto-computed from your setup" />
            <div style={card}>
              <FeesBreakdown state={state} totals={totals} dispatch={dispatch}
                holdbackVariant={holdbackVariant} isMobile={isMobile} renderHoldback="static" />
            </div>
          </section>
        </div>
      </div>

      <ResultBar totals={totals} isMobile={isMobile} onCommit={onCommit} onDiscard={onDiscard} />
    </div>
  );
}

export default function CalculatorFlow(props) {
  return <CalculatorScaffold Calc={FlowCalc} skipSetup {...props} />;
}
