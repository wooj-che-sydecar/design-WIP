import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

const ELEV = [['0', '--elev-0'], ['1', '--elev-1'], ['2', '--elev-2'], ['3', '--elev-3'], ['4', '--elev-4']];

export default function ElevationPage() {
  return (
    <DocSection id="elevation" title="Elevation" desc="The only depth source — five steps of shadow">
      <Specimen label="ELEVATION" name="Elevation scale" span={12} spec={<Token>--elev-0 → --elev-4</Token>}>
        {ELEV.map(([n, v]) => (
          <div key={n} style={{
            width: 140, height: 80, background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)',
            boxShadow: `var(${v})`, display: 'flex', alignItems: 'flex-end', padding: 12,
          }}>
            <span className="t-mono fg-subtle" style={{ fontSize: 10 }}>elev-{n}</span>
          </div>
        ))}
      </Specimen>
    </DocSection>
  );
}
