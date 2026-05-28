import { Card } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function CardPage() {
  return (
    <DocSection id="card" title="Card" desc="A surface for grouping related content">
      <Specimen label="CARD" name="Surfaces" span={12} spec={<Token>elev</Token>}>
        <Card style={{ padding: 18, width: 200 }}>
          <div className="t-body-md">Flat card</div>
          <div className="t-body-sm fg-muted">border-subtle</div>
        </Card>
        <Card elev style={{ padding: 18, width: 200 }}>
          <div className="t-body-md">Elevated</div>
          <div className="t-body-sm fg-muted">elev-1 shadow</div>
        </Card>
      </Specimen>
    </DocSection>
  );
}
