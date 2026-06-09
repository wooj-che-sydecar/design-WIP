import { useEffect, useRef, useState } from 'react';
import { fmt, CLOSE_INDICES, ALL_CLOSES } from './math.js';

/* ──────────────────────────────────────────────────────────────────────────
   Shared input atoms + segmented toggles for the calculator strategies.
   Table inputs are uncontrolled while focused so the caret stays put; external
   state changes only sync on blur. (Same pattern proven in fees/Original.jsx.)
   ────────────────────────────────────────────────────────────────────────── */

export function TableMoney({ value, onChange, disabled, align = 'right', minWidth = 86 }) {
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

export function TableRate({ value, onChange }) {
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
        textAlign: 'right', width: 72,
        outline: 'none',
      }}
    />
  );
}

/* Inline name editor for newly-added investors (or any row with no name). */
export function NameField({ value, onChange, autoFocus, dim }) {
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

/* Underline money field with a leading $ — used in the deal-options bar and
   the reserve editor. Uncontrolled while focused. */
export function MoneyField({ value, onChange, placeholder, style }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = value ? value.toLocaleString('en-US') : '';
  }, [value, focus]);
  return (
    <label style={{
      display: 'flex', alignItems: 'baseline', gap: 6, cursor: 'text',
      borderBottom: `1px solid ${focus ? 'var(--border-focus)' : 'var(--field-border)'}`,
      ...style,
    }}>
      <span className="t-body-sm fg-muted">$</span>
      <input
        ref={ref}
        inputMode="numeric"
        placeholder={placeholder}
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
          font: '500 var(--t-body-sm)/1.4 var(--font-body)',
          color: 'var(--fg-default)', padding: '6px 0',
        }}
      />
    </label>
  );
}

/* ── Segmented control — the one pill toggle the calculator reuses everywhere
   (close switcher, Sydecar mode, Est/Actuals, Yes/No). ──────────────────── */
export function Segmented({ options, value, onChange, size = 'md' }) {
  const pad = size === 'sm' ? '5px 10px' : '6px 12px';
  const fontVar = size === 'sm' ? 'var(--t-caption)' : 'var(--t-body-sm)';
  return (
    <div style={{
      display: 'inline-flex', gap: 2, padding: 2,
      background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)',
    }}>
      {options.map(o => {
        const active = value === o.k;
        return (
          <button
            key={String(o.k)}
            type="button"
            onClick={() => !o.disabled && onChange(o.k)}
            disabled={o.disabled}
            title={o.title}
            style={{
              padding: pad, border: 0, cursor: o.disabled ? 'not-allowed' : 'pointer',
              borderRadius: 'var(--radius-sm)',
              font: `500 ${fontVar}/1 var(--font-body)`,
              background: active ? 'var(--bg-surface)' : 'transparent',
              color: o.disabled ? 'var(--fg-disabled)'
                    : active ? 'var(--fg-default)' : 'var(--fg-muted)',
              boxShadow: active ? 'var(--elev-1)' : 'none',
              whiteSpace: 'nowrap',
            }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const CloseSwitcher = ({ value, onChange }) => (
  <Segmented
    value={value}
    onChange={onChange}
    options={[
      ...CLOSE_INDICES.map(i => ({ k: i, label: `Close #${i}` })),
      { k: ALL_CLOSES, label: 'All closes' },
    ]}
  />
);

export const SydecarModeSelector = ({ value, onChange }) => (
  <Segmented
    size="sm"
    value={value}
    onChange={onChange}
    options={[
      { k: 'dealLead',  label: 'Deal Lead' },
      { k: 'split',     label: 'Split' },
      { k: 'investors', label: 'Investors' },
    ]}
  />
);

export const EstActualsToggle = ({ value, onChange }) => (
  <Segmented
    value={value}
    onChange={onChange}
    options={[
      { k: 'estimates', label: 'Estimates' },
      { k: 'actuals',   label: 'Actuals', disabled: true, title: 'Available after first close' },
    ]}
  />
);

export const YesNo = ({ value, onChange }) => (
  <Segmented
    size="sm"
    value={value}
    onChange={onChange}
    options={[{ k: false, label: 'No' }, { k: true, label: 'Yes' }]}
  />
);

/* Brand-accent tab counter pill. */
export function CountPill({ children }) {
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

/* Table cell style helpers — shared header/body cell padding + type. */
export const th = (w) => ({
  font: '500 var(--t-micro)/1 var(--font-body)',
  color: 'var(--fg-muted)', textAlign: 'left',
  padding: '12px 14px', background: 'var(--bg-surface)',
  borderBottom: '1px solid var(--border-default)',
  letterSpacing: '0.04em', textTransform: 'uppercase',
  width: w,
});
export const td = (w) => ({
  padding: '10px 14px',
  font: '400 var(--t-body-sm)/1.4 var(--font-body)',
  color: 'var(--fg-default)',
  verticalAlign: 'middle',
  width: w,
});

export const stepBtn = {
  width: 24, height: 24, border: 0, background: 'transparent',
  color: 'var(--fg-default)', cursor: 'pointer',
  font: '500 var(--t-body)/1 var(--font-body)',
};
