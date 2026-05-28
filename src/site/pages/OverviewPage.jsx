import { Badge, Button, Card } from '../../components/index.jsx';

const PRINCIPLES = [
  {
    title: 'Token-driven',
    body: 'Every color, type style, space, radius and shadow resolves to a token. No hard-coded values, no parallel palettes — change a token, the product changes with it.',
  },
  {
    title: 'One ramp, multiple modes',
    body: 'Light and dark themes, three density modes, and three radius modes resolve from the same tokens. The product picks a mode; the system supplies the values.',
  },
  {
    title: 'Semantic over decorative',
    body: 'Components reach for roles (positive, warning, danger, info) — never raw hexes. Re-skinning the brand never reaches into a component.',
  },
  {
    title: 'Proven by a product',
    body: 'The Sydecar SPV product is the reference implementation. Every component you see here is shipped in something real — that\'s the contract.',
  },
];

const WHATS_NEW = [
  ['2026-05', 'Site',         'Restructured around the design system; the SPV product is now the Showcase entry.'],
  ['2026-05', 'Foundations',  'Foundations split into one URL per topic — Color, Typography, Spacing, Radii, Elevation, Iconography.'],
  ['2026-05', 'Components',   'Component pages now live under their own URLs and can be linked to directly.'],
  ['2026-04', 'Tokens',       'Primitive token export for Figma — `npm run tokens:figma`.'],
];

export default function OverviewPage({ navigate, isMobile }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: isMobile ? 32 : 44 }}>
      {/* Hero */}
      <section style={{
        position: 'relative',
        background: 'var(--brand-primary)',
        color: '#fff',
        borderRadius: 'var(--radius-2xl)',
        padding: isMobile ? '32px 24px' : '56px 56px',
        overflow: 'hidden',
      }}>
        <div aria-hidden style={{
          position: 'absolute',
          right: isMobile ? -100 : -140, top: isMobile ? -100 : -140,
          width: isMobile ? 260 : 480, height: isMobile ? 260 : 480,
          borderRadius: 999, background: 'radial-gradient(circle at center, rgba(231,253,102,0.18), rgba(231,253,102,0) 65%)',
        }} />
        <div aria-hidden style={{
          position: 'absolute',
          right: isMobile ? 20 : 40, top: isMobile ? 20 : 40,
          width: isMobile ? 90 : 160, height: isMobile ? 90 : 160,
          borderRadius: 999, border: '1px solid rgba(231,253,102,0.35)',
        }} />
        {!isMobile ? (
          <div aria-hidden style={{
            position: 'absolute',
            right: 100, top: 100,
            width: 80, height: 80,
            borderRadius: 999, background: 'var(--brand-accent)',
          }} />
        ) : null}

        <div className="t-micro" style={{ color: 'var(--brand-accent)', marginBottom: 16, letterSpacing: '.08em', position: 'relative' }}>
          SYDECAR DESIGN SYSTEM
        </div>
        <h1 className="t-display-lg" style={{
          margin: '0 0 16px', maxWidth: 720, color: '#fff', fontWeight: 600,
          fontSize: isMobile ? 36 : undefined,
          lineHeight: isMobile ? 1.1 : undefined,
          position: 'relative',
        }}>
          A token-driven system. Proven by a real product.
        </h1>
        <p className="t-body-lg" style={{ margin: '0 0 28px', maxWidth: 560, color: 'rgba(255,255,255,0.78)', position: 'relative' }}>
          Foundations, components and patterns shared across Sydecar.
          The SPV product is its reference implementation — every component here ships in something real.
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', position: 'relative' }}>
          <Button variant="accent" size="lg" iconRight="arrowR"
            onClick={() => navigate('/foundations/color')}
            style={isMobile ? { width: '100%', justifyContent: 'center' } : undefined}>
            Start with Foundations
          </Button>
          <button className="sd-btn sd-btn--ghost sd-lg"
            style={{
              color: '#fff', borderColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.2)',
              width: isMobile ? '100%' : undefined, justifyContent: 'center',
            }}
            onClick={() => navigate('/showcase/dashboard')}>
            Open the showcase →
          </button>
        </div>
      </section>

      {/* Principles */}
      <section>
        <h2 className="t-h2" style={{ margin: '0 0 16px' }}>Principles</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {PRINCIPLES.map(p => (
            <Card key={p.title} style={{ padding: 24 }}>
              <h3 className="t-h4" style={{ margin: '0 0 8px' }}>{p.title}</h3>
              <p className="t-body-sm fg-muted" style={{ margin: 0 }}>{p.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Showcase callout */}
      <section>
        <Card elev style={{ padding: isMobile ? 24 : 32, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            <Badge variant="brand">Showcase</Badge>
            <h2 className="t-h2" style={{ margin: '12px 0 8px' }}>Sydecar SPV — the reference implementation</h2>
            <p className="t-body fg-muted" style={{ margin: 0, maxWidth: 560 }}>
              The product where this system ships. Dashboard, deal creation, capital tracking, fees, investor profile.
              Open it to see how the foundations and components fit together at the screen level.
            </p>
          </div>
          <Button variant="primary" iconRight="arrowR"
            onClick={() => navigate('/showcase/dashboard')}
            style={isMobile ? { width: '100%', justifyContent: 'center' } : undefined}>
            Open the showcase
          </Button>
        </Card>
      </section>

      {/* What's new */}
      <section>
        <h2 className="t-h2" style={{ margin: '0 0 16px' }}>What&rsquo;s new</h2>
        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
        }}>
          {WHATS_NEW.map(([when, area, body], i) => (
            <div key={i} style={isMobile ? {
              display: 'flex', flexDirection: 'column', gap: 4,
              padding: '14px 16px',
              borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)',
            } : {
              display: 'grid',
              gridTemplateColumns: '88px 120px 1fr',
              gap: 16, alignItems: 'baseline',
              padding: '14px 18px',
              borderTop: i === 0 ? 'none' : '1px solid var(--border-subtle)',
            }}>
              {isMobile ? (
                <>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
                    <span className="t-mono fg-subtle" style={{ fontSize: 11 }}>{when}</span>
                    <span className="t-body-sm" style={{ fontWeight: 500 }}>{area}</span>
                  </div>
                  <span className="t-body-sm fg-muted">{body}</span>
                </>
              ) : (
                <>
                  <span className="t-mono fg-subtle" style={{ fontSize: 11 }}>{when}</span>
                  <span className="t-body-sm" style={{ fontWeight: 500 }}>{area}</span>
                  <span className="t-body-sm fg-muted">{body}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
