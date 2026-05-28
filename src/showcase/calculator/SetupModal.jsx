import { useEffect, useRef, useState } from 'react';
import { Button, Icon } from '../../components/index.jsx';

/* Inline money field — mirrors the underline pattern used in fees/Original.jsx
   but with a placeholder hint. Uncontrolled while focused so the caret stays
   where the user expects. */
function MoneyField({ value, onChange, placeholder, style }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) {
      ref.current.value = value ? value.toLocaleString('en-US') : '';
    }
  }, [value, focus]);
  return (
    <label style={{
      display: 'flex', alignItems: 'baseline', gap: 6, cursor: 'text',
      borderBottom: `1px solid ${focus ? 'var(--border-focus)' : 'var(--field-border)'}`,
      ...style,
    }}>
      <span className="t-body fg-muted">$</span>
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
          font: '400 var(--t-body)/1.5 var(--font-body)',
          color: 'var(--fg-default)', padding: '8px 0',
        }}
      />
    </label>
  );
}

function YesNo({ value, onChange }) {
  const opt = (key, label) => {
    const active = value === key;
    return (
      <button
        type="button"
        onClick={() => onChange(key)}
        style={{
          padding: '6px 14px', minWidth: 56,
          border: 0, cursor: 'pointer', borderRadius: 'var(--radius-sm)',
          font: '500 var(--t-body-sm)/1 var(--font-body)',
          background: active ? 'var(--bg-surface)' : 'transparent',
          color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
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
      {opt(false, 'No')}
      {opt(true, 'Yes')}
    </div>
  );
}

function Question({ label, children }) {
  return (
    <div>
      <div className="t-body-md" style={{ fontWeight: 500, marginBottom: 10 }}>{label}</div>
      {children}
    </div>
  );
}

export default function SetupModal({ initial, onSkip, onSubmit, onClose, isMobile }) {
  const isReopen = !!initial;
  const [fixedAmount, setFixedAmount] = useState(initial?.fixedAmount ?? 0);
  const [multipleCloses, setMultipleCloses] = useState(initial?.multipleCloses ?? false);
  const [international, setInternational] = useState(initial?.international ?? true);
  const [passthrough, setPassthrough] = useState(initial?.passthrough ?? true);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const answers = { fixedAmount, multipleCloses, international, passthrough };

  return (
    <div
      role="dialog" aria-modal="true" aria-labelledby="setup-title"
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
          width: '100%', maxWidth: 540,
          background: 'var(--bg-surface)',
          borderRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--elev-3)',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
        }}>
        {/* Header */}
        <div style={{ padding: isMobile ? '20px 20px 0' : '28px 32px 0' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <div className="t-micro fg-muted" style={{ marginBottom: 6 }}>
                {isReopen ? 'RE-RUN SETUP' : 'OPEN CALCULATIONS'}
              </div>
              <h2 id="setup-title" className="t-h2" style={{ margin: 0, fontWeight: 600 }}>
                {isReopen ? 'Update your calculations' : 'Set up your calculations'}
              </h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              style={{
                width: 28, height: 28, flex: '0 0 28px',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: 'transparent', border: 0, cursor: 'pointer',
                color: 'var(--fg-muted)', borderRadius: 'var(--radius-sm)',
                padding: 0,
              }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <p className="t-body-sm fg-muted" style={{ margin: '12px 0 0' }}>
            Answer a few questions and we'll preconfigure the calculator to match —
            or skip and configure it yourself.
          </p>
        </div>

        {/* Body */}
        <div style={{
          padding: isMobile ? '20px 20px 12px' : '24px 32px 16px',
          display: 'flex', flexDirection: 'column', gap: 20,
        }}>
          <Question label="Do you have a fixed amount that needs to land at the target company?">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <MoneyField
                value={fixedAmount}
                onChange={setFixedAmount}
                placeholder="e.g. 300,000"
                style={{ maxWidth: 220, flex: 1 }}
              />
              <span className="t-caption fg-subtle" style={{ fontStyle: 'italic' }}>
                leave blank if no fixed amount
              </span>
            </div>
          </Question>

          <div className="sd-divider" />

          <Question label="Do you expect to have multiple closes?">
            <YesNo value={multipleCloses} onChange={setMultipleCloses} />
          </Question>

          <div className="sd-divider" />

          <Question label="Do you expect to incur international fees?">
            <YesNo value={international} onChange={setInternational} />
          </Question>

          <div className="sd-divider" />

          <Question label="Do you expect to incur passthrough fees?">
            <YesNo value={passthrough} onChange={setPassthrough} />
          </Question>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: isMobile ? '16px 20px 20px' : '20px 32px 24px',
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          flexWrap: 'wrap',
        }}>
          {isReopen ? (
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
          ) : (
            <Button variant="secondary" onClick={onSkip}>I'll do it myself</Button>
          )}
          <div style={{ flex: 1 }} />
          <Button variant="primary" iconRight="arrowR" onClick={() => onSubmit(answers)}>
            {isReopen ? 'Apply updates' : 'Produce my ideal fee structure'}
          </Button>
        </div>
      </div>
    </div>
  );
}
