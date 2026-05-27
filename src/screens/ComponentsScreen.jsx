import { useState } from 'react';
import {
  Avatar, Badge, Button, Card, Checkbox, Field, Input, Radio, RadioCard,
  SearchField, Select, Tabs, UserPill,
} from '../components/index.jsx';
import Icon, { iconNames } from '../components/Icon.jsx';
import { SegmentedOption } from '../components/Shell.jsx';
import { DocSection, Specimen, VariantGrid, Token } from '../docs/DocKit.jsx';

/* Small stateful demos for the controlled components. */
function TabsDemo() {
  const [v, setV] = useState('Investors');
  return <Tabs items={['Checklist', 'Investment Info', 'Investors', 'Updates']} value={v} onChange={setV} />;
}

function RadioCardDemo() {
  const [v, setV] = useState('private');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
      <RadioCard title="Private company" description="Preferred stock, a SAFE, or a convertible note bought directly."
        selected={v === 'private'} onClick={() => setV('private')} />
      <RadioCard title="Another SPV or fund" description="Launch an SPV that invests into another SPV or VC fund."
        selected={v === 'fund'} onClick={() => setV('fund')} />
    </div>
  );
}

function SegmentedDemo() {
  const [v, setV] = useState('yes');
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%' }}>
      <SegmentedOption checked={v === 'yes'} onClick={() => setV('yes')}>Yes</SegmentedOption>
      <SegmentedOption checked={v === 'no'} onClick={() => setV('no')}>No</SegmentedOption>
    </div>
  );
}

const BTN_VARIANTS = ['primary', 'accent', 'secondary', 'ghost', 'danger'];
const BTN_SIZES = [['Small', 'sm'], ['Default', undefined], ['Large', 'lg']];

const TABLE_ROWS = [
  ['Baker France', 'Baker France', 'positive', 'Fully Funded', 100000],
  ['Pepita Martinez-Fonts', 'Pepita Martinez-Fonts', 'warning', 'Needs to fund', 100000],
  ['Liang Wei Capital', 'Wei Capital LLC', 'info', 'Drafted', 50000],
];

