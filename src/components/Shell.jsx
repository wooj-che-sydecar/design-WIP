import { Avatar, Badge, Button, SearchField, UserPill } from './index.jsx';
import Icon from './Icon.jsx';

export function Sidebar({ active = 'Lead', onNavigate, isMobile, isOpen, onClose }) {
  const items = [
    ['Dashboard', 'home'],
    ['Lead', 'lead'],
    ['Documents', 'docs'],
    ['Tax Center', 'tax'],
    ['Profiles and Teams', 'team'],
  ];

  const handleNavigate = (label) => {
    if (onNavigate) onNavigate(label);
    if (isMobile && onClose) onClose();
  };

  const body = (
    <>
      <div style={{ padding: '0 12px 24px' }}>
        <img
          src="/assets/sydecar-logo.png"
          alt="Sydecar"
          style={{ height: 22, width: 'auto', display: 'block', filter: 'var(--logo-filter, none)' }}
        />
      </div>
      <div style={{ padding: '0 0 16px' }}>
        <SearchField placeholder="Search" shortcut="⌘K" />
      </div>
      <nav className="sd-nav" style={{ padding: 0 }}>
        {items.map(([label, icon]) => (
          <div key={label}
            className={`sd-nav-item${active === label ? ' is-active' : ''}`}
            onClick={() => handleNavigate(label)}>
            <span className="sd-nav-icon"><Icon name={icon} size={18} /></span>
            <span>{label}</span>
          </div>
        ))}
      </nav>
      <div style={{ flex: 1 }} />
      <div className="sd-nav" style={{ padding: 0 }}>
        <div className="sd-nav-item"><span className="sd-nav-icon"><Icon name="learn" /></span>Learn</div>
        <div className="sd-nav-item"><span className="sd-nav-icon"><Icon name="legal" /></span>Legal</div>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 12px 4px',
        borderTop: '1px solid var(--border-subtle)',
        marginTop: 8,
      }}>
        <Avatar initials="DT" />
        <div style={{ minWidth: 0 }}>
          <div className="t-body-sm" style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>David Thompson-Bru…</div>
          <div className="t-caption fg-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>davidbrusstar@gmail.com</div>
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <>
        <div
          onClick={onClose}
          aria-hidden
          style={{
            position: 'fixed', inset: 0, zIndex: 90,
            background: 'rgba(0,0,0,0.4)',
            opacity: isOpen ? 1 : 0,
            pointerEvents: isOpen ? 'auto' : 'none',
            transition: 'opacity .18s ease',
          }}
        />
        <aside
          style={{
            position: 'fixed', top: 0, left: 0, bottom: 0,
            width: 'min(280px, 86vw)', zIndex: 91,
            background: 'var(--bg-canvas)',
            borderRight: '1px solid var(--border-subtle)',
            display: 'flex', flexDirection: 'column',
            padding: '20px 8px 16px',
            transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform .18s ease',
            boxShadow: isOpen ? 'var(--elev-3)' : 'none',
          }}>
          {body}
        </aside>
      </>
    );
  }

  return (
    <aside style={{
      width: 232,
      background: 'var(--bg-canvas)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex', flexDirection: 'column',
      flex: '0 0 232px',
      padding: '20px 8px 16px',
    }}>
      {body}
    </aside>
  );
}

export function Topbar({ title, status, primary, secondary, isMobile, onToggleNav }) {
  const actions = (primary || secondary) ? (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      flexWrap: 'wrap',
    }}>
      <UserPill count={1} />
      {secondary}
      {primary}
    </div>
  ) : (
    <UserPill count={1} />
  );

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: isMobile ? 10 : 16,
      padding: isMobile ? '12px 16px' : '14px 32px',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--bg-surface)',
      flexWrap: isMobile ? 'wrap' : 'nowrap',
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
            color: 'var(--fg-default)', padding: 0, flex: '0 0 36px',
          }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      ) : null}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div className={isMobile ? 't-h3' : 't-h2'} style={{ fontWeight: 600 }}>{title}</div>
        {status ? <Badge variant="positive">{status}</Badge> : null}
        <Icon name="chevD" size={16} style={{ color: 'var(--fg-muted)' }} />
      </div>
      <div style={{ flex: 1 }} />
      {isMobile && (primary || secondary) ? (
        <div style={{ width: '100%', display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {secondary}
          {primary}
        </div>
      ) : actions}
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 40 }}>
      <h2 className="t-h2" style={{ margin: '0 0 16px' }}>{title}</h2>
      {children}
    </section>
  );
}

export function SegmentedOption({ checked, onClick, children }) {
  return (
    <button onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 16px',
        background: 'var(--field-bg)',
        border: `1px solid ${checked ? 'var(--border-focus)' : 'var(--border-default)'}`,
        boxShadow: checked ? '0 0 0 1px var(--border-focus)' : 'none',
        borderRadius: 'var(--radius-md)',
        color: 'var(--fg-default)',
        font: 'var(--t-body)/1 var(--font-body)',
        fontWeight: 500,
        cursor: 'pointer',
        textAlign: 'left',
      }}>
      <span style={{
        width: 18, height: 18, borderRadius: 999,
        border: '1.5px solid var(--field-border)',
        boxShadow: checked ? 'inset 0 0 0 5px var(--border-focus)' : 'none',
        flex: '0 0 18px',
      }} />
      {children}
    </button>
  );
}
