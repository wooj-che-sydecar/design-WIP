import ComingSoon from '../ComingSoon.jsx';

export default function WizardsPage() {
  return (
    <ComingSoon
      title="Wizards"
      desc="Multi-step flows where the user is being guided through a single outcome."
      planned={[
        'When to use a wizard vs. a long-form vs. a series of pages.',
        'Step indicator, back/next behavior, save-and-exit, resume-later.',
        'Validation strategy across steps; what gets locked once you advance.',
        'A worked example: the SPV creation wizard from the showcase.',
      ]}
    />
  );
}
