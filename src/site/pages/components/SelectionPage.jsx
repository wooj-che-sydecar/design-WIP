import { useState } from 'react';
import { Checkbox, Radio, RadioCard } from '../../../components/index.jsx';
import { SegmentedOption } from '../../../components/Shell.jsx';
import { DocSection, Specimen } from '../../../docs/DocKit.jsx';

function RadioCardDemo() {
  const [v, setV] = useState('private');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
      <RadioCard title="Private company" description="Preferred stock, a SAFE, or a convertible note bought directly."
        selected={v === 'private'} onClick={() => setV('private')} />
      <RadioCard title="Another SPV or fund" description="Launch an SPV that invests into another SPV or VC fund."
        selected={v === 'fund'} onClick={() => setV('fund')} />
    </div>
  );
}

function SegmentedDemo() {
  const [v, setV] = useState('yes');
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%' }}>
      <SegmentedOption checked={v === 'yes'} onClick={() => setV('yes')}>Yes</SegmentedOption>
      <SegmentedOption checked={v === 'no'} onClick={() => setV('no')}>No</SegmentedOption>
    </div>
  );
}

export default function SelectionPage() {
  return (
    <DocSection id="selection" title="Selection controls" desc="Checkbox, radio, segmented option, and radio card">
      <Specimen label="CHECKBOX / RADIO" name="Checkbox & radio" span={4} block>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Radio name="ds-radio" label="Option one" defaultChecked />
          <Radio name="ds-radio" label="Option two" />
        </div>
      </Specimen>
      <Specimen label="SEGMENTED" name="Segmented option" span={4} block>
        <SegmentedDemo />
      </Specimen>
      <Specimen label="RADIO CARD" name="Radio card" span={4} block>
        <RadioCardDemo />
      </Specimen>
    </DocSection>
  );
}
