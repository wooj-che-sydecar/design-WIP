import ComingSoon from '../ComingSoon.jsx';

export default function EmptyStatesPage() {
  return (
    <ComingSoon
      title="Empty states"
      desc="How to handle absence — first run, no results, no permission, no data yet."
      planned={[
        'A taxonomy: first-run vs. filtered-no-results vs. permissions vs. error.',
        'Reference examples lifted from the Sydecar SPV showcase (dashboard, investor list, fees).',
        'Copywriting guidance — voice, what to call the empty thing, when to offer a CTA.',
      ]}
    />
  );
}