export default function ComponentsBoard() {
  return (
    <>
      <DocSection id="actions" title="Actions" desc="Buttons and triggers">
        <Specimen label="BUTTON" name="Variants × sizes" span={8} block
          spec={<Token>{'<Button variant size icon iconRight disabled />'}</Token>}>
          <VariantGrid
            cols={BTN_SIZES.map(([l]) => l)}
            rows={BTN_VARIANTS.map(variant => ({
              label: variant,
              cells: BTN_SIZES.map(([, size]) => (
                <Button variant={variant} size={size}>Button</Button>
              )),
            }))}
          />
        </Specimen>
        <Specimen label="BUTTON" name="Icons & states" span={4}
          spec={<Token>icon · iconRight · sd-icon · disabled</Token>}>
          <Button variant="primary" icon="plus">Add investor</Button>
          <Button variant="accent" iconRight="arrowR">Create</Button>
          <button className="sd-btn sd-btn--secondary sd-icon" aria-label="Search"><Icon name="search" size={16} /></button>
          <Button variant="primary" disabled>Disabled</Button>
        </Specimen>
      </DocSection>

      <DocSection id="forms" title="Forms & inputs" desc="Capture and selection">
        <Specimen label="FIELD + INPUT" name="Text field" span={4} block
          spec={<Token>{'<Field label help> + <Input/>'}</Token>}>
          <Field label="Company legal name" help="As it appears on incorporation documents.">
            <Input placeholder="e.g., Meridian Software Inc." />
          </Field>
        </Specimen>
        <Specimen label="FIELD" name="Error state" span={4} block>
          <Field label="Email" error="Enter a valid email address.">
            <Input defaultValue="not-an-email" />
          </Field>
        </Specimen>
        <Specimen label="INPUT" name="Underline" span={4} block spec={<Token>underline</Token>}>
          <Input underline placeholder="Underlined input" />
        </Specimen>
        <Specimen label="SELECT" name="Select" span={4} block spec={<Token>options · placeholder · underline</Token>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Select placeholder="Choose a structure" options={['Private company', 'Another SPV or fund', 'Secondary']} />
            <Select underline defaultValue="United States" options={['United States', 'Canada', 'United Kingdom']} />
          </div>
        </Specimen>
        <Specimen label="CHECKBOX / RADIO" name="Selection controls" span={4} block>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Checkbox label="Unchecked" />
            <Checkbox label="Checked" defaultChecked />
            <Radio name="ds-radio" label="Option one" defaultChecked />
            <Radio name="ds-radio" label="Option two" />
          </div>
        </Specimen>
        <Specimen label="SEGMENTED" name="Segmented option" span={4} block>
          <SegmentedDemo />
        </Specimen>
        <Specimen label="RADIO CARD" name="Radio card" span={8} block>
          <RadioCardDemo />
        </Specimen>
        <Specimen label="SEARCH" name="Search field" span={4} block spec={<Token>shortcut="⌘K"</Token>}>
          <SearchField />
        </Specimen>
      </DocSection>

      <DocSection id="data" title="Data display" desc="Status, identity, and figures">
        <Specimen label="BADGE" name="Variants" span={8}
          spec={<Token>positive · warning · danger · info · neutral · brand · dot · square</Token>}>
          <Badge variant="positive">Fully funded</Badge>
          <Badge variant="warning" dot>Needs to fund</Badge>
          <Badge variant="danger" dot>Failed</Badge>
          <Badge variant="info" dot>Drafted</Badge>
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="brand">Next up</Badge>
          <Badge variant="positive" square>Square</Badge>
        </Specimen>
        <Specimen label="AVATAR" name="Sizes" span={4} spec={<Token>size={'{24 | 32 | 40}'}</Token>}>
          <Avatar initials="BF" size={24} />
          <Avatar initials="DT" size={32} />
          <Avatar initials="AK" size={40} />
        </Specimen>
        <Specimen label="USER PILL" name="User pill" span={4}>
          <UserPill count={1} />
          <UserPill count={3} />
        </Specimen>
        <Specimen label="STAT" name="Stat block" span={4} block spec={<Token>.sd-stat</Token>}>
          <div className="sd-stat" style={{ border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <div className="sd-stat-label">Signed</div>
            <div className="sd-stat-value">$200,000</div>
            <div className="sd-stat-sub">$1,000,000 to go</div>
          </div>
        </Specimen>
        <Specimen label="TABLE" name="Data table" span={12} block spec={<Token>.sd-table</Token>}>
          <table className="sd-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Investor</th>
                <th>Investing as</th>
                <th>Status</th>
                <th className="num" style={{ textAlign: 'right' }}>Commitment</th>
              </tr>
            </thead>
            <tbody>
              {TABLE_ROWS.map((r, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <Avatar initials={r[0].split(' ').map(w => w[0]).slice(0, 2).join('')} />
                      <span style={{ fontWeight: 500 }}>{r[0]}</span>
                    </div>
                  </td>
                  <td>{r[1]}</td>
                  <td><Badge variant={r[2]} dot={r[2] !== 'positive'}>{r[3]}</Badge></td>
                  <td className="num" style={{ textAlign: 'right', fontWeight: 500 }}>${r[4].toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Specimen>
      </DocSection>

      <DocSection id="navigation" title="Navigation" desc="Moving through the product">
        <Specimen label="TABS" name="Tabs" span={6} block spec={<Token>{'<Tabs items value onChange />'}</Token>}>
          <TabsDemo />
        </Specimen>
        <Specimen label="BREADCRUMB" name="Filter breadcrumb" span={6} block spec={<Token>.sd-crumbs</Token>}>
          <div className="sd-crumbs">
            <span className="crumb is-active">All</span><Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', opacity: 0.6 }} />
            <span className="crumb">Drafts</span><Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', opacity: 0.6 }} />
            <span className="crumb">Needs to fund</span><Icon name="chev" size={14} style={{ color: 'var(--fg-subtle)', opacity: 0.6 }} />
            <span className="crumb">Closed</span>
          </div>
        </Specimen>
        <Specimen label="SIDEBAR NAV" name="Nav items" span={6} block spec={<Token>.sd-nav-item · .is-active</Token>}>
          <div className="sd-nav" style={{ padding: 0, maxWidth: 220 }}>
            <div className="sd-nav-item is-active"><span className="sd-nav-icon"><Icon name="home" size={18} /></span>Dashboard</div>
            <div className="sd-nav-item"><span className="sd-nav-icon"><Icon name="lead" size={18} /></span>Lead</div>
            <div className="sd-nav-item"><span className="sd-nav-icon"><Icon name="docs" size={18} /></span>Documents</div>
          </div>
        </Specimen>
      </DocSection>

      <DocSection id="containers" title="Containers & surfaces" desc="Grouping and separation">
        <Specimen label="CARD" name="Surface" span={6} spec={<Token>elev</Token>}>
          <Card style={{ padding: 18, width: 180 }}>
            <div className="t-body-md">Flat card</div>
            <div className="t-body-sm fg-muted">border-subtle</div>
          </Card>
          <Card elev style={{ padding: 18, width: 180 }}>
            <div className="t-body-md">Elevated</div>
            <div className="t-body-sm fg-muted">elev-1 shadow</div>
          </Card>
        </Specimen>
        <Specimen label="DIVIDER" name="Divider" span={6} block spec={<Token>.sd-divider</Token>}>
          <div className="t-body-sm">Above the line</div>
          <hr className="sd-divider" style={{ margin: '12px 0' }} />
          <div className="t-body-sm">Below the line</div>
        </Specimen>
      </DocSection>

      <DocSection id="iconography" title="Iconography" desc={`${iconNames.length} line glyphs · 24×24 grid`}>
        <Specimen label="ICON" name="Glyph set" span={12} block spec={<Token>{'<Icon name size stroke />'}</Token>}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 8 }}>
            {iconNames.map(n => (
              <div key={n} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                padding: '14px 8px', background: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
              }}>
                <Icon name={n} size={20} />
                <span className="t-mono fg-subtle" style={{ fontSize: 10 }}>{n}</span>
              </div>
            ))}
          </div>
        </Specimen>
      </DocSection>
    </>
  );
}
