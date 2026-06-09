import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Checkbox, Icon, Select, Switch } from '../../components/index.jsx';
import {
  SYD_RATE, INTL_FEE, PASS_FEE, PER_CLOSE_FEE, REFERRAL_CREDIT,
  ALL_CLOSES, deriveSubFromAsset, fmt, fmtSigned, pctText,
} from './math.js';
import {
  TableMoney, TableRate, NameField, MoneyField,
  SydecarModeSelector, EstActualsToggle, CloseSwitcher, CountPill,
  th, td, stepBtn,
} from './atoms.jsx';
import { DEAL_TYPES, recommendedHoldback, holdbackRationale } from './model.js';
import { FeedbackLink } from './feedback.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Shared composites for the three calculator strategies. The merged investor
   table (FB-1/FB-3), the holdback recommendation (FB-4), the on-canvas deal
   options (FB-5), and the modal chrome all live here once — the strategies
   only differ in how they arrange the summary relative to the detail (FB-2).
   ────────────────────────────────────────────────────────────────────────── */

const STATUS_BADGE = {
  'Funding complete': 'positive',
  'Needs to fund':    'warning',
  'Invited':          'info',
  'Draft':            'neutral',
};

function priorCloseLabel(closes, activeClose) {
  const idxs = Object.keys(closes || {})
    .map(Number).filter(n => n < activeClose).sort((a, b) => a - b);
  if (idxs.length === 0) return '';
  return idxs.map(n => `Close #${n}`).join(', ');
}

/* ── Feedback primitives (UX enhancements) ───────────────────────────────── */

/* Flash + delta when a number changes — makes the input→output link visible. */
export function useFlashDelta(value) {
  const [d, setD] = useState({ flash: false, delta: 0 });
  const prev = useRef(value);
  useEffect(() => {
    if (prev.current !== value) {
      const delta = value - prev.current;
      prev.current = value;
      setD({ flash: true, delta });
      const t = setTimeout(() => setD(s => ({ ...s, flash: false })), 800);
      return () => clearTimeout(t);
    }
  }, [value]);
  return d;
}

export function DeltaChip({ delta }) {
  if (!delta) return null;
  const up = delta > 0;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 7px',
      borderRadius: 'var(--radius-pill)', verticalAlign: 'middle',
      font: '600 var(--t-micro)/1 var(--font-body)', fontVariantNumeric: 'tabular-nums',
      background: up ? 'var(--positive-bg)' : 'var(--warning-bg)',
      color: up ? 'var(--positive-fg)' : 'var(--warning-fg)',
    }}>
      {up ? '▲' : '▼'} {fmt(Math.abs(delta))}
    </span>
  );
}

/* Slim coverage bar — reserve vs the recommended amount, at a glance. */
export function CoverageMeter({ value, recommended }) {
  const pct = recommended > 0 ? Math.min(1, value / recommended) : 1;
  const covered = value >= recommended;
  return (
    <div style={{ height: 6, background: 'var(--bg-sunken)', borderRadius: 999, overflow: 'hidden' }}>
      <div style={{
        width: `${pct * 100}%`, height: '100%', borderRadius: 999, transition: 'width .2s ease',
        background: covered ? 'var(--positive-fg)' : 'var(--warning-fg)',
      }} />
    </div>
  );
}

/* Mobile-native bottom sheet — scrim + slide-up panel with a grab handle. */
export function BottomSheet({ open, onClose, children, isMobile }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 230, background: 'rgba(3, 37, 32, 0.32)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: isMobile ? '100%' : 560, background: 'var(--bg-surface)',
          borderTopLeftRadius: 'var(--radius-2xl)', borderTopRightRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--elev-4)', padding: isMobile ? '8px 16px 20px' : '8px 24px 22px',
          maxHeight: '72vh', overflow: 'auto',
        }}>
        <div style={{ width: 36, height: 4, borderRadius: 999, background: 'var(--border-strong)', margin: '6px auto 14px' }} />
        {children}
      </div>
    </div>
  );
}

/* ── Summary primitives ──────────────────────────────────────────────────── */

/* Big stat tile (used by the Statement band and the Result card). The "total"
   tile is emphasized so it reads as the answer, the rest as its constituents. */
export function StatTile({ label, value, sub, emphasize, onClick, compact }) {
  return (
    <div
      className="sd-stat"
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        background: emphasize ? 'var(--bg-surface-2)' : 'var(--bg-surface)',
        boxShadow: emphasize ? 'inset 3px 0 0 var(--brand-primary)' : 'none',
        padding: compact ? '12px 16px' : undefined,
      }}>
      <span className="sd-stat-label">{label}</span>
      <span
        className="sd-stat-value"
        style={{
          color: emphasize ? 'var(--brand-primary)' : 'var(--fg-default)',
          fontSize: compact ? 'var(--t-h3)' : undefined,
        }}>
        {value}
      </span>
      {sub ? <span className="sd-stat-sub">{sub}</span> : null}
    </div>
  );
}

