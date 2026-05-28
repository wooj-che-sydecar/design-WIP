import { useState } from 'react';
import { Tabs } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

function TabsDemo() {
  const [v, setV] = useState('Investors');
  return <Tabs items={['Checklist', 'Investment Info', 'Investors', 'Updates']} value={v} onChange={setV} />;
}

export default function TabsPage() {
  return (
    <DocSection id="tabs" title="Tabs" desc="Switch between sibling views within a screen">
      <Specimen label="TABS" name="Tabs" span={12} block spec={<Token>{'<Tabs items value onChange />'}</Token>}>
        <TabsDemo />
      </Specimen>
    </DocSection>
  );
}
