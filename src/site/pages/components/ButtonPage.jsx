import { Button } from '../../../components/index.jsx';
import Icon from '../../../components/Icon.jsx';
import { DocSection, Specimen, VariantGrid, Token } from '../../../docs/DocKit.jsx';

const VARIANTS = ['primary', 'accent', 'secondary', 'ghost', 'danger'];
const SIZES    = [['Small', 'sm'], ['Default', undefined], ['Large', 'lg']];

export default function ButtonPage() {
  return (
    <DocSection id="button" title="Button" desc="Primary action element across the product">
      <Specimen label="BUTTON" name="Variants × sizes" span={8} block
        spec={<Token>{'<Button variant size icon iconRight disabled />'}</Token>}>
        <VariantGrid
          cols={SIZES.map(([l]) => l)}
          rows={VARIANTS.map(variant => ({
            label: variant,
            cells: SIZES.map(([, size]) => (
              <Button variant={variant} size={size}>Button</Button>
            )),
          }))}
        />
      </Specimen>
      <Specimen label="BUTTON" name="Icons & states" span={4}
        spec={<Token>icon · iconRight · sd-icon · disabled</Token>}>
        <Button variant="primary" icon="plus">Add investor</Button>
        <Button variant="accent" iconRight="arrowR">Create</Button>
        <button className="sd-btn sd-btn--secondary sd-icon" aria-label="Search"><Icon name="search" size={16} /></button>
        <Button variant="primary" disabled>Disabled</Button>
      </Specimen>
    </DocSection>
  );
}
