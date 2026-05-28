import { DocSection, Specimen } from '../../../docs/DocKit.jsx';

const TYPE_RAMP = [
  ['Display L', 't-display-lg', 'Create a new SPV'],
  ['Display',   't-display',    'Create a new SPV'],
  ['Heading 1', 't-h1',         'Investor capital table'],
  ['Heading 2', 't-h2',         'What is your SPV investing in?'],
  ['Heading 3', 't-h3',         'Section title'],
  ['Heading 4', 't-h4',         'Card heading'],
  ['Body Large','t-body-lg',    'Sydecar handles fund admin, capital movement, and tax for SPVs.'],
  ['Body',      't-body',       'The full registered legal name of the investment target.'],
  ['Body Small','t-body-sm',    'Funds must be transferred in USD.'],
  ['Caption',   't-caption',    'Closed · 3 hours ago'],
  ['Micro',     't-micro',      'Section label'],
];

export default function TypographyPage() {
  return (
    <DocSection id="type" title="Typography" desc="Roobert for display, Inter for body">
      <Specimen label="FAMILIES" name="Type families" span={12} block>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          <div style={{ padding: 18, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 48, lineHeight: 1 }}>Aa</div>
            <div className="t-body-sm" style={{ fontWeight: 500, marginTop: 12 }}>Roobert</div>
            <div className="t-mono fg-subtle" style={{ fontSize: 10 }}>--font-display · display & headings</div>
          </div>
          <div style={{ padding: 18, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 48, lineHeight: 1 }}>Aa</div>
            <div className="t-body-sm" style={{ fontWeight: 500, marginTop: 12 }}>Inter</div>
            <div className="t-mono fg-subtle" style={{ fontSize: 10 }}>--font-body · body & UI</div>
          </div>
        </div>
      </Specimen>
      <Specimen label="SCALE" name="Type scale" span={12} block desc="Sizes shift with the Density control">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {TYPE_RAMP.map(([name, cls, sample]) => (
            <div key={cls} style={{
              display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16, alignItems: 'baseline',
              padding: '10px 0', borderBottom: '1px solid var(--border-subtle)',
            }}>
              <div>
                <div className="t-body-sm" style={{ fontWeight: 500 }}>{name}</div>
                <div className="t-mono fg-subtle" style={{ fontSize: 10 }}>.{cls}</div>
              </div>
              <div className={cls} style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{sample}</div>
            </div>
          ))}
        </div>
      </Specimen>
    </DocSection>
  );
}
