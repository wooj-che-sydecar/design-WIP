import { useState } from 'react';
import { fmt } from './math.js';
import { useCalculatorModel } from './model.js';
import CalculatorScaffold from './CalculatorScaffold.jsx';
import {
  useModalChrome, CalcModalHeader, CalcModalFooter, CalcTabs,
  InvestorsTable, FeesBreakdown, DealOptionsBar, StatTile,
} from './shared.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Strategy A — "Statement". Collapse the left/right axis into top→down: a
   summary band leads (To company is the biggest number on screen), the detail
   reads beneath it. The band stays put while the table scrolls. (FB-2 by
   removing the parallel rail; FB-3 at the page level.)
   ────────────────────────────────────────────────────────────────────────── */

function StatBand({ totals, isMobile, embedded }) {
  return (
    <div className="sd-stat-grid" style={{
      gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)',
      border: embedded ? 0 : '1px solid var(--border-subtle)',
      borderRadius: embedded ? 0 : 'var(--radius-lg)', overflow: 'hidden',
    }}>
      <StatTile label="TO COMPANY" value={fmt(totals.totalEstToTarget)} sub="what lands after fees" emphasize />
      <StatTile label="EST. SUBSCRIPTIONS" value={fmt(totals.totalSubsThis)} sub="total committed in" />
      <StatTile label="ALL-IN FEES" value={fmt(totals.allIn)} sub="net of referral credit" />
      <StatTile label="RESERVE HELD" value={fmt(totals.totalHoldback)} sub="refundable to LPs" />
    </div>
  );
}

function StatementCalc({ state, dispatch, onClose, onCommit, onDiscard, onReopenSetup, holdbackVariant, isMobile }) {
  useModalChrome(onClose);
  const [selected, setSelected] = useState({});
  const { visibleRows, totals } = useCalculatorModel(state, holdbackVariant);
  const tab = state.tab;

  return (
    <div role="dialog" aria-modal="true" style={{
      position: 'fixed', inset: 0, zIndex: 200, background: 'var(--bg-surface)',
      display: 'flex', flexDirection: 'column',
    }}>
      <CalcModalHeader
        state={state} dispatch={dispatch} label="A · STATEMENT"
        onClose={onClose} onCommit={onCommit} onDiscard={onDiscard} onReopenSetup={onReopenSetup} isMobile={isMobile} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: isMobile ? 'auto' : 'hidden' }}>
        {/* Headline region — one cohesive header: setup controls above, the
            summary band below, divided. Reads as a single deal header. */}
        <div style={{ flex: '0 0 auto', padding: isMobile ? '16px 16px 0' : '20px 24px 4px' }}>
          <div style={{
            border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)',
            overflow: 'hidden', background: 'var(--bg-surface)',
          }}>
            <div style={{ padding: isMobile ? '12px 14px' : '14px 18px' }}>
              <DealOptionsBar
                state={state} dispatch={dispatch} isMobile={isMobile}
                style={{ border: 0, borderRadius: 0, padding: 0, background: 'transparent' }} />
            </div>
            <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <StatBand totals={totals} isMobile={isMobile} embedded />
            </div>
          </div>
        </div>

        <CalcTabs tab={tab} onTab={(t) => dispatch({ type: 'tab', value: t })} investorCount={visibleRows.length} isMobile={isMobile} />

        {/* Detail — the rows that constitute the band */}
        <div style={{ flex: 1, overflow: isMobile ? 'visible' : 'auto', padding: isMobile ? '20px 16px' : '24px' }}>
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
              holdbackVariant={holdbackVariant} isMobile={isMobile} renderHoldback="full" />
          )}
        </div>
      </div>

      <CalcModalFooter isMobile={isMobile} />
    </div>
  );
}

export default function CalculatorStatement(props) {
  return <CalculatorScaffold Calc={StatementCalc} skipSetup {...props} />;
}
