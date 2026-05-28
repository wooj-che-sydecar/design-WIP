import Icon, { iconNames } from '../../../components/Icon.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function IconographyPage() {
  return (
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
  );
}
