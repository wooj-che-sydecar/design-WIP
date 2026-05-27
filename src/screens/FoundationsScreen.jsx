import { DocSection, Specimen, Swatch, Token } from '../docs/DocKit.jsx';

/* ── Token data ─────────────────────────────────────────────────────────── */
const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const scale = (prefix) => STOPS.map(s => ({ name: String(s), varName: `--${prefix}-${s}`, value: `var(--${prefix}-${s})` }));

const BRAND = [
  { name: 'Primary', varName: '--brand-primary', value: 'var(--brand-primary)' },
  { name: 'Vibrant', varName: '--brand-vibrant', value: 'var(--brand-vibrant)' },
  { name: 'Accent', varName: '--brand-accent', value: 'var(--brand-accent)' },
];

const SEMANTIC = [
  ['Surface', '--bg-surface'], ['Surface 2', '--bg-surface-2'], ['Canvas', '--bg-canvas'],
  ['Sunken', '--bg-sunken'], ['Inverse', '--bg-inverse'], ['Primary CTA', '--primary-bg'],
  ['Accent CTA', '--brand-accent'], ['Positive', '--positive-bg'], ['Warning', '--warning-bg'],
  ['Danger', '--danger-bg'], ['Info', '--info-bg'],
];

const TYPE_RAMP = [
  ['Display L', 't-display-lg', 'Create a new SPV'],
  ['Display', 't-display', 'Create a new SPV'],
  ['Heading 1', 't-h1', 'Investor capital table'],
  ['Heading 2', 't-h2', 'What is your SPV investing in?'],
  ['Heading 3', 't-h3', 'Section title'],
  ['Heading 4', 't-h4', 'Card heading'],
  ['Body Large', 't-body-lg', 'Sydecar handles fund admin, capital movement, and tax for SPVs.'],
  ['Body', 't-body', 'The full registered legal name of the investment target.'],
  ['Body Small', 't-body-sm', 'Funds must be transferred in USD.'],
  ['Caption', 't-caption', 'Closed · 3 hours ago'],
  ['Micro', 't-micro', 'Section label'],
];

const SPACING = [['1', 4], ['2', 8], ['3', 12], ['4', 16], ['5', 20], ['6', 24], ['7', 32], ['8', 40], ['9', 48], ['10', 64], ['11', 80], ['12', 96]];
const RADII = [['xs', '--radius-xs'], ['sm', '--radius-sm'], ['md', '--radius-md'], ['lg', '--radius-lg'], ['xl', '--radius-xl'], ['2xl', '--radius-2xl'], ['pill', '--radius-pill']];
const ELEV = [['0', '--elev-0'], ['1', '--elev-1'], ['2', '--elev-2'], ['3', '--elev-3'], ['4', '--elev-4']];
const BORDERS = [['subtle', '--border-subtle'], ['default', '--border-default'], ['strong', '--border-strong']];

/* ── Helpers ────────────────────────────────────────────────────────────── */
function SwatchRow({ label, items, height = 40 }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div className="t-body-sm" style={{ fontWeight: 500, marginBottom: 8 }}>{label}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: 6 }}>
        {items.map(it => (
          <div key={it.varName} style={{ minWidth: 0 }}>
            <div style={{ height, borderRadius: 'var(--radius-sm)', background: it.value, border: '1px solid var(--border-subtle)' }} />
            <div className="t-mono fg-subtle" style={{ fontSize: 9, marginTop: 4, textAlign: 'center' }}>{it.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FoundationsBoard() {
  return (
    <>
      <DocSection id="color" title="Color" desc="Primitives mapped to semantic tokens">
        <Specimen label="BRAND" name="Brand" span={12} block spec={<Token>--brand-primary · --brand-vibrant · --brand-accent</Token>}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {BRAND.map(b => <Swatch key={b.varName} {...b} height={72} />)}
          </div>
        </Specimen>
        <Specimen label="SCALES" name="Tonal scales" span={12} block spec={<Token>50 → 900</Token>}>
          <SwatchRow label="Primary" items={scale('primary')} />
          <SwatchRow label="Grey" items={scale('grey')} />
          <SwatchRow label="Neutral" items={scale('neutral')} />
          <SwatchRow label="Red" items={scale('red')} />
          <SwatchRow label="Amber" items={scale('amber')} />
          <SwatchRow label="Green" items={scale('green')} />
          <SwatchRow label="Blue" items={scale('blue')} />
        </Specimen>
        <Specimen label="SEMANTIC" name="Semantic mapping" span={12} block desc="Re-maps live with the Theme control">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
            {SEMANTIC.map(([name, v]) => <Swatch key={v} name={name} varName={v} value={`var(${v})`} />)}
          </div>
        </Specimen>
      </DocSection>

      <DocSection id="type" title="Type" desc="Roobert for display, Inter for body">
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

      <DocSection id="layout" title="Spacing · Radii · Elevation" desc="4-based grid and surface depth">
        <Specimen label="SPACING" name="Spacing scale" span={6} block spec={<Token>--space-1 → --space-12</Token>}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {SPACING.map(([n, px]) => (
              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="t-mono fg-subtle" style={{ fontSize: 10, width: 64 }}>space-{n}</span>
                <span style={{ height: 12, width: px, background: 'var(--brand-primary)', borderRadius: 'var(--radius-xs)' }} />
                <span className="t-caption fg-muted">{px}px</span>
              </div>
            ))}
          </div>
        </Specimen>
        <Specimen label="RADII" name="Border radius" span={6} block desc="Responds to the Radius control">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            {RADII.map(([n, v]) => (
              <div key={n} style={{ textAlign: 'center' }}>
                <div style={{ width: 56, height: 56, background: 'var(--brand-primary)', borderRadius: `var(${v})` }} />
                <div className="t-mono fg-subtle" style={{ fontSize: 10, marginTop: 6 }}>{n}</div>
              </div>
            ))}
          </div>
        </Specimen>
        <Specimen label="ELEVATION" name="Elevation" span={8} spec={<Token>--elev-0 → --elev-4</Token>}>
          {ELEV.map(([n, v]) => (
            <div key={n} style={{
              width: 120, height: 64, background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
              boxShadow: `var(${v})`, display: 'flex', alignItems: 'flex-end', padding: 10,
            }}>
              <span className="t-mono fg-subtle" style={{ fontSize: 10 }}>elev-{n}</span>
            </div>
          ))}
        </Specimen>
        <Specimen label="BORDERS" name="Borders" span={4}>
          {BORDERS.map(([n, v]) => (
            <div key={n} style={{ textAlign: 'center' }}>
              <div style={{ width: 64, height: 48, borderRadius: 'var(--radius-md)', border: `1px solid var(${v})`, background: 'var(--bg-surface)' }} />
              <div className="t-mono fg-subtle" style={{ fontSize: 10, marginTop: 6 }}>{n}</div>
            </div>
          ))}
        </Specimen>
      </DocSection>
    </>
  );
}
