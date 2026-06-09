import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function FigmaPage() {
  return (
    <DocSection id="figma" title="Figma export" desc="How the code's primitive tokens become Figma variables">
      <Specimen label="EXPORT" name="Generate the token file" span={12} block
        spec={<Token>npm run tokens:figma</Token>}>
        <div className="t-body-sm fg-muted" style={{ lineHeight: 1.6 }}>
          Reads the primitive custom properties from <span className="t-mono">src/tokens.css</span>
          {' '}(color scales, spacing, radii, type, and elevation — everything in <span className="t-mono">:root</span>
          {' '}above the semantic layer) and writes two files: <span className="t-mono">design/figma-primitives.json</span>
          {' '}and <span className="t-mono">design/figma-typography.json</span> — self-contained composite text
          styles for both the GT America and Gestura ramps, each mapping 1:1 to a Figma text style.
          Re-run after editing tokens to keep Figma in sync.
        </div>
      </Specimen>
      <Specimen label="FLAGS" name="Output formats" span={12} block>
        <table className="sd-table" style={{ width: '100%' }}>
          <thead>
            <tr><th>Flag</th><th>Effect</th></tr>
          </thead>
          <tbody>
            <tr><td><span className="t-mono fg-muted">(none)</span></td><td>Tokens Studio format — imports as a <span className="t-mono">primitives</span> collection.</td></tr>
            <tr><td><span className="t-mono fg-muted">--format dtcg</span></td><td>W3C DTCG (<span className="t-mono">$type</span>/<span className="t-mono">$value</span>) for native variable-import plugins.</td></tr>
            <tr><td><span className="t-mono fg-muted">--shadows</span></td><td>Also emit <span className="t-mono">--elev-*</span> and <span className="t-mono">--stroke-*</span> as <span className="t-mono">boxShadow</span> tokens. <strong>On by default</strong> via <span className="t-mono">npm run tokens:figma</span>.</td></tr>
          </tbody>
        </table>
      </Specimen>
      <Specimen label="IMPORT" name="Bring it into Figma" span={12} block>
        <ol style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }} className="t-body">
          <li>In Figma, open the <strong>Tokens Studio for Figma</strong> plugin.</li>
          <li>Tokens → Load → select <span className="t-mono">design/figma-primitives.json</span> and <span className="t-mono">design/figma-typography.json</span>.</li>
          <li>Click <strong>Create Variables</strong> for primitives; apply the <span className="t-mono">typescale</span> set as text styles.</li>
        </ol>
        <div className="t-body-sm fg-muted" style={{ marginTop: 12 }}>
          Families resolve to single names (GT America, Gestura Display/Headline/Text) — those fonts
          must be available in Figma for the text styles to bind. Only primitives are exported; the
          semantic layer and its light/dark modes stay in code.
        </div>
      </Specimen>
      <Specimen label="REFERENCE" name="Foundations screenshots" span={12} block
        spec={<Token>npm run shots:foundations</Token>}>
        <div className="t-body-sm fg-muted" style={{ lineHeight: 1.6 }}>
          Captures the five foundations pages (color, typography, spacing, radii, elevation) in
          light + dark to <span className="t-mono">design/foundations/</span> — committed reference
          images that travel with the token export.
        </div>
      </Specimen>
    </DocSection>
  );
}
