import { ROUTES } from './routes.js';
import { navigate } from './router.js';

export default function SiteNav({ activePath, isMobile, isOpen, onClose, drawerExtras }) {
  const handleClick = (path) => {
    navigate(path);
    if (isMobile && onClose) onClose();
  };

  const navList = (
    <>
      {ROUTES.map(group => (
        <div key={group.group} style={{ marginBottom: 20 }}>
          <div className="t-micro fg-subtle" style={{
            padding: '0 12px 8px', letterSpacing: '.06em',
          }}>
            {group.group.toUpperCase()}
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column' }}>
            {group.items.map(item => {
              const isActive = item.showcase
                ? activePath.startsWith(item.path)
                : activePath === item.path;
              return (
                <a key={item.path}
                  href={`#${item.path}`}
                  onClick={(e) => { e.preventDefault(); handleClick(item.path); }}
                  style={{
                    display: 'block',
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-md)',
                    font: '500 13px/1.4 var(--font-body)',
                    color: isActive ? 'var(--fg-default)' : 'var(--fg-muted)',
                    background: isActive ? 'var(--bg-surface)' : 'transparent',
                    boxShadow: isActive ? 'var(--elev-1)' : 'none',
                    textDecoration: 'none',
                    transition: 'background .12s, color .12s',
                  }}>
                  {item.title}
                </a>
              );
            })}
          </nav>
        </div>
      ))}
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
            width: 'min(320px, 86vw)', zIndex: 91,
            background: 'var(--bg-canvas)',
            borderRight: '1px solid var(--border-subtle)',
            display: 'flex', flexDirection: 'column',
            transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform .18s ease',
            boxShadow: isOpen ? 'var(--elev-3)' : 'none',
          }}>
          <div style={{ flex: 1, overflow: 'auto', padding: '20px 12px 12px' }}>
            {navList}
          </div>
          {drawerExtras ? (
            <div style={{
              borderTop: '1px solid var(--border-subtle)',
              padding: '16px 16px 20px',
              background: 'var(--bg-surface)',
            }}>
              {drawerExtras}
            </div>
          ) : null}
        </aside>
      </>
    );
  }

  return (
    <aside style={{
      width: 248,
      flex: '0 0 248px',
      background: 'var(--bg-canvas)',
      borderRight: '1px solid var(--border-subtle)',
      overflow: 'auto',
      padding: '20px 12px 24px',
    }}>
      {navList}
    </aside>
  );
}
