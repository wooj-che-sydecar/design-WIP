import { Avatar, Badge, Button, SearchField, UserPill } from './index.jsx';
import Icon from './Icon.jsx';

export function Sidebar({ active = 'Lead', onNavigate }) {
  const items = [
    ['Dashboard', 'home'],
    ['Lead', 'lead'],
    ['Documents', 'docs'],
    ['Tax Center', 'tax'],
    ['Profiles and Teams', 'team'],
  ];
  return (
    <aside style={{
      width: 232,
      background: 'var(--bg-canvas)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex', flexDirection: 'column',
      flex: '0 0 232px',
      padding: '20px 8px 16px',
    }}>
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
            onClick={() => onNavigate && onNavigate(label)}>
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
    </aside>
  );
}

export function Topbar({ title, status, primary, secondary }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 16,
      padding: '14px 32px',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--bg-surface)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div className="t-h2" style={{ fontWeight: 600 }}>{title}</div>
        {status ? <Badge variant="positive">{status}</Badge> : null}
        <Icon name="chevD" size={16} style={{ color: 'var(--fg-muted)' }} />
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <UserPill count={1} />
        {secondary}
        {primary}
      </div>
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
        border: `1px solid ${checked ? 'var(--brand-primary)' : 'var(--border-default)'}`,
        boxShadow: checked ? '0 0 0 1px var(--brand-primary)' : 'none',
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
        boxShadow: checked ? 'inset 0 0 0 5px var(--brand-primary)' : 'none',
        flex: '0 0 18px',
      }} />
      {children}
    </button>
  );
}
