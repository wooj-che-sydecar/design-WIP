export const FEEDBACK_URL = 'https://example.typeform.com/to/calculator-beta';

/* Outbound feedback link — points at a Typeform placeholder URL. Used in two
   spots: Lead-page header and the Calculations modal footer. */
export function FeedbackLink({ size = 'sm' }) {
  return (
    <a
      href={FEEDBACK_URL} target="_blank" rel="noreferrer"
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: size === 'sm' ? '6px 10px' : '8px 12px',
        background: 'transparent',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--fg-muted)',
        textDecoration: 'none',
        font: '500 var(--t-body-sm)/1 var(--font-body)',
      }}
      title="Open feedback form in new tab">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-4 4v-4H5a2 2 0 0 1-2-2z" />
      </svg>
      Send feedback ↗
    </a>
  );
}
