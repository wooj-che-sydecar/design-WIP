import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Checkbox, Icon } from '../../components/index.jsx';
import {
  SYD_RATE, INTL_FEE, PASS_FEE, PER_CLOSE_FEE, REFERRAL_CREDIT,
  CLOSE_INDICES, ALL_CLOSES,
  sydForMode, perInvestorSyd, deriveSubFromAsset,
  subInClose, priorSubBefore, cumulativeThrough,
  fmt, fmtSigned, pctText,
} from './math.js';
import { FeedbackLink } from './feedback.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Local inputs — table-friendly variants of the underline pattern used in
   fees/Original.jsx. Uncontrolled while focused so the caret stays put;
   external state changes only sync on blur.
   ────────────────────────────────────────────────────────────────────────── */

function TableMoney({ value, onChange, disabled, align = 'right', minWidth = 86 }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = '$' + Math.round(value).toLocaleString('en-US');
  }, [value, focus]);
  if (disabled) {
    return (
      <span style={{
        font: '500 var(--t-body-sm)/1 var(--font-body)',
        color: 'var(--fg-default)', fontVariantNumeric: 'tabular-nums',
      }}>
        {fmt(value)}
      </span>
    );
  }
  return (
    <input
      ref={ref}
      inputMode="numeric"
      defaultValue={'$' + Math.round(value).toLocaleString('en-US')}
      onFocus={(e) => {
        setFocus(true);
        e.target.value = String(Math.round(value));
        e.target.select();
      }}
      onInput={(e) => {
        const d = e.target.value.replace(/[^0-9]/g, '');
        onChange(Number(d) || 0);
      }}
      onBlur={(e) => {
        setFocus(false);
        const d = e.target.value.replace(/[^0-9]/g, '');
        const n = Number(d) || 0;
        e.target.value = '$' + n.toLocaleString('en-US');
      }}
      style={{
        font: '500 var(--t-body-sm)/1 var(--font-body)',
        color: 'var(--fg-default)', fontVariantNumeric: 'tabular-nums',
        background: 'transparent',
        border: `1px dashed ${focus ? 'var(--border-focus)' : 'var(--border-default)'}`,
        borderRadius: 'var(--radius-sm)',
        padding: '5px 8px',
        textAlign: align, width: '100%', minWidth, maxWidth: 130,
        outline: 'none',
      }}
    />
  );
}

function TableRate({ value, onChange }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = `${value.toFixed(2)}%`;
  }, [value, focus]);
  return (
    <input
      ref={ref}
      inputMode="decimal"
      defaultValue={`${value.toFixed(2)}%`}
      onFocus={(e) => { setFocus(true); e.target.value = String(value); e.target.select(); }}
      onInput={(e) => {
        const d = e.target.value.replace(/[^0-9.]/g, '');
        onChange(Number(d) || 0);
      }}
      onBlur={(e) => {
        setFocus(false);
        const d = e.target.value.replace(/[^0-9.]/g, '');
        const n = Number(d) || 0;
        e.target.value = `${n.toFixed(2)}%`;
      }}
      style={{
        font: '500 var(--t-body-sm)/1 var(--font-body)',
        color: 'var(--fg-default)', fontVariantNumeric: 'tabular-nums',
        background: 'transparent',
        border: `1px dashed ${focus ? 'var(--border-focus)' : 'var(--border-default)'}`,
        borderRadius: 'var(--radius-sm)',
        padding: '5px 8px',
        textAlign: 'right', width: 76,
        outline: 'none',
      }}
    />
  );
}

/* Inline name editor for newly-added investors (or any row with no name). */
function NameField({ value, onChange, autoFocus, dim }) {
  const ref = useRef(null);
  useEffect(() => {
    if (autoFocus && ref.current) ref.current.focus();
  }, [autoFocus]);
  return (
    <input
      ref={ref}
      type="text"
      placeholder="Investor name"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        font: '500 var(--t-body-sm)/1 var(--font-body)',
        color: dim ? 'var(--fg-subtle)' : 'var(--fg-default)',
        background: 'transparent',
        border: '1px dashed var(--border-default)',
        borderRadius: 'var(--radius-sm)',
        padding: '5px 8px', width: 200, outline: 'none',
        textDecoration: dim ? 'line-through' : 'none',
      }}
      onFocus={(e) => { e.target.style.borderColor = 'var(--border-focus)'; e.target.style.borderStyle = 'solid'; }}
      onBlur={(e) => { e.target.style.borderColor = 'var(--border-default)'; e.target.style.borderStyle = 'dashed'; }}
    />
  );
}

