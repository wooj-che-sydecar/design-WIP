import { DocSection, Specimen, Swatch, Token } from '../../../docs/DocKit.jsx';

const STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const scale = (prefix) => STOPS.map(s => ({ name: String(s), varName: `--${prefix}-${s}`, value: `var(--${prefix}-${s})` }));

const BRAND = [
  { name: 'Primary', varName: '--brand-primary', value: 'var(--brand-primary)' },
  { name: 'Vibrant', varName: '--brand-vibrant', value: 'var(--brand-vibrant)' },
  { name: 'Accent',  varName: '--brand-accent',  value: 'var(--brand-accent)' },
];

const SEMANTIC = [
  ['Surface', '--bg-surface'], ['Surface 2', '--bg-surface-2'], ['Canvas', '--bg-canvas'],
  ['Sunken', '--bg-sunken'], ['Inverse', '--bg-inverse'], ['Primary CTA', '--primary-bg'],
  ['Accent CTA', '--brand-accent'], ['Positive', '--positive-bg'], ['Warning', '--warning-bg'],
  ['Danger', '--danger-bg'], ['Info', '--info-bg'],
];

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

export default function ColorPage() {
  return (
    <DocSection id="color" title="Color" desc="Primitives mapped to semantic tokens">
      <Specimen label="BRAND" name="Brand" span={12} block spec={<Token>--brand-primary · --brand-vibrant · --brand-accent</Token>}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {BRAND.map(b => <Swatch key={b.varName} {...b} height={72} />)}
        </div>
      </Specimen>
      <Specimen label="SCALES" name="Tonal scales" span={12} block spec={<Token>50 → 900</Token>}>
        <SwatchRow label="Primary" items={scale('primary')} />
        <SwatchRow label="Grey"    items={scale('grey')} />
        <SwatchRow label="Neutral" items={scale('neutral')} />
        <SwatchRow label="Red"     items={scale('red')} />
        <SwatchRow label="Amber"   items={scale('amber')} />
        <SwatchRow label="Green"   items={scale('green')} />
        <SwatchRow label="Blue"    items={scale('blue')} />
      </Specimen>
      <Specimen label="SEMANTIC" name="Semantic mapping" span={12} block desc="Re-maps live with the Theme control">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {SEMANTIC.map(([name, v]) => <Swatch key={v} name={name} varName={v} value={`var(${v})`} />)}
        </div>
      </Specimen>
    </DocSection>
  );
}
