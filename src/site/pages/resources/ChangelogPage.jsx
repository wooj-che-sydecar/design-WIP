import ComingSoon from '../ComingSoon.jsx';

export default function ChangelogPage() {
  return (
    <ComingSoon
      title="Changelog"
      desc="Versioned record of breaking and non-breaking changes to the system."
      planned={[
        'Semver per change — major (token rename / removal), minor (token added), patch (value tweak).',
        'A summary entry per release, with migration notes for breaking changes.',
        'Per-component changelog entries linked from each component page.',
      ]}
    />
  );
}
