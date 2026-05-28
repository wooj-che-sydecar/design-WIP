import { Badge } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function BadgePage() {
  return (
    <DocSection id="badge" title="Badge" desc="Status and inline labels">
      <Specimen label="BADGE" name="Variants" span={12}
        spec={<Token>positive · warning · danger · info · neutral · brand · dot · square</Token>}>
        <Badge variant="positive">Fully funded</Badge>
        <Badge variant="warning" dot>Needs to fund</Badge>
        <Badge variant="danger" dot>Failed</Badge>
        <Badge variant="info" dot>Drafted</Badge>
        <Badge variant="neutral">Neutral</Badge>
        <Badge variant="brand">Next up</Badge>
        <Badge variant="positive" square>Square</Badge>
      </Specimen>
    </DocSection>
  );
}