/* Estimates / Actuals toggle in the modal header. */
function EstActualsToggle({ value, onChange }) {
  const opt = (key, label, disabled) => {
    const active = value === key;
    return (
      <button
        type="button"
        onClick={() => !disabled && onChange(key)}
        disabled={disabled}
        title={disabled ? 'Available after first close' : undefined}
        style={{
          padding: '6px 14px', border: 0, cursor: disabled ? 'not-allowed' : 'pointer',
          borderRadius: 'var(--radius-sm)',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
          background: active ? 'var(--bg-surface)' : 'transparent',
          color: disabled ? 'var(--fg-disabled)'
                          : active ? 'var(--fg-default)' : 'var(--fg-muted)',
          boxShadow: active ? 'var(--elev-1)' : 'none',
        }}>
        {label}
      </button>
    );
  };
  return (
    <div style={{
      display: 'inline-flex', gap: 2, padding: 2,
      background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)',
    }}>
      {opt('estimates', 'Estimates', false)}
      {opt('actuals',   'Actuals',  true)}
    </div>
  );
}

/* Close switcher: Close #1 | Close #2 | Close #3 | All */
function CloseSwitcher({ value, onChange }) {
  const opts = [
    ...CLOSE_INDICES.map(i => ({ k: i, label: `Close #${i}` })),
    { k: ALL_CLOSES, label: 'All closes' },
  ];
  return (
    <div style={{
      display: 'inline-flex', gap: 2, padding: 2,
      background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)',
    }}>
      {opts.map(o => {
        const active = value === o.k;
        return (
          <button
            key={String(o.k)}
            type="button"
            onClick={() => onChange(o.k)}
            style={{
              padding: '6px 12px', border: 0, cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
              font: '500 var(--t-body-sm)/1 var(--font-body)',
              background: active ? 'var(--bg-surface)' : 'transparent',
              color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
              boxShadow: active ? 'var(--elev-1)' : 'none',
            }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* Three-way Sydecar Fee selector — Deal Lead / Split / Investors. */
function SydecarModeSelector({ value, onChange }) {
  const opts = [
    { k: 'dealLead',  label: 'Deal Lead' },
    { k: 'split',     label: 'Split' },
    { k: 'investors', label: 'Investors' },
  ];
  return (
    <div style={{
      display: 'inline-flex', padding: 2, gap: 2,
      background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)',
    }}>
      {opts.map(o => {
        const active = value === o.k;
        return (
          <button
            key={o.k}
            type="button"
            onClick={() => onChange(o.k)}
            style={{
              padding: '5px 10px', border: 0, cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
              font: '500 var(--t-caption)/1 var(--font-body)',
              background: active ? 'var(--bg-surface)' : 'transparent',
              color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
              boxShadow: active ? 'var(--elev-1)' : 'none',
            }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* Tab counter pill — brand-accent (lime) — matches the screenshot. */
function CountPill({ children }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: 20, height: 18, padding: '0 6px',
      background: 'var(--brand-accent)', color: 'var(--brand-primary)',
      borderRadius: 'var(--radius-pill)',
      font: '600 var(--t-micro)/1 var(--font-body)',
      letterSpacing: 0, textTransform: 'none',
    }}>
      {children}
    </span>
  );
}

/* Tabs row — tabs on left, optional CSV/etc cluster on right. */
function TabsRow({ tab, onTab, investorCount, isMobile }) {
  const Tab = ({ id, label, count }) => {
    const active = tab === id;
    return (
      <button
        onClick={() => onTab(id)}
        style={{
          font: '500 var(--t-body)/1 var(--font-body)',
          color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
          padding: '14px 0', marginRight: 24,
          background: 'transparent', border: 0,
          borderBottom: `2px solid ${active ? 'var(--brand-primary)' : 'transparent'}`,
          cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 8,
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
      padding: `0 ${isMobile ? 16 : 24}px`,
      flexWrap: 'wrap',
    }}>
      <Tab id="Investors" label="Investors" count={investorCount} />
      <Tab id="Fees" label="Fees" />
      {tab === 'Fees' ? (
        <span className="t-body-sm fg-muted" style={{ marginLeft: 4, alignSelf: 'center' }}>
          Fees auto-compute from your deal setup · Expense Holdback is editable.
        </span>
      ) : null}
      <div style={{ flex: 1 }} />
      <button
        title="Download CSV (coming next)"
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          padding: '6px 10px', border: '1px solid var(--border-default)',
          background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
          color: 'var(--fg-muted)', cursor: 'pointer',
        }}>
        <Icon name="upload" size={14} style={{ transform: 'rotate(180deg)' }} />
        CSV
      </button>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   Investors tab
   ────────────────────────────────────────────────────────────────────────── */

const STATUS_BADGE = {
  'Funding complete': 'positive',
  'Needs to fund':    'warning',
  'Invited':          'info',
  'Draft':            'neutral',
};

function AggStat({ label, value, sub, emphasize }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'right', minWidth: 0 }}>
      <span className="t-micro fg-muted">{label}</span>
      <span style={{
        font: `${emphasize ? 700 : 600} var(--t-body)/1.2 var(--font-body)`,
        color: emphasize ? 'var(--brand-primary)' : 'var(--fg-default)',
        fontVariantNumeric: 'tabular-nums',
      }}>{value}</span>
      {sub ? <span className="t-caption fg-subtle">{sub}</span> : null}
    </div>
  );
}

function InvestorsTab({
  rows, totalSubsThis, totalAmountFunded, totalSydInvestor, totalMgmtThis, totalEstToTarget,
  activeClose, sydMode,
  removeInvestor, updateInvestor, addInvestor, bulkRemove,
  selected, setSelected,
  isMobile,
}) {
  const visibleRows = rows; // rows already filtered/derived above
  const avgMgmtPct = totalSubsThis > 0 ? totalMgmtThis / totalSubsThis : 0;
  const selectedIds = Object.keys(selected).filter(k => selected[k]);
  const selectedCount = selectedIds.length;

  const showCloseColumns = activeClose !== ALL_CLOSES;
  const closeLabel = activeClose === ALL_CLOSES ? 'All closes' : `Close #${activeClose}`;

  return (
    <div style={{
      padding: isMobile ? '20px 16px' : '24px',
      overflowX: 'auto', position: 'relative',
    }}>
      {/* Subtitle row + aggregations */}
      <div style={{
        display: 'flex', alignItems: 'flex-end', gap: 24,
        marginBottom: 12, flexWrap: 'wrap',
      }}>
        <div>
          <div className="t-body-md" style={{ fontWeight: 500 }}>
            All investors ({visibleRows.length})
          </div>
          <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>
            Viewing {closeLabel}
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, max-content)',
          gap: isMobile ? 14 : 32,
        }}>
          <AggStat label="AMOUNT FUNDED"  value={fmt(totalAmountFunded)} />
          <AggStat label="EST. SYDECAR FEE" value={fmt(totalSydInvestor)} />
          <AggStat
            label="EST. MGMT FEE"
            value={fmt(totalMgmtThis)}
            sub={`(${pctText(avgMgmtPct)})`} />
          <AggStat
            label="EST. TO TARGET CO."
            value={fmt(totalEstToTarget)}
            emphasize />
        </div>
      </div>

      {/* Bulk-action sticky bar — appears when any row is checked */}
      {selectedCount > 0 ? (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '10px 14px', marginBottom: 12,
          background: 'var(--brand-primary)', color: 'var(--fg-inverse)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--elev-1)',
        }}>
          <span className="t-body-sm" style={{ color: 'inherit', fontWeight: 500 }}>
            {selectedCount} selected
          </span>
          <div style={{ flex: 1 }} />
          <button
            onClick={() => { bulkRemove(selectedIds); setSelected({}); }}
            style={{
              padding: '6px 10px', background: 'transparent',
              border: '1px solid rgba(255,255,255,0.32)',
              color: 'var(--fg-inverse)', cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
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
      ) : null}

      {/* Table or empty state */}
      {visibleRows.length === 0 ? (
        <EmptyState onAdd={addInvestor} />
      ) : (
        <div style={{
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)', overflow: 'hidden',
          background: 'var(--bg-surface)',
        }}>
          <table style={{
            width: '100%', borderCollapse: 'collapse',
            fontVariantNumeric: 'tabular-nums',
            minWidth: isMobile ? 880 : undefined,
          }}>
            <thead>
              <tr>
                <th style={th(36)}><Checkbox /></th>
                <th style={th()}>INVESTOR</th>
                <th style={th()}>STATUS</th>
                <th style={{ ...th(), textAlign: 'right' }}>SYDECAR FEE</th>
                <th style={{ ...th(), textAlign: 'right' }}>MGMT FEE</th>
                <th
                  style={{ ...th(), textAlign: 'right', cursor: 'help' }}
                  title="What lands at the target company after Sydecar + Mgmt fees. This is what an LP usually asks about.">
                  TO TARGET COMPANY
                </th>
                <th style={{ ...th(), textAlign: 'right' }}>TOTAL</th>
                <th style={th(32)} />
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => (
                <InvestorRow
                  key={r.id} r={r}
                  activeClose={activeClose} showCloseColumns={showCloseColumns}
                  sydMode={sydMode}
                  selected={!!selected[r.id]}
                  onSelect={() => setSelected(s => ({ ...s, [r.id]: !s[r.id] }))}
                  updateInvestor={updateInvestor}
                  removeInvestor={removeInvestor}
                />
              ))}
              {/* Add an investor row */}
              <tr style={{ borderTop: '1px solid var(--border-subtle)' }}>
                <td style={td(36)} />
                <td colSpan={7} style={td()}>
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

/* One investor row — knows about per-close commitments + upsize. */
function InvestorRow({
  r, activeClose, showCloseColumns, sydMode,
  selected, onSelect,
  updateInvestor, removeInvestor,
}) {
  const removed = r.removed;
  const dim = removed ? { color: 'var(--fg-subtle)', textDecoration: 'line-through' } : null;

  // Status: Upsize +$X if prior > 0 and this close > 0; otherwise existing status.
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
          <NameField
            value={r.name}
            onChange={(v) => updateInvestor(r.id, 'name', v)}
            autoFocus dim={removed}
          />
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
          <Badge variant="brand">Upsize +{fmt(r.thisClose).replace('$', '$')}</Badge>
        ) : (
          <Badge variant={STATUS_BADGE[r.status] || 'neutral'}>{r.status}</Badge>
        )}
      </td>

      <td style={{ ...td(), textAlign: 'right', ...dim }}>
        {fmt(r.syd)}
      </td>

      <td style={{ ...td(), textAlign: 'right' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <TableRate
            value={r.mgmtPct}
            onChange={(v) => updateInvestor(r.id, 'mgmtPct', v)}
          />
          <span className="t-caption fg-subtle" style={dim}>
            {fmt(r.mgmtFeeThis)}
            {showCloseColumns && r.cumulative !== r.thisClose ? (
              <span> · {fmt(r.mgmtFeeCum)} cumulative</span>
            ) : null}
          </span>
        </div>
      </td>

      <td style={{ ...td(), textAlign: 'right' }}>
        <TableMoney
          value={r.asset}
          onChange={(newAsset) => {
            const newSub = deriveSubFromAsset(newAsset, SYD_RATE, r.mgmtPct / 100);
            updateInvestor(r.id, 'subscription', Math.round(newSub));
          }}
          disabled={removed}
        />
      </td>

      <td style={{ ...td(), textAlign: 'right' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <TableMoney
            value={r.thisClose}
            onChange={(v) => updateInvestor(r.id, 'subscription', v)}
            disabled={removed}
          />
          {/* funded sub-line only when the row is a funded/needs-to-fund participant */}
          {!isDraftRow && r.amountFunded > 0 ? (
            <span className="t-caption fg-subtle" style={dim}>
              {fmt(r.amountFunded)} funded
            </span>
          ) : null}
        </div>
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

function priorCloseLabel(closes, activeClose) {
  const idxs = Object.keys(closes || {})
    .map(Number).filter(n => n < activeClose).sort((a, b) => a - b);
  if (idxs.length === 0) return '';
  return idxs.map(n => `Close #${n}`).join(', ');
}

function EmptyState({ onAdd }) {
  return (
    <div style={{
      border: '1px dashed var(--border-default)',
      borderRadius: 'var(--radius-lg)',
      padding: '40px 24px',
      textAlign: 'center',
      background: 'var(--bg-surface)',
    }}>
      <div className="t-body-md" style={{ fontWeight: 500, marginBottom: 6 }}>
        No investors in this view yet
      </div>
      <div className="t-body-sm fg-muted" style={{ marginBottom: 16 }}>
        Add one to see your numbers — or switch to another close.
      </div>
      <Button variant="primary" icon="plus" onClick={onAdd}>
        Add an investor
      </Button>
    </div>
  );
}

const th = (w) => ({
  font: '500 var(--t-micro)/1 var(--font-body)',
  color: 'var(--fg-muted)', textAlign: 'left',
  padding: '12px 14px', background: 'var(--bg-surface)',
  borderBottom: '1px solid var(--border-default)',
  letterSpacing: '0.04em', textTransform: 'uppercase',
  width: w,
});
const td = (w) => ({
  padding: '10px 14px',
  font: '400 var(--t-body-sm)/1.4 var(--font-body)',
  color: 'var(--fg-default)',
  verticalAlign: 'middle',
  width: w,
});

/* ──────────────────────────────────────────────────────────────────────────
   Fees tab
   ────────────────────────────────────────────────────────────────────────── */

function FeeRow({ label, formula, amount, editPill, afterLabel, sub, bold, signed, tooltipTitle }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'minmax(220px, 1.1fr) minmax(220px, 2fr) minmax(160px, 1fr)',
      alignItems: 'center', gap: 16,
      padding: '14px 0',
      borderBottom: bold ? 'none' : '1px solid var(--border-subtle)',
      borderTop: bold ? '1px solid var(--border-default)' : 'none',
      background: bold ? 'var(--bg-surface-2)' : 'transparent',
      paddingLeft: bold ? 16 : 0,
      paddingRight: bold ? 16 : 0,
      marginLeft: bold ? -16 : 0,
      marginRight: bold ? -16 : 0,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span
            className="t-body-sm"
            title={tooltipTitle}
            style={{
              fontWeight: bold ? 600 : 500, color: 'var(--fg-default)',
              cursor: tooltipTitle ? 'help' : 'default',
            }}>
            {label}
          </span>
          {editPill ? (
            <Badge variant="info" square>
              <span style={{ fontSize: 10, letterSpacing: '0.04em' }}>✓ EDITED</span>
            </Badge>
          ) : null}
          {afterLabel}
        </div>
        {sub ? (
          <span className="t-caption fg-subtle" style={{ fontStyle: 'italic' }}>{sub}</span>
        ) : null}
      </div>
      <div className="t-body-sm fg-muted" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {formula}
      </div>
      <div style={{
        textAlign: 'right', fontVariantNumeric: 'tabular-nums',
        font: `${bold ? 600 : 500} var(--t-body-sm)/1.3 var(--font-body)`,
        color: signed && amount > 0 ? 'var(--positive-fg)' : 'var(--fg-default)',
      }}>
        {amount}
      </div>
    </div>
  );
}

function FeesTab({
  totalSubsThis, totalMgmtThis, sydMode, setSydMode,
  holdback, setHoldback, holdbackEdited,
  international, passthrough, additionalCloses, setAdditionalCloses,
  setHoldbackEdited, isMobile, holdbackVariant,
}) {
  const sydSplit = sydForMode(totalSubsThis, sydMode);
  const intl = international ? -INTL_FEE : 0;
  const pass = passthrough ? -PASS_FEE : 0;
  const extraCloses = Math.max(0, additionalCloses - 1) * PER_CLOSE_FEE;
  const holdbackOn = holdbackVariant !== 'no-holdback';
  const effectiveHoldback = holdbackOn ? holdback : 0;
  const totalHoldback = effectiveHoldback + sydSplit.dealLeadBorne;

  const allIn =
    -totalMgmtThis
    - sydSplit.investorBorne
    + intl + pass
    - totalHoldback
    - extraCloses
    + REFERRAL_CREDIT;

  const sydProvenance =
    `Math: 2% × ${fmt(totalSubsThis)} = ${fmt(totalSubsThis * SYD_RATE)}, clamped to ${fmt(4500)}–${fmt(12500)}` +
    (sydMode === 'split'    ? ', halved per Split selection.' :
     sydMode === 'dealLead' ? ', absorbed entirely by Deal Lead.' :
                              ', paid pro-rata by investors.');

  return (
    <div style={{ padding: isMobile ? '20px 16px' : '24px' }}>
      <div style={{ padding: '0 16px' }}>
        <FeeRow
          label="Management Fee"
          formula={<span>Σ per-investor mgmt$ · constant across closes</span>}
          amount={fmt(-totalMgmtThis)}
          tooltipTitle="Sum of each investor's mgmtPct × cumulative subscription. Rate is per investor and constant across all closes."
        />

        <FeeRow
          label="Sydecar Fee"
          tooltipTitle={sydProvenance}
          formula={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span>2% of closing funds, min {fmt(4500)} · max {fmt(12500)}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <SydecarModeSelector value={sydMode} onChange={setSydMode} />
                <span className="t-caption fg-subtle">
                  {sydMode === 'dealLead'
                    ? `Deal lead absorbs ${fmt(sydSplit.dealLeadBorne)}`
                    : sydMode === 'split'
                      ? `Split — ${fmt(sydSplit.dealLeadBorne)} each`
                      : 'Investors pay pro-rata'}
                </span>
              </div>
            </div>
          }
          amount={
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
              <SydSplitLine
                label="DEAL LEAD" value={sydSplit.dealLeadBorne}
                active={sydMode !== 'investors'}
                verb={sydMode === 'dealLead' || sydMode === 'split' ? 'pays' : null}
                tooltip={sydProvenance}
              />
              <SydSplitLine
                label="INVESTOR" value={sydSplit.investorBorne}
                active={sydMode !== 'dealLead'}
                verb={sydMode === 'investors' || sydMode === 'split' ? 'pays' : null}
                tooltip={sydProvenance}
              />
            </div>
          }
        />

        <FeeRow
          label="International Investment Fee"
          formula="flat per deal"
          amount={international ? fmt(intl) : <span className="fg-subtle">—</span>}
        />

        <FeeRow
          label="Passthrough Investment Fee"
          formula="flat per deal"
          amount={passthrough ? fmt(pass) : <span className="fg-subtle">—</span>}
        />

        {holdbackOn ? (
          <FeeRow
            label="Expense Holdback"
            editPill={holdbackEdited || sydMode !== 'investors'}
            tooltipTitle="Not a fee. Held in a deal-level expense account; balance returns to investors at distribution."
            sub="Refundable — returned to LPs if unused"
            formula={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span>flat per deal · editable</span>
                {sydMode !== 'investors' ? (
                  <span className="t-caption fg-subtle">
                    {fmt(holdback)} base + {fmt(sydSplit.dealLeadBorne)} deal-lead Sydecar
                  </span>
                ) : null}
              </div>
            }
            amount={
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end' }}>
                <div style={{ width: 100 }}>
                  <TableMoney
                    value={holdback}
                    onChange={(v) => { setHoldback(v); setHoldbackEdited(true); }}
                  />
                </div>
                {sydMode !== 'investors' ? (
                  <span className="t-caption fg-subtle" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    = {fmt(totalHoldback)} total
                  </span>
                ) : null}
              </div>
            }
          />
        ) : (
          <div style={{
            padding: '12px 16px', marginTop: 0, marginBottom: 0,
            borderBottom: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface-2)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span className="t-caption fg-muted" style={{ fontStyle: 'italic' }}>
              Expense Holdback hidden — variant: <code>no-holdback</code>
            </span>
          </div>
        )}

        <FeeRow
          label="Additional Close Fee"
          formula={`(closes−1) × ${fmt(PER_CLOSE_FEE)}`}
          amount={extraCloses > 0 ? fmt(-extraCloses) : fmt(0)}
          afterLabel={
            <div style={{
              display: 'inline-flex', alignItems: 'center',
              border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)',
              overflow: 'hidden',
            }}>
              <button
                onClick={() => setAdditionalCloses(Math.max(0, additionalCloses - 1))}
                style={stepBtn}>−</button>
              <span style={{
                minWidth: 24, padding: '0 8px', textAlign: 'center',
                font: '500 var(--t-body-sm)/1 var(--font-body)',
                fontVariantNumeric: 'tabular-nums',
              }}>
                {additionalCloses}
              </span>
              <button
                onClick={() => setAdditionalCloses(Math.min(9, additionalCloses + 1))}
                style={stepBtn}>+</button>
            </div>
          }
        />

        <FeeRow
          label="Referral Credit"
          formula="applied credit"
          amount={<span style={{ color: 'var(--positive-fg)' }}>{fmtSigned(REFERRAL_CREDIT)}</span>}
        />

        <FeeRow
          label="All-in Fees"
          formula=""
          amount={fmt(allIn)}
          bold
        />
      </div>
    </div>
  );
}

function SydSplitLine({ label, value, active, verb, tooltip }) {
  return (
    <span
      style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}
      title={tooltip}
    >
      <span
        className="t-micro"
        style={{
          minWidth: 64, textAlign: 'right',
          color: active ? 'var(--fg-default)' : 'var(--fg-subtle)',
          fontWeight: active ? 600 : 500,
        }}>
        {label}
      </span>
      {verb ? (
        <span
          className="t-caption"
          style={{
            color: active ? 'var(--positive-fg)' : 'var(--fg-subtle)',
            fontWeight: 500,
          }}>
          {verb}
        </span>
      ) : null}
      <span style={{
        display: 'inline-block', minWidth: 72, textAlign: 'right',
        padding: '4px 8px', borderRadius: 'var(--radius-sm)',
        background: active ? 'var(--bg-surface-2)' : 'transparent',
        font: `${active ? 600 : 500} var(--t-body-sm)/1.2 var(--font-body)`,
        color: active ? 'var(--fg-default)' : 'var(--fg-subtle)',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {fmt(value)}
      </span>
    </span>
  );
}

const stepBtn = {
  width: 24, height: 24, border: 0, background: 'transparent',
  color: 'var(--fg-default)', cursor: 'pointer',
  font: '500 var(--t-body)/1 var(--font-body)',
};

/* ──────────────────────────────────────────────────────────────────────────
   Editable ATR hero — click-to-edit input with excess/shortfall banner
   ────────────────────────────────────────────────────────────────────────── */

function HeroAtr({ computedAtr, userTarget, onSetTarget, onRedistribute, onReset, targetEdited }) {
  const [editing, setEditing] = useState(false);
  const ref = useRef(null);
  const displayed = userTarget != null ? userTarget : computedAtr;
  const diff = userTarget != null ? userTarget - computedAtr : 0;
  const showBanner = userTarget != null && Math.abs(diff) >= 1;

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      ref.current.select();
    }
  }, [editing]);

  return (
    <div>
      <div className="t-micro fg-muted" style={{ marginBottom: 6 }}>
        EST. TO TARGET COMPANY
      </div>

      {editing ? (
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span className="t-body fg-muted">$</span>
          <input
            ref={ref}
            inputMode="numeric"
            defaultValue={String(Math.round(displayed))}
            onBlur={(e) => {
              setEditing(false);
              const d = e.target.value.replace(/[^0-9]/g, '');
              const n = Number(d) || 0;
              if (n === computedAtr) onSetTarget(null);
              else onSetTarget(n);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.target.blur();
              if (e.key === 'Escape') { e.target.value = String(Math.round(displayed)); e.target.blur(); }
            }}
            style={{
              font: '600 var(--t-display)/1 var(--font-display)',
              color: 'var(--fg-default)', fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.01em',
              background: 'transparent', border: 0,
              borderBottom: '2px solid var(--border-focus)',
              outline: 'none', padding: '0 2px',
              width: '100%', maxWidth: 220,
            }}
          />
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          title="Click to set a custom target"
          style={{
            background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
            display: 'flex', alignItems: 'baseline', gap: 4,
            textAlign: 'left',
          }}>
          <span className="t-body fg-muted">$</span>
          <span style={{
            font: '600 var(--t-display)/1 var(--font-display)',
            color: 'var(--fg-default)', fontVariantNumeric: 'tabular-nums',
            letterSpacing: '-0.01em',
          }}>
            {Math.round(displayed).toLocaleString('en-US')}
          </span>
        </button>
      )}

      <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {targetEdited || userTarget != null ? (
          <>
            <Badge variant="info" square><span style={{ fontSize: 10 }}>EDITED</span></Badge>
            <button
              onClick={onReset}
              style={{
                background: 'transparent', border: 0, padding: 0,
                color: 'var(--fg-muted)', cursor: 'pointer',
                font: '500 var(--t-caption)/1 var(--font-body)',
                textDecoration: 'underline', textUnderlineOffset: 3,
              }}>
              Reset
            </button>
          </>
        ) : (
          <span className="t-caption fg-subtle">
            DEFAULT — matches current deal state
          </span>
        )}
      </div>

      {showBanner ? (
        <div style={{
          marginTop: 12, padding: '10px 12px',
          background: diff > 0 ? 'var(--warning-bg)' : 'var(--info-bg)',
          color: diff > 0 ? 'var(--warning-fg)' : 'var(--info-fg)',
          borderRadius: 'var(--radius-md)',
          display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          <span className="t-caption" style={{ color: 'inherit', fontWeight: 600 }}>
            {diff > 0
              ? `+${fmt(diff)} excess vs. current subs`
              : `${fmt(diff)} shortfall vs. current subs`}
          </span>
          <button
            onClick={() => onRedistribute(userTarget / computedAtr)}
            style={{
              padding: '5px 10px', border: 0,
              background: 'var(--brand-primary)', color: 'var(--fg-inverse)',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              font: '500 var(--t-caption)/1 var(--font-body)',
              alignSelf: 'flex-start',
            }}>
            Redistribute to fit
          </button>
        </div>
      ) : null}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
   Modal shell
   ────────────────────────────────────────────────────────────────────────── */

export default function CalculationsModal({
  state, dispatch, onClose, onCommit, onDiscard, onReopenSetup,
  holdbackVariant, isMobile,
}) {
  const {
    investors, sydMode, holdback, holdbackEdited,
    international, passthrough, additionalCloses,
    fundraisingGoal, view, tab, activeClose,
    fixedAmount, userTarget, targetEdited, multipleCloses,
  } = state;

  // Lock body scroll while open.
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

  const [selected, setSelected] = useState({});

  // Compute per-investor figures for the active close view.
  const { visibleRows, totals } = useMemo(() => {
    const active = investors.filter(i => !i.removed);
    const enriched = active.map(i => {
      const thisClose = subInClose(i.closes, activeClose);
      const prior = priorSubBefore(i.closes, activeClose);
      const cumulative = cumulativeThrough(i.closes, activeClose);
      const mgmtFeeThis = thisClose * (i.mgmtPct / 100);
      const mgmtFeeCum = cumulative * (i.mgmtPct / 100);
      return { ...i, thisClose, prior, cumulative, mgmtFeeThis, mgmtFeeCum };
    });
    // Per-close view: only show rows with this-close > 0 OR rows that exist
    // in the seed as part of this close (so empty draft rows still appear).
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
      },
    };
  }, [investors, activeClose, sydMode, holdback, international, passthrough, additionalCloses, holdbackVariant]);

  return (
    <div
      role="dialog" aria-modal="true" aria-labelledby="calc-title"
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'var(--bg-surface)',
        display: 'flex', flexDirection: 'column',
      }}>
      {/* Header bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: isMobile ? '12px 16px' : '12px 24px',
        borderBottom: '1px solid var(--border-default)',
        flexWrap: 'wrap', rowGap: 10,
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <Icon name="calc" size={18} />
          <h2 id="calc-title" className="t-h3" style={{ margin: 0, fontWeight: 600 }}>
            Calculations
          </h2>
          <Badge variant="neutral" square>
            <span style={{ fontSize: 10 }}>SCRATCHPAD</span>
          </Badge>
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

        {multipleCloses ? (
          <div style={{ marginLeft: isMobile ? 0 : 12 }}>
            <CloseSwitcher value={activeClose} onChange={(v) => dispatch({ type: 'activeClose', value: v })} />
          </div>
        ) : null}

        <div style={{ flex: 1 }} />

        <EstActualsToggle value={view} onChange={(v) => dispatch({ type: 'view', value: v })} />

        <button
          onClick={onDiscard}
          style={{
            padding: '6px 12px',
            border: '1px solid var(--border-default)',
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
            width: 32, height: 32,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'transparent', border: 0, cursor: 'pointer',
            color: 'var(--fg-muted)', borderRadius: 'var(--radius-sm)', padding: 0,
          }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Body: rail + content */}
      <div style={{
        flex: 1, display: 'flex', minHeight: 0,
        flexDirection: isMobile ? 'column' : 'row',
        overflow: isMobile ? 'auto' : 'hidden',
      }}>
        {/* Left rail */}
        <aside style={{
          flex: isMobile ? '0 0 auto' : '0 0 280px',
          padding: isMobile ? '20px 16px' : '24px',
          background: 'var(--bg-surface)',
          borderRight: isMobile ? 0 : '1px solid var(--border-subtle)',
          borderBottom: isMobile ? '1px solid var(--border-subtle)' : 0,
          display: 'flex', flexDirection: 'column', gap: 16,
          overflow: isMobile ? 'visible' : 'auto',
        }}>
          <HeroAtr
            computedAtr={totals.totalEstToTarget}
            userTarget={userTarget}
            targetEdited={targetEdited}
            onSetTarget={(v) => dispatch({ type: 'userTarget', value: v })}
            onRedistribute={(ratio) => dispatch({ type: 'redistribute', ratio })}
            onReset={() => dispatch({ type: 'reset' })}
          />

          {fixedAmount > 0 ? (
            <div style={{
              padding: '10px 12px',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface-2)',
            }}>
              <div className="t-micro fg-muted" style={{ marginBottom: 4 }}>
                TARGET TO TARGET COMPANY
              </div>
              <div style={{
                font: '600 var(--t-h4)/1.2 var(--font-display)',
                color: 'var(--fg-default)', fontVariantNumeric: 'tabular-nums',
              }}>
                {fmt(fixedAmount)}
              </div>
              <div className="t-caption fg-muted" style={{ marginTop: 4 }}>
                {(() => {
                  const delta = totals.totalEstToTarget - fixedAmount;
                  if (Math.abs(delta) < 1) return 'On target ✓';
                  return delta > 0
                    ? `Over by ${fmt(delta)}`
                    : `Short by ${fmt(-delta)}`;
                })()}
                {' · '}
                <button
                  onClick={onReopenSetup}
                  style={{
                    background: 'transparent', border: 0, padding: 0,
                    color: 'var(--fg-muted)', cursor: 'pointer',
                    font: '500 var(--t-caption)/1 var(--font-body)',
                    textDecoration: 'underline', textUnderlineOffset: 3,
                  }}>
                  change target ↗
                </button>
              </div>
            </div>
          ) : null}

          <div className="sd-divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span className="t-caption fg-muted">FUNDRAISING GOAL</span>
            <span className="t-body-sm" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
              {fmt(fundraisingGoal)}
            </span>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="t-body-sm fg-default" style={{ fontWeight: 500 }}>Est. Subscription Amount</span>
              <span className="t-body-sm" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                {fmt(totals.totalSubsThis)}
              </span>
            </div>
            <div className="t-caption fg-subtle">
              {activeClose === ALL_CLOSES ? 'Cumulative across all closes' : `Close #${activeClose} only`}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
              <span className="t-body-sm" style={{ fontWeight: 500 }}>All-in Fees</span>
              <span className="t-body-sm" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>
                {fmt(totals.allIn)}
              </span>
            </div>
            <button
              onClick={() => dispatch({ type: 'tab', value: 'Fees' })}
              style={{
                background: 'transparent', border: 0, padding: 0,
                color: 'var(--fg-muted)', cursor: 'pointer',
                font: '500 var(--t-caption)/1 var(--font-body)',
                textDecoration: 'underline', textUnderlineOffset: 3,
              }}>
              See Fees tab ↗
            </button>
          </div>

          <div className="sd-divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span className="t-body-sm" style={{ fontWeight: 600 }}>Amount to Target</span>
            <span className="t-body-sm" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
              {fmt(totals.totalEstToTarget)}
            </span>
          </div>
        </aside>

        {/* Right pane */}
        <main style={{
          flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column',
          overflow: isMobile ? 'visible' : 'auto',
        }}>
          <TabsRow
            tab={tab}
            onTab={(t) => dispatch({ type: 'tab', value: t })}
            investorCount={visibleRows.length}
            isMobile={isMobile}
          />
          {tab === 'Investors' ? (
            <InvestorsTab
              rows={visibleRows}
              totalSubsThis={totals.totalSubsThis}
              totalAmountFunded={totals.totalAmountFunded}
              totalSydInvestor={totals.totalSydInvestor}
              totalMgmtThis={totals.totalMgmtThis}
              totalEstToTarget={totals.totalEstToTarget}
              activeClose={activeClose}
              sydMode={sydMode}
              updateInvestor={(id, key, value) => dispatch({ type: 'updateInvestor', id, key, value })}
              removeInvestor={(id) => dispatch({ type: 'removeInvestor', id })}
              addInvestor={() => dispatch({ type: 'addInvestor' })}
              bulkRemove={(ids) => dispatch({ type: 'bulkRemove', ids })}
              selected={selected}
              setSelected={setSelected}
              isMobile={isMobile}
            />
          ) : (
            <FeesTab
              totalSubsThis={totals.totalSubsThis}
              totalMgmtThis={totals.totalMgmtThis}
              sydMode={sydMode}
              setSydMode={(v) => dispatch({ type: 'sydMode', value: v })}
              holdback={holdback}
              setHoldback={(v) => dispatch({ type: 'holdback', value: v })}
              holdbackEdited={holdbackEdited}
              setHoldbackEdited={(v) => dispatch({ type: 'holdbackEdited', value: v })}
              international={international}
              passthrough={passthrough}
              additionalCloses={additionalCloses}
              setAdditionalCloses={(v) => dispatch({ type: 'additionalCloses', value: v })}
              holdbackVariant={holdbackVariant}
              isMobile={isMobile}
            />
          )}
        </main>
      </div>

      {/* Footer hint */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: isMobile ? '10px 16px' : '12px 24px',
        borderTop: '1px solid var(--border-subtle)',
        background: 'var(--bg-surface-2)',
        flexWrap: 'wrap',
      }}>
        <span className="t-caption fg-subtle" style={{ fontStyle: 'italic', flex: 1, minWidth: 0 }}>
          Edit any value to see the rail recalculate live. Scratchpad scenario —
          nothing is saved until you commit.
        </span>
        <FeedbackLink size="sm" />
      </div>
    </div>
  );
}
