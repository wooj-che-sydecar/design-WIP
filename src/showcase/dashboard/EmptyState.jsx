import { Avatar, Badge, Button, Card } from '../../components/index.jsx';
import Icon from '../../components/Icon.jsx';
import { Sidebar, Topbar } from '../../components/Shell.jsx';

export default function EmptyStateScreen({ onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav }) {
  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-surface)' }}>
      <Sidebar active="Dashboard" onNavigate={onNavigate}
        isMobile={isMobile} isOpen={mobileNavOpen} onClose={onCloseMobileNav} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Topbar title="Dashboard" isMobile={isMobile} onToggleNav={onToggleMobileNav} />
        <div style={{ flex: 1, overflow: 'auto', padding: isMobile ? '20px 16px' : '40px 32px' }}>
          <div style={{ maxWidth: 1080, margin: '0 auto' }}>
            {/* Hero */}
            <div style={{
              position: 'relative',
              background: 'var(--brand-primary)',
              color: '#fff',
              borderRadius: 'var(--radius-2xl)',
              padding: isMobile ? '32px 20px' : '56px 56px 56px',
              overflow: 'hidden',
              marginBottom: isMobile ? 32 : 40,
            }}>
              <div style={{
                position: 'absolute',
                right: isMobile ? -100 : -140, top: isMobile ? -100 : -140,
                width: isMobile ? 260 : 480, height: isMobile ? 260 : 480,
                borderRadius: 999, background: 'radial-gradient(circle at center, rgba(231,253,102,0.15), rgba(231,253,102,0) 65%)',
              }} />
              <div style={{
                position: 'absolute',
                right: isMobile ? -30 : -40, top: isMobile ? -30 : -40,
                width: isMobile ? 160 : 280, height: isMobile ? 160 : 280,
                borderRadius: 999, border: '1px solid rgba(231,253,102,0.25)',
              }} />
              <div style={{
                position: 'absolute',
                right: isMobile ? 20 : 40, top: isMobile ? 20 : 40,
                width: isMobile ? 90 : 160, height: isMobile ? 90 : 160,
                borderRadius: 999, border: '1px solid rgba(231,253,102,0.35)',
              }} />
              {!isMobile ? (
                <div style={{
                  position: 'absolute',
                  right: 100, top: 100,
                  width: 80, height: 80,
                  borderRadius: 999, background: 'var(--brand-accent)',
                }} />
              ) : null}

              <div className="t-micro" style={{ color: 'var(--brand-accent)', marginBottom: 16, letterSpacing: '.08em', position: 'relative' }}>WELCOME, BAKER</div>
              <h1 className="t-g-display-lg" style={{
                margin: '0 0 16px', maxWidth: 640, color: '#fff', fontWeight: 600,
                fontSize: isMobile ? 28 : undefined,
                lineHeight: isMobile ? 1.15 : undefined,
                position: 'relative',
              }}>
                Launch your first SPV in under five minutes.
              </h1>
              <p className="t-body-lg" style={{ margin: '0 0 28px', maxWidth: 540, color: 'rgba(255,255,255,0.78)', position: 'relative' }}>
                We handle entity formation, KYC, capital movement, and tax filings.
                You handle the conviction. Start with a private company, a fund, or a secondary.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', position: 'relative' }}>
                <Button variant="accent" size="lg" iconRight="arrowR"
                  onClick={() => onNavigate && onNavigate('CreateSPV')}
                  style={isMobile ? { width: '100%', justifyContent: 'center' } : undefined}>
                  Create your first SPV
                </Button>
                <button className="sd-btn sd-btn--ghost sd-lg"
                  style={{
                    color: '#fff', borderColor: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.2)',
                    width: isMobile ? '100%' : undefined, justifyContent: 'center',
                  }}>
                  Watch the 90-second tour
                </button>
              </div>
            </div>

            {/* Get set up */}
            <div style={{ marginBottom: isMobile ? 32 : 40 }}>
              <h2 className="t-g-h2" style={{ margin: '0 0 16px' }}>Get set up</h2>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: 16 }}>
                {[
                  { step: '01', title: 'Complete your profile', desc: 'Add legal name, citizenship, and banking country. Used for KYC and on deal documents.', cta: 'Add profile details', done: true, screen: 'InvestorProfile' },
                  { step: '02', title: 'Invite your team', desc: 'Co-leads, finance, and counsel can manage deals and view documents alongside you.', cta: 'Invite teammates', done: false, screen: null },
                  { step: '03', title: 'Launch your first deal', desc: 'Pick the structure and target. We pre-fill the LLCA, subscription docs, and bank.', cta: 'Create SPV', done: false, primary: true, screen: 'CreateSPV' },
                ].map(c => (
                  <Card key={c.step} style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
                      <span className="t-mono" style={{
                        background: 'var(--bg-surface-2)', color: 'var(--fg-muted)',
                        padding: '4px 8px', borderRadius: 'var(--radius-sm)',
                      }}>{c.step}</span>
                      <div style={{ flex: 1 }} />
                      {c.done ? <Badge variant="positive" dot>Done</Badge> : null}
                      {c.primary ? <Badge variant="brand">Next up</Badge> : null}
                    </div>
                    <h3 className="t-h4" style={{ margin: '0 0 8px' }}>{c.title}</h3>
                    <p className="t-body-sm fg-muted" style={{ margin: '0 0 24px', flex: 1 }}>{c.desc}</p>
                    <div>
                      <Button variant={c.primary ? 'primary' : 'ghost'} iconRight="arrowR"
                        onClick={() => c.screen && onNavigate && onNavigate(c.screen)}>
                        {c.cta}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Empty state */}
            <Card style={{ padding: isMobile ? 32 : 56, textAlign: 'center' }}>
              <div style={{
                width: 56, height: 56, borderRadius: 999,
                background: 'var(--bg-surface-2)',
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 16,
              }}>
                <Icon name="sparkle" size={26} style={{ color: 'var(--brand-vibrant)' }} />
              </div>
              <h3 className="t-h3" style={{ margin: '0 0 8px' }}>No deals yet</h3>
              <p className="t-body fg-muted" style={{ margin: '0 auto 24px', maxWidth: 440 }}>
                Your deals will show up here once you launch your first SPV. You can
                import an existing one — we'll do the paperwork transfer.
              </p>
              <div style={{ display: 'inline-flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                <Button variant="secondary" icon="upload">Import existing SPV</Button>
                <Button variant="primary" icon="plus"
                  onClick={() => onNavigate && onNavigate('CreateSPV')}>
                  Create SPV
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
