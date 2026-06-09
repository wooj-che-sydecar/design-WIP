import { useEffect, useRef, useState } from 'react';
import { Button, Checkbox, Icon } from '../../components/index.jsx';
import { itemAmount, itemIncluded, sumIncluded, MAX_CLOSES } from './holdback.js';

/* ──────────────────────────────────────────────────────────────────────────
   HoldbackModal — a centered "expense calculator" dialog opened from the Fees
   screen's Expense Reserve section. It itemizes the fees the holdback should
   cover and totals them into a single reserve number.

   Layout is fixed header / scrolling body / sticky footer so the running total
   and the actions stay in view while the optional group expands. Two groups:
   STANDARD HOLDBACK (Sydecar / Buffer / Blue Sky) and a collapsible ADDITIONAL
   EXPENSES group (optional closes / international / passthrough). The dialog
   keeps its OWN local draft so Cancel/Esc/backdrop discard cleanly — only Apply
   lifts the draft to the page, and only the total persists. (Model: holdback.js)
   ────────────────────────────────────────────────────────────────────────── */

const fmt = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const pct = (x) =>
  Number.isFinite(x) && x > 0 ? `${(x * 100).toFixed(2).replace(/\.?0+$/, '')}%` : '0%';

/* Underline money field — mirrors fees/Original.jsx MoneyInput. Uncontrolled
   while focused so the caret stays put during mid-string edits. */
function MoneyInput({ value, onChange, style }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = value ? value.toLocaleString('en-US') : '';
  }, [value, focus]);
  return (
    <label style={{
      display: 'flex', alignItems: 'baseline', gap: 6, cursor: 'text',
      borderBottom: `1px solid ${focus ? 'var(--border-focus)' : 'var(--field-border)'}`, ...style,
    }}>
      <span className="t-body-sm fg-muted">$</span>
      <input
        ref={ref}
        inputMode="numeric"
        defaultValue={value ? value.toLocaleString('en-US') : ''}
        onFocus={(e) => { setFocus(true); e.target.value = value ? String(value) : ''; }}
        onInput={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
        onBlur={(e) => {
          setFocus(false);
          const d = e.target.value.replace(/[^0-9]/g, '');
          e.target.value = d ? Number(d).toLocaleString('en-US') : '';
        }}
        style={{
          border: 0, background: 'transparent', outline: 'none', width: '100%',
          font: '500 var(--t-body-sm)/1.4 var(--font-body)', textAlign: 'right',
          color: 'var(--fg-default)', padding: '6px 0',
        }}
      />
    </label>
  );
}

/* − N + counter for quantity rows (additional closes). */
function Stepper({ value, min = 0, max, onChange, noun }) {
  const btn = (glyph, next, disabled, aria) => (
    <button
      type="button" aria-label={aria} onClick={() => onChange(next)} disabled={disabled}
      style={{
        width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        border: 0, background: 'transparent', cursor: disabled ? 'not-allowed' : 'pointer',
        color: disabled ? 'var(--fg-disabled)' : 'var(--fg-default)',
        font: '500 var(--t-body)/1 var(--font-body)',
      }}>
      {glyph}
    </button>
  );
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center',
      border: '1px solid var(--field-border)', borderRadius: 'var(--radius-md)', background: 'var(--field-bg)',
    }}>
      {btn('−', Math.max(min, value - 1), value <= min, `Remove one ${noun}`)}
      <span style={{ minWidth: 24, textAlign: 'center', font: '500 var(--t-body-sm)/1 var(--font-body)', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </span>
      {btn('+', Math.min(max, value + 1), value >= max, `Add one ${noun}`)}
    </div>
  );
}

const rowStyle = (included) => ({
  display: 'flex', alignItems: 'center', gap: 12,
  padding: '12px 16px', borderTop: '1px solid var(--border-subtle)',
  opacity: included ? 1 : 0.5, transition: 'opacity .12s',
});

