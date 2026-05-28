import { useEffect } from 'react';
import { navigate } from './router.js';

/* Compact segmented control for the header (theme / density / radius). */
function Segmented({ label, value, options, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span className="t-micro fg-subtle">{label}</span>
      <div style={{
        display: 'inline-flex', padding: 2,
        background: 'var(--bg-surface-2)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
      }}>
        {options.map(({ value: val, label: lbl }) => {
          const active = val === value;
          return (
            <button key={val} onClick={() => onChange(val)}
              style={{
                font: '500 var(--t-caption)/1 var(--font-body)',
                padding: '6px 10px', border: 0, cursor: 'pointer',
                borderRadius: 'var(--radius-sm)',
                background: active ? 'var(--bg-surface)' : 'transparent',
                color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
                boxShadow: active ? 'var(--elev-1)' : 'none',
                transition: 'background .12s, color .12s',
              }}>
              {lbl}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SiteHeader({ controls, isShowcase, isMobile, onToggleNav }) {
  return (
    <header style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: isMobile ? '12px 16px' : '14px 24px',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--bg-surface)',
      flex: '0 0 auto',
    }}>
      {isMobile ? (
        <button
          onClick={onToggleNav}
          aria-label="Open navigation"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 36, height: 36,
            background: 'transparent', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
            color: 'var(--fg-default)', padding: 0,
          }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      ) : null}
      <button
        onClick={() => navigate('/')}
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'transparent', border: 0, padding: 0, cursor: 'pointer',
        }}>
        <img
          src="/assets/sydecar-logo.png"
          alt="Sydecar"
          style={{ height: 20, width: 'auto', display: 'block', filter: 'var(--logo-filter, none)' }}
        />
        <span className="t-body-sm fg-muted" style={{ fontWeight: 500 }}>Design System</span>
      </button>
      <div style={{ flex: 1 }} />
      {!isShowcase && !isMobile ? controls : null}
    </header>
  );
}

export { Segmented };
