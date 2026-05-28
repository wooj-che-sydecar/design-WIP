import { useEffect, useState } from 'react';
import { SHOWCASES, findShowcase, findIteration } from './registry.js';
import { useIsMobile } from '../site/useIsMobile.js';

/* ──────────────────────────────────────────────────────────────────────────
   ShowcaseFrame — renders one thing in the app. The rail surfaces things;
   this frame surfaces the active iteration of the selected thing.
   The in-product Sidebar lets you cross-jump to another thing by mapping
   its labels back to showcase slugs. The pill bar only appears when the
   active showcase has more than one iteration.
   ────────────────────────────────────────────────────────────────────────── */

// The product's in-screen Sidebar emits labels like "Dashboard", "Lead",
// "Profiles and Teams". Map them to the showcase slugs so clicking around the
// product's own nav jumps to the corresponding thing.
const NAV_LABEL_TO_SLUG = {
  Dashboard:            'dashboard',
  Lead:                 'investor-list',
  'Profiles and Teams': 'investor-profile',
  InvestorProfile:      'investor-profile',
  CreateSPV:            'create-spv',
  Fees:                 'fees',
  Calculator:           'calculator',
};

export default function ShowcaseFrame({ showcaseSlug, subroute, navigate }) {
  const showcase = findShowcase(showcaseSlug) || SHOWCASES[0];
  const iteration = findIteration(showcase, subroute);
  const Screen = iteration.component;

  const isMobile = useIsMobile();
  const [navOpen, setNavOpen] = useState(false);

  // Close the in-product drawer whenever route changes.
  useEffect(() => { setNavOpen(false); }, [showcase.slug, iteration.slug]);

  // Docs-only density/radius are cleared while a showcase is mounted so the
  // product looks like itself; restore on unmount.
  useEffect(() => {
    const root = document.documentElement;
    const ts = root.getAttribute('data-typescale');
    const rad = root.getAttribute('data-radius');
    root.removeAttribute('data-typescale');
    root.removeAttribute('data-radius');
    return () => {
      if (ts) root.setAttribute('data-typescale', ts);
      if (rad) root.setAttribute('data-radius', rad);
    };
  }, []);

  const onNavigate = (dest) => {
    const next = NAV_LABEL_TO_SLUG[dest] || dest;
    if (findShowcase(next)) navigate(`/showcase/${next}`);
  };

  const showIterationBar = showcase.iterations.length > 1;

  return (
    <div style={{ position: 'relative', height: '100%' }}>
      {showIterationBar ? (
        <div style={{
          position: 'fixed',
          top: isMobile ? 8 : 12,
          left: isMobile ? 8 : 16,
          zIndex: 100,
          display: 'flex',
          gap: 4,
          padding: 3,
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--elev-1)',
        }}>
          {showcase.iterations.map(it => {
            const active = it.slug === iteration.slug;
            return (
              <button
                key={it.slug}
                onClick={() => navigate(`/showcase/${showcase.slug}/${it.slug}`)}
                style={{
                  background: active ? 'var(--bg-canvas)' : 'transparent',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  padding: isMobile ? '4px 8px' : '5px 10px',
                  font: `500 ${isMobile ? 10 : 11}px/1 var(--font-body)`,
                  color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
                  cursor: 'pointer',
                }}
                title={it.label}>
                {it.label}
              </button>
            );
          })}
        </div>
      ) : null}

      <button
        onClick={() => navigate('/')}
        style={{
          position: 'fixed',
          top: isMobile ? 8 : 12,
          right: isMobile ? 8 : 16,
          zIndex: 100,
          background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          padding: isMobile ? '4px 8px' : '5px 10px',
          font: `500 ${isMobile ? 10 : 11}px/1 var(--font-body)`,
          color: 'var(--fg-muted)',
          cursor: 'pointer',
        }}
        title="Back to the design system">
        ← Design system
      </button>

      <Screen
        onNavigate={onNavigate}
        isMobile={isMobile}
        mobileNavOpen={navOpen}
        onToggleMobileNav={() => setNavOpen(v => !v)}
        onCloseMobileNav={() => setNavOpen(false)}
      />
    </div>
  );
}