/* Checkbox row — locked (always-included), editable (Buffer), or toggle. */
function HoldbackRow({ item, onToggle, onAmount }) {
  const { label, sub, amount, locked, editable } = item;
  const included = itemIncluded(item);
  return (
    <div style={rowStyle(included)}>
      <Checkbox checked={included} disabled={locked}
        onChange={(e) => { if (!locked) onToggle(e.target.checked); }} />
      <div style={{ minWidth: 0 }}>
        <div className="t-body-sm" style={{ color: 'var(--fg-default)' }}>{label}</div>
        <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>
          {locked ? 'Always included' : sub}
        </div>
      </div>
      <div style={{ flex: 1 }} />
      {editable && included ? (
        <MoneyInput value={amount} onChange={onAmount} style={{ maxWidth: 120 }} />
      ) : (
        <span className="t-body-sm" style={{
          fontVariantNumeric: 'tabular-nums', fontWeight: 500,
          color: included ? 'var(--fg-default)' : 'var(--fg-subtle)',
        }}>
          {fmt(amount)}
        </span>
      )}
    </div>
  );
}

/* Quantity row — checkbox includes the line, stepper sets how many. */
function QuantityRow({ item, onCount }) {
  const { label, sub, count } = item;
  const included = itemIncluded(item);
  return (
    <div style={rowStyle(included)}>
      <Checkbox checked={included}
        onChange={(e) => onCount(e.target.checked ? Math.max(1, count) : 0)} />
      <div style={{ minWidth: 0 }}>
        <div className="t-body-sm" style={{ color: 'var(--fg-default)' }}>{label}</div>
        <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>{sub}</div>
      </div>
      <div style={{ flex: 1 }} />
      {included ? (
        <Stepper value={count} min={1} max={MAX_CLOSES} onChange={onCount} noun="close" />
      ) : null}
      <span style={{
        minWidth: 64, textAlign: 'right',
        font: '500 var(--t-body-sm)/1 var(--font-body)', fontVariantNumeric: 'tabular-nums',
        color: included ? 'var(--fg-default)' : 'var(--fg-subtle)',
      }}>
        {fmt(itemAmount(item))}
      </span>
    </div>
  );
}

/* Quiet group eyebrow with a right-aligned subtotal (Standard holdback). */
function GroupLabel({ children, subtotal }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '14px 16px 6px', borderTop: '1px solid var(--border-default)' }}>
      <div className="t-micro fg-muted">{children}</div>
      <div style={{ flex: 1 }} />
      {subtotal != null ? (
        <div className="t-caption fg-subtle" style={{ fontVariantNumeric: 'tabular-nums' }}>{subtotal}</div>
      ) : null}
    </div>
  );
}

/* Collapsible header for the optional additional-expenses group. Carries the
   subtotal + count so the selected state stays visible even when collapsed. */
function AdditionalDisclosure({ open, onToggle, count, subtotal }) {
  return (
    <button
      type="button" onClick={onToggle} aria-expanded={open} aria-controls="addl-region"
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 10,
        padding: '14px 16px', textAlign: 'left', cursor: 'pointer',
        background: 'transparent', border: 0, borderTop: '1px solid var(--border-default)',
      }}>
      <Icon name="chevD" size={16}
        style={{ color: 'var(--fg-muted)', flex: '0 0 16px', transform: open ? 'none' : 'rotate(-90deg)', transition: 'transform .15s' }} />
      <div style={{ minWidth: 0 }}>
        <div className="t-body-sm" style={{ fontWeight: 500, color: 'var(--fg-default)' }}>
          Additional expenses <span className="fg-subtle" style={{ fontWeight: 400 }}>(optional)</span>
        </div>
        <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>
          {count > 0 ? `${count} added` : 'International, passthrough, extra closes'}
        </div>
      </div>
      <div style={{ flex: 1 }} />
      <span className="t-body-sm" style={{
        fontVariantNumeric: 'tabular-nums', fontWeight: 500,
        color: subtotal > 0 ? 'var(--fg-default)' : 'var(--fg-subtle)',
      }}>
        {subtotal > 0 ? `+${fmt(subtotal)}` : '—'}
      </span>
    </button>
  );
}

