import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

const SPACING = [['1', 4], ['2', 8], ['3', 12], ['4', 16], ['5', 20], ['6', 24], ['7', 32], ['8', 40], ['9', 48], ['10', 64], ['11', 80], ['12', 96]];

export default function SpacingPage() {
  return (
    <DocSection id="spacing" title="Spacing" desc="4-based scale used for layout and padding">
      <Specimen label="SCALE" name="Spacing scale" span={12} block spec={<Token>--space-1 → --space-12</Token>}>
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
    </DocSection>
  );
}
