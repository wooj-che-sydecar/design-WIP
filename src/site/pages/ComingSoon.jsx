import { Badge } from '../../components/index.jsx';
import { DocSection } from '../../docs/DocKit.jsx';

/* Lightweight stub for IA-complete pages whose content hasn't landed yet.
   Lists what's planned so the nav reads complete without forcing content work. */
export default function ComingSoon({ title, desc, planned = [] }) {
  return (
    <DocSection id="coming-soon" title={title} desc={desc}>
      <div style={{
        gridColumn: 'span 12',
        padding: '14px 18px',
        background: 'var(--info-bg)', color: 'var(--info-fg)',
        borderRadius: 'var(--radius-md)',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <Badge variant="info">Coming soon</Badge>
        <span className="t-body-sm">This page is part of the design system's information architecture. Content will land here as it's authored.</span>
      </div>
      {planned.length > 0 ? (
        <div style={{ gridColumn: 'span 12' }}>
          <div className="t-h4" style={{ margin: '0 0 12px' }}>What we plan to put here</div>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
            {planned.map((p, i) => (
              <li key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span aria-hidden style={{
                  marginTop: 8, width: 5, height: 5, borderRadius: 999,
                  background: 'var(--brand-vibrant)', flex: '0 0 5px',
                }} />
                <span className="t-body" style={{ color: 'var(--fg-default)' }}>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </DocSection>
  );
}
