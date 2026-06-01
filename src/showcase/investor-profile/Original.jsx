import { useState } from 'react';
import { Button, Card, Checkbox, Input, Select } from '../../components/index.jsx';
import Icon from '../../components/Icon.jsx';
import { Section, SegmentedOption, Sidebar, Topbar } from '../../components/Shell.jsx';
import { useIsMobile } from '../../site/useIsMobile.js';

const COUNTRIES = ['United States of America', 'Canada', 'United Kingdom', 'France', 'Germany'];
const US_STATES = ['California', 'New York', 'Texas', 'Florida', 'Washington', 'Massachusetts'];
const ACCREDITATION = [
  'Net worth over $1M',
  'Income over $200k (individual) / $300k (joint)',
  'Series 7, 65, or 82 license holder',
  'Family office with $5M+ AUM',
];
const ENTITY_LEGAL_TYPE = ['IRA or business entity', 'Trust', 'Individual'];
const ENTITY_TYPES = ['LLC', 'C-Corp', 'S-Corp', 'Limited Partnership', 'General Partnership'];
const TAX_CLASS = ['Partnership', 'C-Corp', 'S-Corp', 'Disregarded entity', 'Other'];
const BANK_LOCATIONS = ['United States', 'Canada', 'United Kingdom', 'European Union', 'Other'];

function FieldLabel({ children, hint }) {
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
      <span className="t-micro" style={{ color: 'var(--fg-muted)' }}>{children}</span>
      {hint ? <span className="t-caption fg-subtle">{hint}</span> : null}
    </div>
  );
}

function UField({ label, hint, children, style }) {
  return (
    <div style={style}>
      {label ? <FieldLabel hint={hint}>{label}</FieldLabel> : null}
      {children}
    </div>
  );
}

function EINField({ placeholder }) {
  const [shown, setShown] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <Input underline type={shown ? 'text' : 'password'} placeholder={placeholder} style={{ paddingRight: 32 }} />
      <button
        type="button"
        onClick={() => setShown(s => !s)}
        style={{
          position: 'absolute', right: 0, top: '50%',
          transform: 'translateY(-50%)',
          background: 'transparent', border: 0, padding: 6, cursor: 'pointer',
          color: 'var(--fg-muted)',
        }}>
        <Icon name={shown ? 'eyeOff' : 'eye'} size={16} />
      </button>
    </div>
  );
}

function PhoneField() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '76px 1fr', gap: 12, alignItems: 'end' }}>
      <Select underline defaultValue="+1" options={['+1', '+44', '+33', '+49', '+86', '+91']} />
      <Input underline placeholder="(123) 456-7890" />
    </div>
  );
}

function FileDrop({ accept = 'JPEG, JPG, PDF, PNG (max 15 MB)' }) {
  return (
    <button type="button" style={{
      width: '100%', background: 'transparent',
      border: '1.25px dashed var(--field-border)',
      borderRadius: 'var(--radius-md)',
      padding: '28px 16px',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      cursor: 'pointer', color: 'var(--fg-default)', textAlign: 'center',
    }}>
      <Icon name="upload" size={20} style={{ color: 'var(--fg-muted)' }} />
      <div className="t-body-md">
        <span style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>Click to upload</span>{' '}
        <span style={{ fontWeight: 400, color: 'var(--fg-muted)' }}>or drag and drop</span>
      </div>
      <div className="t-caption fg-subtle">{accept}</div>
    </button>
  );
}

function TwoCol({ children, style }) {
  const isMobile = useIsMobile();
  return (
    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 16 : 24, ...style }}>
      {children}
    </div>
  );
}

function AddressBlock({ defaults = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Input underline placeholder="Street Address" defaultValue={defaults.line1 || ''} />
      <Input underline placeholder="Street Address" defaultValue={defaults.line2 || ''} />
      <TwoCol>
        <Select underline placeholder="Select Country" options={COUNTRIES} defaultValue={defaults.country || ''} />
        <Input underline placeholder="City" defaultValue={defaults.city || ''} />
        <Select underline placeholder="Select State" options={US_STATES} defaultValue={defaults.state || ''} />
        <Input underline placeholder="Zip/Postal Code" defaultValue={defaults.zip || ''} />
      </TwoCol>
    </div>
  );
}

