import ComingSoon from '../ComingSoon.jsx';

export default function FormsPage() {
  return (
    <ComingSoon
      title="Forms"
      desc="How fields, validation, and submission compose into a complete form."
      planned={[
        'Field layout: stacked vs. inline; required vs. optional; help text vs. error text.',
        'Validation rules — when to validate on blur vs. on submit vs. live.',
        'Long-form patterns — sectioning, sticky save bar, autosave indicators.',
        'A worked example: the Create SPV form from the showcase, annotated.',
      ]}
    />
  );
}