/* Compact label/value line for the breakdown inside the Result card. */
export function SummaryLine({ label, value, indent, strong, accent, sub, flash, after }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '5px 0' }}>
      <span
        className={strong ? 't-body-sm' : 't-caption'}
        style={{
          paddingLeft: indent ? 14 : 0,
          color: strong ? 'var(--fg-default)' : 'var(--fg-muted)',
          fontWeight: strong ? 600 : 500,
        }}>
        {label}
      </span>
      {sub ? <span className="t-caption fg-subtle">{sub}</span> : null}
      <span style={{ flex: 1 }} />
      {after}
      <span style={{
        fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
        display: 'inline-block', padding: '1px 4px', borderRadius: 'var(--radius-sm)',
        transition: 'background .3s ease', background: flash ? 'var(--positive-bg)' : 'transparent',
        font: `${strong ? 600 : 500} ${strong ? 'var(--t-body)' : 'var(--t-body-sm)'}/1.2 var(--font-body)`,
        color: accent ? 'var(--brand-primary)' : 'var(--fg-default)',
      }}>
        {value}
      </span>
    </div>
  );
}

/* ── Info popover dot — replaces the wizard's prose with on-demand guidance ── */
export function InfoDot({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-label="More info"
        style={{
          width: 16, height: 16, borderRadius: 999, padding: 0,
          border: '1px solid var(--border-default)', background: 'transparent',
          color: 'var(--fg-muted)', cursor: 'pointer',
          font: '600 10px/1 var(--font-body)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
        ?
      </button>
      {open ? (
        <>
          <span onClick={() => setOpen(false)} style={{ position: 'fixed', inset: 0, zIndex: 30 }} />
          <span role="tooltip" style={{
            position: 'absolute', top: '135%', left: 0, zIndex: 31, width: 230,
            padding: '8px 10px', background: 'var(--bg-surface)',
            border: '1px solid var(--border-default)', borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--elev-2)', color: 'var(--fg-muted)',
            font: '400 var(--t-caption)/1.45 var(--font-body)',
          }}>
            {text}
          </span>
        </>
      ) : null}
    </span>
  );
}

/* ── Deal options bar (FB-5) — the four wizard questions as on-canvas toggles
   with optional guidance, so leads can operate with or without the guidance. ─ */
function Opt({ label, info, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        <span className="t-micro fg-muted">{label}</span>
        {info ? <InfoDot text={info} /> : null}
      </span>
      {children}
    </div>
  );
}

export function DealOptionsBar({ state, dispatch, isMobile, style }) {
  const set = (type, value) => dispatch({ type, value });
  const [showFixed, setShowFixed] = useState(state.fixedAmount > 0);
  const Divider = () => isMobile ? null : (
    <div style={{ width: 1, alignSelf: 'stretch', background: 'var(--border-subtle)' }} />
  );
  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', gap: isMobile ? 18 : 22,
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: isMobile ? 'stretch' : 'flex-end',
      padding: '14px 16px', border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)', background: 'var(--bg-surface)', ...style,
    }}>
      <Opt label="Deal type" info="Fund-of-funds and real-estate deals usually carry more legal & admin cost — we recommend a larger reserve for them.">
        <Select
          underline
          value={state.dealType}
          onChange={(e) => set('dealType', e.target.value)}
          options={Object.entries(DEAL_TYPES).map(([k, v]) => ({ value: k, label: v.label }))}
          style={{ minWidth: 168 }}
        />
      </Opt>

      <Divider />

      {/* Binary options as light switches, grouped under one label */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="t-micro fg-muted">APPLIES TO THIS DEAL</span>
          <InfoDot text="Multiple closes adds $3,000 per extra close. International and passthrough are flat $1,000 fees for non-US or fund-through structures." />
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: isMobile ? 14 : 20 }}>
          <Switch label="Multiple closes" checked={state.multipleCloses} onChange={(v) => set('multipleCloses', v)} />
          <Switch label="International fee" checked={state.international} onChange={(v) => set('international', v)} />
          <Switch label="Passthrough fee" checked={state.passthrough} onChange={(v) => set('passthrough', v)} />
        </div>
      </div>

      <Divider />

      <Opt label="Fixed amount to company" info="Set if a specific amount must land at the target company. Otherwise it floats with subscriptions.">
        {showFixed ? (
          <MoneyField value={state.fixedAmount} onChange={(v) => set('fixedAmount', v)} placeholder="e.g. 300,000" />
        ) : (
          <button
            onClick={() => setShowFixed(true)}
            style={{
              background: 'transparent', border: 0, padding: '6px 0', cursor: 'pointer',
              color: 'var(--fg-default)', font: '500 var(--t-body-sm)/1 var(--font-body)',
              textDecoration: 'underline', textUnderlineOffset: 3, textAlign: 'left',
            }}>
            + Set a fixed amount
          </button>
        )}
      </Opt>
    </div>
  );
}

/* ── Investors table (FB-1 + FB-3) ────────────────────────────────────────
   Order: ☐ · Investor · Status · TOTAL (emphasized) · FEES (Sydecar + Mgmt,
   merged) · TO COMPANY. The total leads; everything right of it is what
   constitutes it. ─────────────────────────────────────────────────────────── */

