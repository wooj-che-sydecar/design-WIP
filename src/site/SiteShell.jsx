import { useEffect, useState } from 'react';
import SiteHeader, { Segmented } from './SiteHeader.jsx';
import SiteNav from './SiteNav.jsx';
import { findRoute, FLAT_ROUTES } from './routes.js';
import { navigate, useHashRoute } from './router.js';
import { useIsMobile } from './useIsMobile.js';

// Expose a JSON-only view of the routes for the smoke test to crawl.
if (typeof window !== 'undefined') {
  window.__SD_ROUTES__ = FLAT_ROUTES.map(({ path, title, showcase }) => ({ path, title, showcase: !!showcase }));
}

/* localStorage-backed setter — theme persists across reloads. */
function usePersistentTheme() {
  const [theme, setThemeState] = useState(() => {
    try { return localStorage.getItem('sd-theme') || 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('sd-theme', theme); } catch {}
  }, [theme]);
  return [theme, setThemeState];
}

export default function SiteShell() {
  const path = useHashRoute();
  const { route, subroute } = findRoute(path);
  const isShowcase = !!route.showcase;
  const isMobile = useIsMobile();

  const [theme, setTheme] = usePersistentTheme();
  const [density, setDensity] = useState('balanced');
  const [radius, setRadius]   = useState('default');
  const [navOpen, setNavOpen] = useState(false);

  // Close the drawer on route change.
  useEffect(() => { setNavOpen(false); }, [path]);

  // Density / radius apply to docs only — never to the showcase, so the product
  // looks like itself. Clearing on entering /showcase/* is handled by the frame.
  useEffect(() => {
    if (isShowcase) return;
    const root = document.documentElement;
    if (density === 'balanced') root.removeAttribute('data-typescale');
    else root.setAttribute('data-typescale', density);
  }, [density, isShowcase]);

  useEffect(() => {
    if (isShowcase) return;
    const root = document.documentElement;
    if (radius === 'default') root.removeAttribute('data-radius');
    else root.setAttribute('data-radius', radius);
  }, [radius, isShowcase]);

  const Page = route.page;

  const controls = (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Segmented label="Theme" value={theme} onChange={setTheme}
        options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      <Segmented label="Density" value={density} onChange={setDensity}
        options={[
          { value: 'compact', label: 'Compact' },
          { value: 'balanced', label: 'Balanced' },
          { value: 'editorial', label: 'Editorial' },
        ]} />
      <Segmented label="Radius" value={radius} onChange={setRadius}
        options={[
          { value: 'sharp', label: 'Sharp' },
          { value: 'default', label: 'Default' },
          { value: 'rounded', label: 'Rounded' },
        ]} />
    </div>
  );

  // Showcase routes own the full viewport — the product brings its own chrome.
  // We still render the header (with the back-to-system affordance via the logo)
  // but suppress the doc controls and the left rail.
  if (isShowcase) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <Page showcaseSlug={route.showcaseSlug} subroute={subroute} navigate={navigate} />
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <SiteHeader
        controls={controls}
        isShowcase={isShowcase}
        isMobile={isMobile}
        onToggleNav={() => setNavOpen(v => !v)}
      />
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <SiteNav
          activePath={path}
          isMobile={isMobile}
          isOpen={navOpen}
          onClose={() => setNavOpen(false)}
          drawerExtras={isMobile ? controls : null}
        />
        <main style={{
          flex: 1, minWidth: 0, overflow: 'auto',
          background: 'var(--bg-canvas)',
          backgroundImage: 'radial-gradient(var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}>
          <div style={{
            maxWidth: isMobile ? '100%' : 1080,
            margin: '0 auto',
            padding: isMobile ? '24px 16px 64px' : '40px 40px 96px',
          }}>
            {!route.fullBleed ? <PageHeader title={route.title} subtitle={route.subtitle} /> : null}
            <div data-ds-frame={route.title} style={{ marginTop: route.fullBleed ? 0 : 28, display: 'flex', flexDirection: 'column', gap: isMobile ? 32 : 44 }}>
              <Page navigate={navigate} isMobile={isMobile} />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function PageHeader({ title, subtitle }) {
  return (
    <header style={{ marginBottom: 8 }}>
      <h1 className="t-display" style={{ margin: '0 0 8px' }}>{title}</h1>
      {subtitle ? <p className="t-body-lg fg-muted" style={{ margin: 0, maxWidth: 720 }}>{subtitle}</p> : null}
    </header>
  );
}
