import { DocSection, Specimen } from '../../../docs/DocKit.jsx';

const RADII = [['xs', '--radius-xs'], ['sm', '--radius-sm'], ['md', '--radius-md'], ['lg', '--radius-lg'], ['xl', '--radius-xl'], ['2xl', '--radius-2xl'], ['pill', '--radius-pill']];
const BORDERS = [['subtle', '--border-subtle'], ['default', '--border-default'], ['strong', '--border-strong']];

export default function RadiiPage() {
  return (
    <DocSection id="radii" title="Radii & borders" desc="Corner radius scale and stroke weights">
      <Specimen label="RADII" name="Border radius" span={8} block desc="Responds to the Radius control">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          {RADII.map(([n, v]) => (
            <div key={n} style={{ textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, background: 'var(--brand-primary)', borderRadius: `var(${v})` }} />
              <div className="t-mono fg-subtle" style={{ fontSize: 10, marginTop: 6 }}>{n}</div>
            </div>
          ))}
        </div>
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
  );
}
