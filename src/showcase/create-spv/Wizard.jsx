import { useState } from 'react';
import { Button, Card, Checkbox, Field, Input, RadioCard } from '../../components/index.jsx';
import { Sidebar, Section, SegmentedOption, Topbar } from '../../components/Shell.jsx';

export default function CreateSPVScreen({ onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav }) {
  const [profileConfirmed, setProfileConfirmed] = useState(true);
  const [invKind, setInvKind] = useState('private');
  const [usd, setUsd] = useState('yes');

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-surface)' }}>
      <Sidebar active="Lead" onNavigate={onNavigate}
        isMobile={isMobile} isOpen={mobileNavOpen} onClose={onCloseMobileNav} />
      <div style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        <Topbar title="New deal" isMobile={isMobile} onToggleNav={onToggleMobileNav} />
        <div style={{
          maxWidth: isMobile ? '100%' : 720, margin: '0 auto',
          padding: isMobile ? '24px 16px 56px' : '40px 32px 80px',
        }}>
          <div className="t-micro fg-muted" style={{ marginBottom: 12 }}>Step 2 of 4 · SPV setup</div>
          <h1 className="t-display" style={{ margin: '0 0 32px' }}>Create a new SPV</h1>

          <Section title="Which profile will lead this SPV?">
            <Card style={{ padding: 0 }}>
              <div style={{
                padding: 20, display: 'flex', alignItems: 'center', gap: 12,
                borderBottom: '1px solid var(--border-subtle)',
              }}>
                <input type="radio" defaultChecked
                  style={{
                    appearance: 'none', WebkitAppearance: 'none', margin: 0,
                    width: 18, height: 18, borderRadius: 999,
                    border: '1.5px solid var(--field-border)', background: 'var(--field-bg)',
                    boxShadow: 'inset 0 0 0 5px var(--brand-primary)',
                  }} />
                <div>
                  <div className="t-body-md" style={{ fontWeight: 500 }}>Baker France</div>
                  <div className="t-caption fg-muted">Individual</div>
                </div>
                <div style={{ flex: 1 }} />
                <button className="sd-btn sd-btn--ghost sd-sm">Edit profile</button>
              </div>
              <dl style={isMobile ? {
                margin: 0, padding: 20, display: 'flex', flexDirection: 'column', gap: 14,
              } : {
                margin: 0, padding: 20, display: 'grid', gridTemplateColumns: '160px 1fr', rowGap: 14, columnGap: 24,
              }}>
                {[
                  ['Legal Name', 'Baker France'],
                  ['Citizenship', 'United States'],
                  ['SSN', '•••••1234'],
                  ['Residence Address', '1234 Juniper Lane, San Diego, CA 91111, United States'],
                  ['Mailing Address', '1234 Juniper Lane, San Diego, CA 91111, United States'],
                  ['Banking Country', 'United States'],
                ].map(([k, v]) => (
                  isMobile ? (
                    <div key={k} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <dt className="t-body-sm fg-muted" style={{ margin: 0 }}>{k}</dt>
                      <dd className="t-body" style={{ margin: 0 }}>{v}</dd>
                    </div>
                  ) : (
                    <span key={k} style={{ display: 'contents' }}>
                      <dt className="t-body-sm fg-muted">{k}</dt>
                      <dd className="t-body" style={{ margin: 0 }}>{v}</dd>
                    </span>
                  )
                ))}
              </dl>
              <div style={{ padding: 20, borderTop: '1px solid var(--border-subtle)' }}>
                <Checkbox
                  checked={profileConfirmed}
                  onChange={(e) => setProfileConfirmed(e.target.checked)}
                  label="I confirm the profile information above is correct."
                />
              </div>
            </Card>
          </Section>

          <Section title="What is your SPV investing in?">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <RadioCard
                title="Private Company (Private/Direct Offering)"
                description="Purchase preferred stock, a SAFE or convertible note directly from a private company."
                selected={invKind === 'private'}
                onClick={() => setInvKind('private')}
              />
              <RadioCard
                title="Another SPV or Fund"
                description='Launch an SPV to invest in another SPV or private/VC fund. (Limited to one "fund" and one capital call per Sydecar SPV).'
                selected={invKind === 'fund'}
                onClick={() => setInvKind('fund')}
              />
              <RadioCard
                title="Secondary Transaction"
                description="Acquire company stock, a SAFE or other securities from one or more parties other than the company itself."
                selected={invKind === 'secondary'}
                onClick={() => setInvKind('secondary')}
              />
            </div>
          </Section>

          <Section title="What are you investing in?">
            <Field label="Company legal name" help={
              <>The full registered legal name of the investment target, as it appears on incorporation documents. This may differ from the target company name (e.g., <i>Notion Labs, Inc.</i> rather than <i>Notion</i>).</>
            }>
              <Input placeholder="e.g., Meridian Software Inc." />
            </Field>
          </Section>

          <Section title="How should this deal appear?">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <Field label="Deal display name" help="How this deal appears to investors in Sydecar and in emails. You can customize this to add context, like &quot;Acme Inc, Series B.&quot; Not used in legal documents. The format is auto-generated by Sydecar.">
                <Input placeholder="e.g., Meridian Software Inc. April 2026" />
              </Field>
              <Field label="SPV legal name" help="The legal name of the SPV entity created for this deal. This appears on the LLCA, subscription agreements, and state filings. The format is auto-generated by Sydecar.">
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr' : '1fr auto',
                  gap: 12, alignItems: 'center',
                }}>
                  <Input placeholder="e.g., MSI0426" />
                  <div className="t-body-sm fg-muted" style={{ fontFamily: 'var(--font-mono)' }}>a Series of CGF2021 LLC.</div>
                </div>
              </Field>
            </div>
          </Section>

          <Section title="Will you be using United States Dollars (USD) in your transfers and investments?">
            <div className="t-body-sm fg-muted" style={{ marginBottom: 8 }}>Sydecar currently only supports investments that meet all the following criteria:</div>
            <ul style={{ margin: '0 0 16px 18px', padding: 0, color: 'var(--fg-muted)', fontFamily: 'var(--font-body)', fontSize: 'var(--t-body-sm)', lineHeight: 1.7 }}>
              <li>Funds must be transferred in USD</li>
              <li>Purchases on purchase documents must be in USD</li>
              <li>The denomination of shares must be in USD</li>
            </ul>
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
              <SegmentedOption checked={usd === 'yes'} onClick={() => setUsd('yes')}>Yes</SegmentedOption>
              <SegmentedOption checked={usd === 'no'} onClick={() => setUsd('no')}>No, I'm using a different currency</SegmentedOption>
            </div>
          </Section>

          <Section title="Select all of the industries that may apply to this SPV.">
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 8 }}>
              {['Adult Entertainment', 'Cannabis', 'Cryptocurrency', 'Firearms/Weapons', 'Foreign Financial Institutions', 'Gambling', 'Hard Money Lending', 'Money Service Businesses', 'NFTs', 'Non-Bank Financial Institutions', 'Non-Profit Organizations', 'Pawn Brokers', 'Religious Organizations', 'Third Party Payment Processors'].map(label => (
                <Checkbox key={label} label={label} />
              ))}
              <Checkbox label={<i style={{ color: 'var(--fg-muted)' }}>None of the above</i>} />
            </div>
            <Card style={{ marginTop: 20, padding: 16, background: 'var(--bg-surface-2)' }}>
              <Checkbox label={<>I acknowledge that Sydecar reserves the right to review and terminate services for any reason at any time, including if this investment is involved in shell banks, <a style={{ color: 'var(--brand-primary)' }}>sanctioned and prohibited countries</a> or any illegal activity.</>} />
            </Card>
          </Section>

          <div style={{ display: 'flex', gap: 12, marginTop: 40 }}>
            <Button variant="secondary" onClick={() => onNavigate && onNavigate('Dashboard')}>Cancel</Button>
            <div style={{ flex: 1 }} />
            <Button variant="accent" size="lg" iconRight="arrowR" onClick={() => onNavigate && onNavigate('Fees')}>Create</Button>
          </div>

          <div className="t-caption fg-muted" style={{ marginTop: 24, maxWidth: 560 }}>
            *Please consult your counsel for guidance on permitted participation. Email <a style={{ color: 'var(--brand-primary)' }}>legal@sydecar.io</a> if you need a referral to counsel.
          </div>
        </div>
      </div>
    </div>
  );
}