function FeeMini({ label, amount, dim }) {
  return (
    <span style={{ display: 'flex', alignItems: 'baseline', gap: 6, justifyContent: 'flex-end' }}>
      <span className="t-micro fg-subtle">{label}</span>
      <span className="t-caption fg-muted" style={{ fontVariantNumeric: 'tabular-nums', minWidth: 58, textAlign: 'right', ...dim }}>
        {amount}
      </span>
    </span>
  );
}

function InvestorRow({ r, activeClose, showCloseColumns, selected, onSelect, updateInvestor, removeInvestor }) {
  const removed = r.removed;
  const dim = removed ? { color: 'var(--fg-subtle)', textDecoration: 'line-through' } : null;
  const isUpsize = showCloseColumns && r.prior > 0 && r.thisClose > 0;
  const isDraftRow = r.status === 'Draft' || r.status === 'Invited';
  const isNamed = (r.name || '').trim().length > 0;

  return (
    <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
      <td style={td(36)}>
        <Checkbox checked={selected} onChange={onSelect} disabled={removed} />
      </td>

      <td style={{ ...td(), ...dim }}>
        {r.isNew && !isNamed ? (
          <NameField value={r.name} onChange={(v) => updateInvestor(r.id, 'name', v)} autoFocus dim={removed} />
        ) : (
          <div>
            <div style={{ fontWeight: 500 }}>{r.name || <span className="fg-subtle">Unnamed investor</span>}</div>
            {showCloseColumns && r.prior > 0 ? (
              <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>
                Prior: {fmt(r.prior)} in {priorCloseLabel(r.closes, activeClose)}
              </div>
            ) : null}
          </div>
        )}
      </td>

      <td style={td()}>
        {isUpsize ? (
          <Badge variant="brand">Upsize +{fmt(r.thisClose)}</Badge>
        ) : (
          <Badge variant={STATUS_BADGE[r.status] || 'neutral'}>{r.status}</Badge>
        )}
      </td>

      {/* TOTAL — emphasized, leads the row (FB-3) */}
      <td style={{
        ...td(), textAlign: 'right',
        background: 'var(--bg-surface-2)', boxShadow: 'inset 3px 0 0 var(--brand-primary)',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <TableMoney value={r.thisClose} onChange={(v) => updateInvestor(r.id, 'subscription', v)} disabled={removed} />
          {!isDraftRow && r.amountFunded > 0 ? (
            <span className="t-caption fg-subtle" style={dim}>{fmt(r.amountFunded)} funded</span>
          ) : null}
        </div>
      </td>

      {/* FEES — Sydecar + Mgmt collapsed into one column, two rows (FB-1) */}
      <td style={{ ...td(), textAlign: 'right' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <FeeMini label="Sydecar" amount={fmt(r.syd)} dim={dim} />
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
            <span className="t-micro fg-subtle">Mgmt</span>
            <TableRate value={r.mgmtPct} onChange={(p) => updateInvestor(r.id, 'mgmtPct', p)} />
            <span className="t-caption fg-muted" style={{ fontVariantNumeric: 'tabular-nums', minWidth: 58, textAlign: 'right', ...dim }}>
              {fmt(r.mgmtFeeThis)}
            </span>
          </span>
        </div>
      </td>

      {/* TO COMPANY — editable, back-derives the subscription */}
      <td style={{ ...td(), textAlign: 'right' }}>
        <TableMoney
          value={r.asset}
          disabled={removed}
          onChange={(a) => updateInvestor(r.id, 'subscription', Math.round(deriveSubFromAsset(a, SYD_RATE, r.mgmtPct / 100)))}
        />
      </td>

      <td style={td(32)}>
        <button
          onClick={() => removeInvestor(r.id)}
          title={removed ? 'Restore investor' : 'Remove from cap table'}
          style={{
            width: 24, height: 24, border: 0, background: 'transparent',
            color: 'var(--fg-muted)', cursor: 'pointer', borderRadius: 'var(--radius-sm)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </td>
    </tr>
  );
}

function EmptyState({ onAdd }) {
  return (
    <div style={{
      border: '1px dashed var(--border-default)', borderRadius: 'var(--radius-lg)',
      padding: '40px 24px', textAlign: 'center', background: 'var(--bg-surface)',
    }}>
      <div className="t-body-md" style={{ fontWeight: 500, marginBottom: 6 }}>
        No investors in this view yet
      </div>
      <div className="t-body-sm fg-muted" style={{ marginBottom: 16 }}>
        Add one to see your numbers — or switch to another close.
      </div>
      <Button variant="primary" icon="plus" onClick={onAdd}>Add an investor</Button>
    </div>
  );
}

/* Stacked investor card — the mobile-first row. Same edit affordances as the
   table cell, but vertical and thumb-friendly. */
function CardLine({ label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <span className="t-caption fg-muted">{label}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>{children}</span>
    </div>
  );
}

function InvestorCard({ r, activeClose, showCloseColumns, selected, onSelect, updateInvestor, removeInvestor }) {
  const removed = r.removed;
  const dim = removed ? { color: 'var(--fg-subtle)', textDecoration: 'line-through' } : null;
  const isUpsize = showCloseColumns && r.prior > 0 && r.thisClose > 0;
  const isNamed = (r.name || '').trim().length > 0;
  return (
    <div style={{
      border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)',
      background: 'var(--bg-surface)', padding: 14, display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <Checkbox checked={selected} onChange={onSelect} disabled={removed} />
        <div style={{ flex: 1, minWidth: 0, ...dim }}>
          {r.isNew && !isNamed ? (
            <NameField value={r.name} onChange={(v) => updateInvestor(r.id, 'name', v)} autoFocus dim={removed} />
          ) : (
            <>
              <div style={{ fontWeight: 600 }}>{r.name || <span className="fg-subtle">Unnamed investor</span>}</div>
              {showCloseColumns && r.prior > 0 ? (
                <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>
                  Prior: {fmt(r.prior)} in {priorCloseLabel(r.closes, activeClose)}
                </div>
              ) : null}
            </>
          )}
        </div>
        {isUpsize ? (
          <Badge variant="brand">Upsize +{fmt(r.thisClose)}</Badge>
        ) : (
          <Badge variant={STATUS_BADGE[r.status] || 'neutral'}>{r.status}</Badge>
        )}
        <button
          onClick={() => removeInvestor(r.id)}
          title={removed ? 'Restore investor' : 'Remove from cap table'}
          style={{
            width: 28, height: 28, border: 0, background: 'transparent', color: 'var(--fg-muted)',
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* TOTAL — emphasized, leads the card */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        background: 'var(--bg-surface-2)', boxShadow: 'inset 3px 0 0 var(--brand-primary)',
        borderRadius: 'var(--radius-md)', padding: '10px 12px',
      }}>
        <span className="t-micro fg-muted">TOTAL</span>
        <div style={{ width: 150 }}>
          <TableMoney value={r.thisClose} onChange={(v) => updateInvestor(r.id, 'subscription', v)} disabled={removed} />
        </div>
      </div>

      {/* Breakdown — the parts that constitute the total */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <CardLine label="Sydecar fee">
          <span className="t-body-sm" style={{ fontVariantNumeric: 'tabular-nums', ...dim }}>{fmt(r.syd)}</span>
        </CardLine>
        <CardLine label="Mgmt fee">
          <TableRate value={r.mgmtPct} onChange={(p) => updateInvestor(r.id, 'mgmtPct', p)} />
          <span className="t-body-sm fg-muted" style={{ fontVariantNumeric: 'tabular-nums', minWidth: 64, textAlign: 'right', ...dim }}>
            {fmt(r.mgmtFeeThis)}
          </span>
        </CardLine>
        <CardLine label="To company">
          <div style={{ width: 150 }}>
            <TableMoney
              value={r.asset} disabled={removed}
              onChange={(a) => updateInvestor(r.id, 'subscription', Math.round(deriveSubFromAsset(a, SYD_RATE, r.mgmtPct / 100)))}
            />
          </div>
        </CardLine>
      </div>
    </div>
  );
}

export function InvestorsTable({
  rows, activeClose, updateInvestor, removeInvestor, addInvestor, bulkRemove,
  selected, setSelected, isMobile, title = true,
}) {
  const selectedIds = Object.keys(selected).filter(k => selected[k]);
  const selectedCount = selectedIds.length;
  const showCloseColumns = activeClose !== ALL_CLOSES;
  const closeLabel = activeClose === ALL_CLOSES ? 'All closes' : `Close #${activeClose}`;

  const titleBlock = title ? (
    <div style={{ marginBottom: 12 }}>
      <div className="t-body-md" style={{ fontWeight: 500 }}>All investors ({rows.length})</div>
      <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>Viewing {closeLabel}</div>
    </div>
  ) : null;

  const bulkBlock = selectedCount > 0 ? (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '10px 14px', marginBottom: 12,
      background: 'var(--brand-primary)', color: 'var(--fg-inverse)',
      borderRadius: 'var(--radius-md)', boxShadow: 'var(--elev-1)',
    }}>
      <span className="t-body-sm" style={{ color: 'inherit', fontWeight: 500 }}>{selectedCount} selected</span>
      <div style={{ flex: 1 }} />
      <button
        onClick={() => { bulkRemove(selectedIds); setSelected({}); }}
        style={{
          padding: '6px 10px', background: 'transparent',
          border: '1px solid rgba(255,255,255,0.32)', color: 'var(--fg-inverse)',
          cursor: 'pointer', borderRadius: 'var(--radius-sm)',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
        }}>
        Remove from cap table
      </button>
      <button
        onClick={() => setSelected({})}
        style={{
          padding: '6px 10px', background: 'transparent', border: 0,
          color: 'rgba(255,255,255,0.72)', cursor: 'pointer',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
        }}>
        Clear selection
      </button>
    </div>
  ) : null;

  /* Mobile-first: stacked cards instead of a horizontally-scrolling table. */
  if (isMobile) {
    return (
      <div>
        {titleBlock}
        {bulkBlock}
        {rows.length === 0 ? (
          <EmptyState onAdd={addInvestor} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {rows.map((r) => (
              <InvestorCard
                key={r.id} r={r}
                activeClose={activeClose} showCloseColumns={showCloseColumns}
                selected={!!selected[r.id]}
                onSelect={() => setSelected(s => ({ ...s, [r.id]: !s[r.id] }))}
                updateInvestor={updateInvestor}
                removeInvestor={removeInvestor}
              />
            ))}
            <button
              onClick={addInvestor}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 10, alignSelf: 'flex-start',
                padding: '10px 4px', border: 0, background: 'transparent',
                color: 'var(--fg-muted)', cursor: 'pointer',
                font: '500 var(--t-body-sm)/1 var(--font-body)',
              }}>
              <span style={{
                width: 24, height: 24, borderRadius: 999,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--brand-primary)', color: 'var(--brand-accent)',
              }}>
                <Icon name="plus" size={13} />
              </span>
              Add an investor
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto', position: 'relative' }}>
      {titleBlock}
      {bulkBlock}

      {rows.length === 0 ? (
        <EmptyState onAdd={addInvestor} />
      ) : (
        <div style={{
          border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)',
          overflow: 'hidden', background: 'var(--bg-surface)',
        }}>
          <table style={{
            width: '100%', borderCollapse: 'collapse',
            fontVariantNumeric: 'tabular-nums', minWidth: isMobile ? 880 : undefined,
          }}>
            <thead>
              <tr>
                <th style={th(36)}><Checkbox /></th>
                <th style={th()}>INVESTOR</th>
                <th style={th()}>STATUS</th>
                <th style={{ ...th(), textAlign: 'right', background: 'var(--bg-surface-2)' }}>
                  TOTAL
                  <div className="t-micro fg-subtle" style={{ textTransform: 'none', letterSpacing: 0, fontWeight: 400, marginTop: 2 }}>
                    = fees + to company
                  </div>
                </th>
                <th style={{ ...th(), textAlign: 'right' }}>FEES</th>
                <th style={{ ...th(), textAlign: 'right' }}>TO COMPANY</th>
                <th style={th(32)} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <InvestorRow
                  key={r.id} r={r}
                  activeClose={activeClose} showCloseColumns={showCloseColumns}
                  selected={!!selected[r.id]}
                  onSelect={() => setSelected(s => ({ ...s, [r.id]: !s[r.id] }))}
                  updateInvestor={updateInvestor}
                  removeInvestor={removeInvestor}
                />
              ))}
              <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <td style={td(36)} />
                <td colSpan={6} style={td()}>
                  <button
                    onClick={addInvestor}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 10,
                      padding: '6px 8px', border: 0, background: 'transparent',
                      color: 'var(--fg-muted)', cursor: 'pointer',
                      font: '500 var(--t-body-sm)/1 var(--font-body)',
                    }}>
                    <span style={{
                      width: 22, height: 22, borderRadius: 999,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      background: 'var(--brand-primary)', color: 'var(--brand-accent)',
                    }}>
                      <Icon name="plus" size={12} />
                    </span>
                    Add an investor
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── Expense holdback recommendation (FB-4) ───────────────────────────────
   Reframes the reserve as a norm, recommends a deal-type-aware amount, and
   adds friction when a lead tries to zero it out. Reuses the covered-banner
   pattern proven in fees/Original.jsx. ────────────────────────────────────── */

function ReserveInput({ value, onCommit }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = '$' + Math.round(value).toLocaleString('en-US');
  }, [value, focus]);
  return (
    <label style={{
      display: 'flex', alignItems: 'baseline', cursor: 'text', minWidth: 130,
      border: `1px solid ${focus ? 'var(--border-focus)' : 'var(--field-border)'}`,
      borderRadius: 'var(--radius-md)', padding: '2px 10px',
    }}>
      <input
        ref={ref}
        inputMode="numeric"
        defaultValue={'$' + Math.round(value).toLocaleString('en-US')}
        onFocus={(e) => { setFocus(true); e.target.value = String(Math.round(value)); e.target.select(); }}
        onBlur={(e) => {
          setFocus(false);
          const d = e.target.value.replace(/[^0-9]/g, '');
          const n = Number(d) || 0;
          e.target.value = '$' + n.toLocaleString('en-US');
          onCommit(n);
        }}
        style={{
          border: 0, background: 'transparent', outline: 'none', width: '100%',
          font: '600 var(--t-body)/1.3 var(--font-body)', color: 'var(--fg-default)',
          fontVariantNumeric: 'tabular-nums', padding: '6px 0',
        }}
      />
    </label>
  );
}

export function ConfirmReserveDialog({ recommended, isMobile, onUseRecommended, onKeepZero }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onKeepZero(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onKeepZero]);
  return (
    <div
      role="dialog" aria-modal="true"
      onClick={onKeepZero}
      style={{
        position: 'fixed', inset: 0, zIndex: 240,
        background: 'rgba(3, 37, 32, 0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? 12 : 24,
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 440, background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--elev-3)',
          padding: isMobile ? '22px 20px' : '26px 28px',
          display: 'flex', flexDirection: 'column', gap: 16,
        }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <span style={{
            width: 32, height: 32, flex: '0 0 32px', borderRadius: 999,
            background: 'var(--warning-bg)', color: 'var(--warning-fg)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="info" size={18} />
          </span>
          <div style={{ minWidth: 0 }}>
            <h3 className="t-h4" style={{ margin: '2px 0 6px', fontWeight: 600 }}>Set the reserve to $0?</h3>
            <p className="t-body-sm fg-muted" style={{ margin: 0 }}>
              We strongly recommend holding at least <strong style={{ color: 'var(--fg-default)' }}>{fmt(recommended)}</strong> in
              reserve. With nothing set aside, legal, filing, or admin costs could delay your close or your ability to pay fees.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={onKeepZero}>Keep $0 anyway</Button>
          <Button variant="primary" onClick={onUseRecommended}>Use recommended {fmt(recommended)}</Button>
        </div>
      </div>
    </div>
  );
}

export function HoldbackRecommendation({ value, recommended, rationale, onChange, onEdited, isMobile, dealLeadBorne = 0, subs = 0 }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const covered = value >= recommended;
  const atRec = value === recommended;

  const commit = (n) => {
    onChange(n);
    if (onEdited) onEdited(true);
    if (n === 0 && recommended > 0) setConfirmOpen(true);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{
        display: 'flex', alignItems: 'flex-start', gap: 8,
        padding: '10px 12px', borderRadius: 'var(--radius-md)',
        background: covered ? 'var(--positive-bg)' : 'var(--warning-bg)',
        color: covered ? 'var(--positive-fg)' : 'var(--warning-fg)',
      }}>
        <Icon name={covered ? 'check' : 'info'} size={16} style={{ marginTop: 1, flex: '0 0 16px' }} />
        <span className="t-body-sm" style={{ color: 'inherit' }}>
          {rationale}{covered ? ' Unused reserve is returned to LPs at distribution.' : ' Consider holding a little more.'}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <CoverageMeter value={value} recommended={recommended} />
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <span className="t-caption fg-subtle">
            {covered ? 'Covers the recommended reserve' : 'Below the recommended reserve'}
          </span>
          {subs > 0 ? (
            <span className="t-caption fg-subtle" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {pctText(value / subs)} of subscriptions
            </span>
          ) : null}
        </div>
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span className="t-micro fg-muted">RECOMMENDED</span>
          <span className="t-body-md" style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt(recommended)}</span>
          {!atRec ? (
            <button
              onClick={() => commit(recommended)}
              style={{
                background: 'transparent', border: 0, padding: 0,
                color: 'var(--fg-default)', cursor: 'pointer',
                font: '500 var(--t-caption)/1 var(--font-body)',
                textDecoration: 'underline', textUnderlineOffset: 3,
              }}>
              Use recommended
            </button>
          ) : (
            <Badge variant="positive" square><span style={{ fontSize: 10 }}>✓ USING</span></Badge>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <ReserveInput value={value} onCommit={commit} />
          {dealLeadBorne > 0 ? (
            <span className="t-caption fg-subtle" style={{ fontVariantNumeric: 'tabular-nums' }}>
              + {fmt(dealLeadBorne)} deal-lead Sydecar = {fmt(value + dealLeadBorne)} total
            </span>
          ) : null}
        </div>
      </div>

      {confirmOpen ? (
        <ConfirmReserveDialog
          recommended={recommended} isMobile={isMobile}
          onUseRecommended={() => { onChange(recommended); if (onEdited) onEdited(true); setConfirmOpen(false); }}
          onKeepZero={() => setConfirmOpen(false)}
        />
      ) : null}
    </div>
  );
}

/* ── Fees breakdown ───────────────────────────────────────────────────────
   The same fee rows as the baseline, but the Expense Holdback line is the
   recommendation block (renderHoldback="full") or a static mirror
   (renderHoldback="static") when the editor lives elsewhere in the layout. ── */

function FeeRow({ label, formula, amount, afterLabel, sub, bold, tooltipTitle }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'minmax(200px, 1.1fr) minmax(200px, 2fr) minmax(150px, 1fr)',
      alignItems: 'center', gap: 16, padding: '14px 0',
      borderBottom: bold ? 'none' : '1px solid var(--border-subtle)',
      borderTop: bold ? '1px solid var(--border-default)' : 'none',
      background: bold ? 'var(--bg-surface-2)' : 'transparent',
      paddingLeft: bold ? 16 : 0, paddingRight: bold ? 16 : 0,
      marginLeft: bold ? -16 : 0, marginRight: bold ? -16 : 0,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="t-body-sm" title={tooltipTitle} style={{
            fontWeight: bold ? 600 : 500, color: 'var(--fg-default)',
            cursor: tooltipTitle ? 'help' : 'default',
          }}>
            {label}
          </span>
          {afterLabel}
        </div>
        {sub ? <span className="t-caption fg-subtle" style={{ fontStyle: 'italic' }}>{sub}</span> : null}
      </div>
      <div className="t-body-sm fg-muted" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {formula}
      </div>
      <div style={{
        textAlign: 'right', fontVariantNumeric: 'tabular-nums',
        font: `${bold ? 600 : 500} var(--t-body-sm)/1.3 var(--font-body)`, color: 'var(--fg-default)',
      }}>
        {amount}
      </div>
    </div>
  );
}

function SydSplitLine({ label, value, active, verb, tooltip }) {
  return (
    <span style={{ display: 'flex', alignItems: 'baseline', gap: 10 }} title={tooltip}>
      <span className="t-micro" style={{
        minWidth: 64, textAlign: 'right',
        color: active ? 'var(--fg-default)' : 'var(--fg-subtle)', fontWeight: active ? 600 : 500,
      }}>
        {label}
      </span>
      {verb ? (
        <span className="t-caption" style={{ color: active ? 'var(--positive-fg)' : 'var(--fg-subtle)', fontWeight: 500 }}>
          {verb}
        </span>
      ) : null}
      <span style={{
        display: 'inline-block', minWidth: 72, textAlign: 'right', padding: '4px 8px',
        borderRadius: 'var(--radius-sm)', background: active ? 'var(--bg-surface-2)' : 'transparent',
        font: `${active ? 600 : 500} var(--t-body-sm)/1.2 var(--font-body)`,
        color: active ? 'var(--fg-default)' : 'var(--fg-subtle)', fontVariantNumeric: 'tabular-nums',
      }}>
        {fmt(value)}
      </span>
    </span>
  );
}

export function FeesBreakdown({ state, totals, dispatch, holdbackVariant, isMobile, renderHoldback = 'full' }) {
  const { totalSubsThis, totalMgmtThis, sydSplit } = totals;
  const sydMode = state.sydMode;
  const intl = state.international ? -INTL_FEE : 0;
  const pass = state.passthrough ? -PASS_FEE : 0;
  const extraCloses = Math.max(0, state.additionalCloses - 1) * PER_CLOSE_FEE;
  const holdbackOn = holdbackVariant !== 'no-holdback';
  const recommended = recommendedHoldback(state, totals);

  const sydProvenance =
    `Math: 2% × ${fmt(totalSubsThis)} = ${fmt(totalSubsThis * SYD_RATE)}, clamped to ${fmt(4500)}–${fmt(12500)}` +
    (sydMode === 'split'    ? ', halved per Split selection.' :
     sydMode === 'dealLead' ? ', absorbed entirely by Deal Lead.' :
                              ', paid pro-rata by investors.');

  return (
    <div>
      <FeeRow
        label="Management Fee"
        sub={totalSubsThis > 0 ? `${pctText(totalMgmtThis / totalSubsThis)} blended across investors` : undefined}
        formula={<span>Σ per-investor mgmt$ · constant across closes</span>}
        amount={fmt(-totalMgmtThis)}
        tooltipTitle="Sum of each investor's mgmtPct × cumulative subscription."
      />

      <FeeRow
        label="Sydecar Fee"
        tooltipTitle={sydProvenance}
        formula={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span>2% of closing funds, min {fmt(4500)} · max {fmt(12500)}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <SydecarModeSelector value={sydMode} onChange={(v) => dispatch({ type: 'sydMode', value: v })} />
              <span className="t-caption fg-subtle">
                {sydMode === 'dealLead' ? `Deal lead absorbs ${fmt(sydSplit.dealLeadBorne)}`
                  : sydMode === 'split' ? `Split — ${fmt(sydSplit.dealLeadBorne)} each`
                  : 'Investors pay pro-rata'}
              </span>
            </div>
          </div>
        }
        amount={
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
            <SydSplitLine label="DEAL LEAD" value={sydSplit.dealLeadBorne} active={sydMode !== 'investors'}
              verb={sydMode === 'dealLead' || sydMode === 'split' ? 'pays' : null} tooltip={sydProvenance} />
            <SydSplitLine label="INVESTOR" value={sydSplit.investorBorne} active={sydMode !== 'dealLead'}
              verb={sydMode === 'investors' || sydMode === 'split' ? 'pays' : null} tooltip={sydProvenance} />
          </div>
        }
      />

      <FeeRow label="International Investment Fee" formula="flat per deal"
        amount={state.international ? fmt(intl) : <span className="fg-subtle">—</span>} />
      <FeeRow label="Passthrough Investment Fee" formula="flat per deal"
        amount={state.passthrough ? fmt(pass) : <span className="fg-subtle">—</span>} />

      {!holdbackOn ? (
        <div style={{
          padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface-2)', display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span className="t-caption fg-muted" style={{ fontStyle: 'italic' }}>
            Expense Holdback hidden — variant: <code>no-holdback</code>
          </span>
        </div>
      ) : renderHoldback === 'full' ? (
        <div style={{ padding: '16px 0', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span className="t-body-sm" style={{ fontWeight: 600 }}>Expense Holdback</span>
            <Badge variant="info" square><span style={{ fontSize: 10 }}>REFUNDABLE</span></Badge>
          </div>
          <HoldbackRecommendation
            value={state.holdback}
            recommended={recommended}
            rationale={holdbackRationale(state, totals)}
            onChange={(v) => dispatch({ type: 'holdback', value: v })}
            onEdited={(v) => dispatch({ type: 'holdbackEdited', value: v })}
            dealLeadBorne={sydSplit.dealLeadBorne}
            subs={totalSubsThis}
            isMobile={isMobile}
          />
        </div>
      ) : (
        <FeeRow
          label="Expense Holdback"
          sub="Set in Deal result →"
          formula="flat per deal · refundable"
          amount={fmt(state.holdback + sydSplit.dealLeadBorne)}
        />
      )}

      <FeeRow
        label="Additional Close Fee"
        formula={`(closes−1) × ${fmt(PER_CLOSE_FEE)}`}
        amount={extraCloses > 0 ? fmt(-extraCloses) : fmt(0)}
        afterLabel={
          <div style={{
            display: 'inline-flex', alignItems: 'center', overflow: 'hidden',
            border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)',
          }}>
            <button onClick={() => dispatch({ type: 'additionalCloses', value: Math.max(0, state.additionalCloses - 1) })} style={stepBtn}>−</button>
            <span style={{ minWidth: 24, padding: '0 8px', textAlign: 'center', font: '500 var(--t-body-sm)/1 var(--font-body)', fontVariantNumeric: 'tabular-nums' }}>
              {state.additionalCloses}
            </span>
            <button onClick={() => dispatch({ type: 'additionalCloses', value: Math.min(9, state.additionalCloses + 1) })} style={stepBtn}>+</button>
          </div>
        }
      />

      <FeeRow label="Referral Credit" formula="applied credit"
        amount={<span style={{ color: 'var(--positive-fg)' }}>{fmtSigned(REFERRAL_CREDIT)}</span>} />

      <FeeRow label="All-in Fees" formula="" amount={fmt(totals.allIn)} bold />
    </div>
  );
}

/* ── Modal chrome shared by all three strategies ──────────────────────────── */

export function useModalChrome(onClose) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
}

export function CalcModalHeader({ state, dispatch, onClose, onCommit, onDiscard, onReopenSetup, isMobile, label }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: isMobile ? '12px 16px' : '12px 24px',
      borderBottom: '1px solid var(--border-default)', flexWrap: 'wrap', rowGap: 10,
    }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        <Icon name="calc" size={18} />
        <h2 className="t-h3" style={{ margin: 0, fontWeight: 600 }}>Calculations</h2>
        {label ? <Badge variant="brand" square><span style={{ fontSize: 10 }}>{label}</span></Badge> : null}
        <Badge variant="neutral" square><span style={{ fontSize: 10 }}>SCRATCHPAD</span></Badge>
        <button
          onClick={onReopenSetup}
          style={{
            background: 'transparent', border: 0, padding: '4px 6px',
            color: 'var(--fg-muted)', cursor: 'pointer',
            font: '500 var(--t-caption)/1 var(--font-body)',
            textDecoration: 'underline', textUnderlineOffset: 3,
          }}
          title="Re-run setup wizard with current answers">
          Re-run setup ↺
        </button>
      </div>

      {state.multipleCloses ? (
        <div style={{ marginLeft: isMobile ? 0 : 12 }}>
          <CloseSwitcher value={state.activeClose} onChange={(v) => dispatch({ type: 'activeClose', value: v })} />
        </div>
      ) : null}

      <div style={{ flex: 1 }} />

      <EstActualsToggle value={state.view} onChange={(v) => dispatch({ type: 'view', value: v })} />

      <button
        onClick={onDiscard}
        style={{
          padding: '6px 12px', border: '1px solid var(--border-default)',
          background: 'var(--bg-surface)', color: 'var(--fg-muted)',
          borderRadius: 'var(--radius-md)', cursor: 'pointer',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
        }}>
        Discard
      </button>
      <button
        onClick={onCommit}
        style={{
          padding: '6px 12px', border: 0,
          background: 'var(--brand-primary)', color: 'var(--fg-inverse)',
          borderRadius: 'var(--radius-md)', cursor: 'pointer',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
        }}>
        Commit scenario
      </button>
      <button
        onClick={onClose}
        aria-label="Close"
        style={{
          width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          background: 'transparent', border: 0, cursor: 'pointer',
          color: 'var(--fg-muted)', borderRadius: 'var(--radius-sm)', padding: 0,
        }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}

export function CalcModalFooter({ isMobile, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: isMobile ? '10px 16px' : '12px 24px',
      borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface-2)', flexWrap: 'wrap',
    }}>
      {children || (
        <span className="t-caption fg-subtle" style={{ fontStyle: 'italic', flex: 1, minWidth: 0 }}>
          Edit any value to recalculate live. Scratchpad scenario — nothing is saved until you commit.
        </span>
      )}
      <FeedbackLink size="sm" />
    </div>
  );
}

/* Investors / Fees tab strip (used by Statement + Result panel). */
export function CalcTabs({ tab, onTab, investorCount, isMobile, note }) {
  const Tab = ({ id, label, count }) => {
    const active = tab === id;
    return (
      <button
        onClick={() => onTab(id)}
        style={{
          font: '500 var(--t-body)/1 var(--font-body)',
          color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
          padding: '14px 0', marginRight: 24, background: 'transparent', border: 0,
          borderBottom: `2px solid ${active ? 'var(--brand-primary)' : 'transparent'}`,
          cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
        }}>
        {label}
        {count != null ? <CountPill>{count}</CountPill> : null}
      </button>
    );
  };
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      borderBottom: '1px solid var(--border-default)',
      padding: `0 ${isMobile ? 16 : 24}px`, flexWrap: 'wrap',
    }}>
      <Tab id="Investors" label="Investors" count={investorCount} />
      <Tab id="Fees" label="Fees" />
      {note && tab === 'Fees' ? (
        <span className="t-body-sm fg-muted" style={{ marginLeft: 4, alignSelf: 'center' }}>{note}</span>
      ) : null}
    </div>
  );
}
