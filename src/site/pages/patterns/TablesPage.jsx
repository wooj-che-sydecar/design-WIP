import ComingSoon from '../ComingSoon.jsx';

export default function TablesPage() {
  return (
    <ComingSoon
      title="Tables"
      desc="Investor lists, capital tables, line items — when and how to use the data table."
      planned={[
        'Column types — text, numeric, status badge, person, currency, date.',
        'Row affordances — selection, hover actions, expanded detail.',
        'Filtering and sorting — the breadcrumb pattern from the SPV showcase, formalized.',
        'Density variants and how they interact with the global Density mode.',
      ]}
    />
  );
}
