import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function FigmaPage() {
  return (
    <DocSection id="figma" title="Figma export" desc="How the code's primitive tokens become Figma variables">
      <Specimen label="EXPORT" name="Generate the token file" span={12} block
        spec={<Token>npm run tokens:figma</Token>}>
        <div className="t-body-sm fg-muted" style={{ lineHeight: 1.6 }}>
          Reads the primitive custom properties from <span className="t-mono">src/tokens.css</span>
          {' '}(the color scales, spacing, radii, and type — everything in <span className="t-mono">:root</span>
          {' '}above the semantic layer) and writes <span className="t-mono">design/figma-primitives.json</span>.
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
            <tr><td><span className="t-mono fg-muted">--shadows</span></td><td>Also emit <span className="t-mono">--elev-*</span> and <span className="t-mono">--stroke-*</span> as <span className="t-mono">boxShadow</span> tokens.</td></tr>
          </tbody>
        </table>
      </Specimen>
      <Specimen label="IMPORT" name="Bring it into Figma" span={12} block>
        <ol style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }} className="t-body">
          <li>In Figma, open the <strong>Tokens Studio for Figma</strong> plugin.</li>
          <li>Tokens → Load → single file → select <span className="t-mono">design/figma-primitives.json</span>.</li>
          <li>Click <strong>Create Variables</strong> to generate the native variable collection.</li>
        </ol>
        <div className="t-body-sm fg-muted" style={{ marginTop: 12 }}>
          Only primitives are exported; the semantic layer and its light/dark modes stay in code.
        </div>
      </Specimen>
    </DocSection>
  );
}