export default function InvestorProfileScreen({ onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav }) {
  const [usEntity, setUsEntity] = useState('yes');
  const [own25, setOwn25] = useState('yes');
  const [mailingSame, setMailingSame] = useState(false);
  const [residenceSame, setResidenceSame] = useState(true);

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-surface)' }}>
      <Sidebar active="Profiles and Teams" onNavigate={onNavigate}
        isMobile={isMobile} isOpen={mobileNavOpen} onClose={onCloseMobileNav} />
      <div style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        <Topbar title="New profile" isMobile={isMobile} onToggleNav={onToggleMobileNav} />
        <div style={{
          maxWidth: isMobile ? '100%' : 720, margin: '0 auto',
          padding: isMobile ? '24px 16px 56px' : '48px 32px 96px',
        }}>
          <div className="t-micro fg-muted" style={{ marginBottom: 12 }}>Step 1 of 3 · Investor profile</div>
          <h1 className="t-g-display" style={{ margin: '0 0 40px', fontWeight: 600 }}>
            Hi! Let's create an investor profile.
          </h1>

          <Section title="What legal entity are you investing as?">
            <Select underline defaultValue="IRA or business entity" options={ENTITY_LEGAL_TYPE} />
          </Section>

          <Section title="Tell us about the business entity.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <UField label="LEGAL NAME OF BUSINESS ENTITY, INCLUDING ANY COMMAS">
                <Input underline placeholder="My Investments LLC" />
              </UField>
              <UField label="BUSINESS NAME (DBA)">
                <Input underline placeholder="My Investments LLC" />
              </UField>
            </div>
          </Section>

          <Section title="Which accreditation status best describes the business entity?">
            <Select underline placeholder="Select" options={ACCREDITATION} />
          </Section>

          <Section title="What is the business entity structure?">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <UField label="IS THIS A US ENTITY?">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 360 }}>
                  <SegmentedOption checked={usEntity === 'yes'} onClick={() => setUsEntity('yes')}>Yes</SegmentedOption>
                  <SegmentedOption checked={usEntity === 'no'} onClick={() => setUsEntity('no')}>No</SegmentedOption>
                </div>
              </UField>
              <UField label="ENTITY TYPE">
                <Select underline placeholder="Entity Type" options={ENTITY_TYPES} />
              </UField>
              <UField label="TAX CLASSIFICATION">
                <Select underline placeholder="Select One" options={TAX_CLASS} />
              </UField>
              <UField label="STATE OF INCORPORATION">
                <Select underline placeholder="Select One" options={US_STATES} />
              </UField>
              <UField label="ENTITY EIN">
                <EINField placeholder="Entity EIN" />
              </UField>
              <UField label="RE-ENTER ENTITY EIN">
                <EINField placeholder="Re-enter Entity EIN" />
              </UField>
            </div>
          </Section>

          <Section title="Where is the entity's primary bank located?">
            <p className="t-body-sm fg-muted" style={{ margin: '-8px 0 16px', maxWidth: 560 }}>
              Please provide an answer for the bank that you will be transferring funds
              from when investing through Sydecar.
            </p>
            <Select underline placeholder="Select One" options={BANK_LOCATIONS} />
          </Section>

          <Section title="What is the business entity's contact information?">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <UField label="BUSINESS PHONE NUMBER">
                <PhoneField />
              </UField>
              <UField label="BUSINESS ADDRESS">
                <AddressBlock defaults={{
                  line1: '1111 Juniper Lane',
                  country: 'United States of America',
                  city: 'Berkeley',
                  state: 'California',
                  zip: '94704',
                }} />
              </UField>
              <Checkbox
                checked={mailingSame}
                onChange={(e) => setMailingSame(e.target.checked)}
                label={<span>[Entity Name]'s mailing address is the same as the address above.</span>}
              />
              {!mailingSame && (
                <UField label="MAILING ADDRESS">
                  <AddressBlock />
                </UField>
              )}
            </div>
          </Section>

          <Section title="Do any of these unusual circumstances apply to [business legal name]?">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Checkbox label="[Entity name] was formed for the sole purpose of investing in this deal." />
              <Checkbox label={
                <span>
                  This entity is considered a "benefit plan investor" (<a style={{ color: 'var(--fg-default)', textDecoration: 'underline' }}>Benefit Plan Investor</a>) subject
                  to the <a style={{ color: 'var(--fg-default)', textDecoration: 'underline' }}>Employee Retirement Income Security Act of 1974 (ERISA)</a>, or{' '}
                  <a style={{ color: 'var(--fg-default)', textDecoration: 'underline' }}>Section 4975 of the Internal Revenue Code of 1986.</a>
                </span>
              } />
            </div>
          </Section>

          <Section title="Tell us about yourself as the entity control person.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <TwoCol>
                <UField label="LEGAL FIRST NAME">
                  <Input underline placeholder="First name" />
                </UField>
                <UField label="LEGAL LAST NAME">
                  <Input underline placeholder="Last name" />
                </UField>
                <UField label="DATE OF BIRTH">
                  <Input underline placeholder="mm/dd/yyyy" />
                </UField>
                <UField label="PHONE NUMBER">
                  <PhoneField />
                </UField>
              </TwoCol>
              <UField label="COUNTRY OF CITIZENSHIP">
                <Select underline defaultValue="United States" options={['United States', ...COUNTRIES.filter(c => c !== 'United States of America')]} />
              </UField>
              <UField label="SSN">
                <Input underline placeholder="Social Security Number" />
                <p className="t-body-sm fg-muted" style={{ margin: '10px 0 0', maxWidth: 600 }}>
                  Social Security Number (SSN) is required by investors for banking compliance
                  purposes because it serves as a unique identifier that allows us to verify your
                  identity and report taxable transactions to the Internal Revenue Service (IRS).
                </p>
              </UField>
            </div>
          </Section>

          <Section title="Where is your primary bank located?">
            <p className="t-body-sm fg-muted" style={{ margin: '-8px 0 16px', maxWidth: 560 }}>
              Please provide an answer for the bank that you will be transferring funds from
              when investing through Sydecar.
            </p>
            <Select underline placeholder="Select One" options={BANK_LOCATIONS} />
          </Section>

          <Section title="Where is your primary residence?">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Checkbox
                checked={residenceSame}
                onChange={(e) => setResidenceSame(e.target.checked)}
                label="Primary Residence is the same as Business Address"
              />
              {!residenceSame && <AddressBlock />}
              {residenceSame && (
                <Checkbox label="My mailing address is the same as the address above" defaultChecked />
              )}
            </div>
          </Section>

          <Section title="Upload ID documents">
            <p className="t-body-sm fg-muted" style={{ margin: '-8px 0 20px', maxWidth: 600 }}>
              When uploading the photo please ensure that both the identification number,
              and the issuing state or jurisdiction of the identification document, are
              clearly visible.
            </p>
            <UField label="PHOTO ID (DRIVERS LICENSE, STATE/LOCAL/TRIBE-ISSUED ID OR PASSPORT)">
              <FileDrop />
            </UField>
          </Section>

          <Section title="What is your title at the entity?">
            <Input underline placeholder="Enter title" />
            <p className="t-body-sm fg-muted" style={{ margin: '10px 0 0' }}>
              You must have signing authority for this entity.
            </p>
          </Section>

          <Section title="Do you directly or indirectly own 25% or more of [Entity name]?">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 360 }}>
              <SegmentedOption checked={own25 === 'yes'} onClick={() => setOwn25('yes')}>Yes</SegmentedOption>
              <SegmentedOption checked={own25 === 'no'} onClick={() => setOwn25('no')}>No</SegmentedOption>
            </div>
          </Section>

          <Card style={{ padding: 20, background: 'var(--bg-surface-2)', marginBottom: 40 }}>
            <Checkbox label='I certify that I am not a "Bad Actor" and I will notify Sydecar should circumstances arise that would make this certification untrue.' />
          </Card>

          <div style={{ display: 'flex', alignItems: 'center', marginTop: 16 }}>
            <Button variant="ghost" onClick={() => onNavigate && onNavigate('Dashboard')}>Cancel</Button>
            <div style={{ flex: 1 }} />
            <Button variant="primary" size="lg">Continue</Button>
          </div>

          <div style={{ marginTop: 56, paddingTop: 24, borderTop: '1px solid var(--border-subtle)', color: 'var(--fg-muted)' }}>
            <p className="t-body-sm" style={{ margin: '0 0 12px' }}>
              Sydecar is not a registered broker-dealer or investment advisor. Sydecar does not
              give investment advice, endorsement, analysis or recommendations with respect to
              any securities.
            </p>
            <p className="t-body-sm" style={{ margin: '0 0 12px' }}>
              Securities offered on this site, and all information relating to investments of
              any company, funds, or other investment vehicles are the sole responsibility of
              the applicable issuer of such securities.
            </p>
            <p className="t-body-sm" style={{ margin: 0 }}>
              Please review our full financial disclaimer{' '}
              <a style={{ color: 'var(--fg-default)', textDecoration: 'underline' }}>here</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