export default function HoldbackModal({ items, target, onApply, onClose, isMobile }) {
  const [draft, setDraft] = useState(items);
  // Open the optional group only when something in it is already selected.
  const [addlOpen, setAddlOpen] = useState(
    items.some((it) => it.group === 'additional' && itemIncluded(it)),
  );

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const total = sumIncluded(draft);
  const setItem = (key, patch) =>
    setDraft((d) => d.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  const renderRow = (it) =>
    it.kind === 'quantity' ? (
      <QuantityRow key={it.key} item={it} onCount={(n) => setItem(it.key, { count: n })} />
    ) : (
      <HoldbackRow
        key={it.key}
        item={it}
        onToggle={(v) => setItem(it.key, { included: v })}
        onAmount={(v) => setItem(it.key, { amount: v })}
      />
    );

  const core = draft.filter((it) => it.group === 'core');
  const additional = draft.filter((it) => it.group === 'additional');
  const groupTotal = (g) => sumIncluded(draft.filter((it) => it.group === g));
  const addlCount = additional.filter(itemIncluded).length;

  return (
    <div
      role="dialog" aria-modal="true" aria-labelledby="holdback-title"
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(3, 37, 32, 0.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? 12 : 24,
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 540, maxHeight: '90vh',
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--elev-3)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
        {/* Header (fixed) */}
        <div style={{ flex: '0 0 auto', padding: isMobile ? '20px 20px 16px' : '24px 28px 18px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div className="t-micro fg-muted" style={{ marginBottom: 6 }}>EXPENSE RESERVE</div>
              <h2 id="holdback-title" className="t-h3" style={{ margin: 0, fontWeight: 600 }}>
                Calculate holdback coverage
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              style={{
                width: 28, height: 28, flex: '0 0 28px',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 0, cursor: 'pointer',
                color: 'var(--fg-muted)', borderRadius: 'var(--radius-sm)', padding: 0,
              }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <p className="t-body-sm fg-muted" style={{ margin: '12px 0 0' }}>
            Choose the fees your holdback should cover. We total them into a single expense reserve.
          </p>
        </div>

        {/* Body (scrolls) */}
        <div style={{ flex: '1 1 auto', overflowY: 'auto', minHeight: 0 }}>
          <GroupLabel subtotal={fmt(groupTotal('core'))}>STANDARD HOLDBACK</GroupLabel>
          {core.map(renderRow)}

          <AdditionalDisclosure
            open={addlOpen}
            onToggle={() => setAddlOpen((o) => !o)}
            count={addlCount}
            subtotal={groupTotal('additional')}
          />
          {addlOpen ? (
            <div id="addl-region" style={{ background: 'var(--bg-surface-2)', borderBottom: '1px solid var(--border-subtle)' }}>
              {additional.map(renderRow)}
            </div>
          ) : null}

          {/* Estimate disclaimer */}
          <div style={{
            display: 'flex', gap: 8, alignItems: 'flex-start',
            margin: '14px 16px 16px', padding: '10px 12px',
            background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)',
          }}>
            <Icon name="info" size={14} style={{ marginTop: 1, flex: '0 0 14px', color: 'var(--fg-muted)' }} />
            <span className="t-caption fg-muted">
              This is an estimate based on your deal's fee structure. Actual costs may vary depending on final deal terms.
            </span>
          </div>
        </div>

        {/* Footer (sticky) — total anchor + note + actions */}
        <div style={{ flex: '0 0 auto', borderTop: '1px solid var(--border-default)' }}>
          <div style={{
            display: 'flex', alignItems: 'baseline', gap: 12,
            padding: isMobile ? '14px 20px 4px' : '16px 28px 6px',
          }}>
            <div style={{ minWidth: 0 }}>
              <div className="t-body-md" style={{ fontWeight: 600 }}>Expense reserve total</div>
              <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>{pct(total / target)} of raise</div>
            </div>
            <div style={{ flex: 1 }} />
            <span className="t-h3" style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              {fmt(total)}
            </span>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
            padding: isMobile ? '8px 20px 20px' : '10px 28px 20px',
          }}>
            <span className="t-caption fg-subtle" style={{ flex: '1 1 180px', minWidth: 0 }}>
              <Icon name="info" size={13} style={{ verticalAlign: '-2px', marginRight: 5, color: 'var(--fg-subtle)' }} />
              Only the reserve total is saved to your deal — individual line items aren't stored.
            </span>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" onClick={() => onApply(draft)}>Apply {fmt(total)}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
