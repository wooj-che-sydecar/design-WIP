import { Select } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function SelectPage() {
  return (
    <DocSection id="select" title="Select" desc="Single-choice dropdown">
      <Specimen label="SELECT" name="Variants" span={12} block spec={<Token>options · placeholder · underline</Token>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 320 }}>
          <Select placeholder="Choose a structure" options={['Private company', 'Another SPV or fund', 'Secondary']} />
          <Select underline defaultValue="United States" options={['United States', 'Canada', 'United Kingdom']} />
        </div>
      </Specimen>
    </DocSection>
  );
}
