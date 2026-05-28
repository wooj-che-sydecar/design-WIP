import { useEffect, useState } from 'react';
import EmptyStateScreen from './EmptyStateScreen.jsx';
import InvestorListScreen from './InvestorListScreen.jsx';
import CreateSPVScreen from './CreateSPVScreen.jsx';
import FeesScreen from './FeesScreen.jsx';
import InvestorProfileScreen from './InvestorProfileScreen.jsx';
import { useIsMobile } from '../site/useIsMobile.js';

/* ──────────────────────────────────────────────────────────────────────────
   ShowcaseFrame — the SPV product as the design system's reference
   implementation. The product keeps its own chrome (sidebar + topbar live
   inside each screen); this frame only adds a "← Design system" exit affordance
   and routes between SPV screens via the hash router.
   ────────────────────────────────────────────────────────────────────────── */

const SCREEN_BY_SLUG = {
  dashboard: EmptyStateScreen,
  lead: InvestorListScreen,
  create: CreateSPVScreen,
  fees: FeesScreen,
  investor: InvestorProfileScreen,
};

// Sidebar nav labels map to the slugs above so existing screens' onNavigate
// calls (Dashboard / Lead / Profiles and Teams / CreateSPV / Fees) keep working.
const NAV_LABEL_TO_SLUG = {
  Dashboard: 'dashboard',
  Lead: 'lead',
  'Profiles and Teams': 'investor',
  InvestorProfile: 'investor',
  CreateSPV: 'create',
  Fees: 'fees',
};

export default function ShowcaseFrame({ subroute = 'dashboard', navigate }) {
  const slug = (subroute || 'dashboard').toLowerCase();
  const Screen = SCREEN_BY_SLUG[slug] || EmptyStateScreen;
  const isMobile = useIsMobile();
  const [navOpen, setNavOpen] = useState(false);

  // Close the product drawer whenever the route changes.
  useEffect(() => { setNavOpen(false); }, [slug]);

  // Density / radius are docs-only — clear while the showcase is mounted so the
  // product looks like itself, restore on unmount.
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
    if (SCREEN_BY_SLUG[next]) navigate(`/showcase/spv/${next}`);
  };

  return (
    <div style={{ position: 'relative', height: '100%' }}>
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
