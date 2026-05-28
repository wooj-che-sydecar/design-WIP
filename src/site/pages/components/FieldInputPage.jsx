import { Field, Input } from '../../../components/index.jsx';
import { DocSection, Specimen, Token } from '../../../docs/DocKit.jsx';

export default function FieldInputPage() {
  return (
    <DocSection id="field-input" title="Field & Input" desc="Labeled text capture with help and error states">
      <Specimen label="FIELD + INPUT" name="Text field" span={6} block
        spec={<Token>{'<Field label help> + <Input/>'}</Token>}>
        <Field label="Company legal name" help="As it appears on incorporation documents.">
          <Input placeholder="e.g., Meridian Software Inc." />
        </Field>
      </Specimen>
      <Specimen label="FIELD" name="Error state" span={6} block>
        <Field label="Email" error="Enter a valid email address.">
          <Input defaultValue="not-an-email" />
        </Field>
      </Specimen>
      <Specimen label="INPUT" name="Underline" span={12} block spec={<Token>underline</Token>}>
        <Input underline placeholder="Underlined input" />
      </Specimen>
    </DocSection>
  );
}
