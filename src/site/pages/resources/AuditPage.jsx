import { Badge } from '../../../components/index.jsx';
import { DocSection, Specimen, Swatch, Token } from '../../../docs/DocKit.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   AuditPage — the migration story: where the current product stands today
   (per the design-token audit) and how each piece maps onto this system.
   Everything is data-driven — update the arrays below as the migration doc
   lands; the board re-renders from them.
   ────────────────────────────────────────────────────────────────────────── */

/* ── At-a-glance scorecard (counts are as-audited) ──────────────────────── */
const SCORECARD = [
  { label: 'Color groups',      old: '16 semantic groups',   now: '7 scales → semantic' },
  { label: 'Color values',      old: '130+ tokens',          now: '73 primitives' },
  { label: 'Type systems',      old: '4 parallel',           now: '1 ramp + 3 densities' },
  { label: 'Hard-coded values', old: '30+ outside tokens',   now: '0' },
  { label: 'Off-grid spacing',  old: '7 · 12 · 17 · 26px',   now: '4-based only' },
];

/* ── Key findings — sev maps to a Badge variant ─────────────────────────── */
const SEV_LABEL = { danger: 'Footgun', warning: 'Risk', info: 'Note' };
const FINDINGS = [
  { sev: 'danger',  title: 'font-semibold globally remapped to 500',  detail: 'b, strong and .font-semibold are not 600 — a silent override that surprises every contributor.' },
  { sev: 'danger',  title: 'flex grow DEFAULT = 2, not 1',            detail: 'Bare `grow` takes a double share, behaving unlike stock Tailwind everywhere it is used.' },
  { sev: 'warning', title: '4 overlapping type systems',              detail: 'Current text-*, legacy text-*, .typo-* classes and legacy .font-* utilities all ship at once.' },
  { sev: 'warning', title: '9+ blues, no single action/link color',   detail: 'blue-primary, blue-bright, blue-600/700/800, linkBlue, actionLink, placeholder-primary…' },
  { sev: 'warning', title: 'Status colors duplicated 4–5×',           detail: '#326425, #9E3B3B, #734D15, #252F64 repeat across feedback, fill, stroke, toasts & notif.' },
  { sev: 'info',    title: 'Component names baked into the scale',    detail: 'companyLogoPaddingX/Y, min-w-sidenav, clickableExpandableCard sit inside the spacing scale.' },
];

/* ── Side-by-side talking points per foundation ─────────────────────────── */
const COLOR_OLD = [
  'Status colors (#326425, #9E3B3B, #734D15, #252F64) duplicated across feedback, fill, stroke, toasts & notif',
  '9+ near-identical blues with no single action/link color',
  'KYC badge colors hard-coded in theme.ts, duplicating the kyc-* tokens',
  'A legacy appColors group still lives alongside the newer groups',
];
const COLOR_NEW = [
  'grey · neutral · red · amber · green · blue · primary — each a 50→900 scale',
  'One semantic layer (--positive / -warning / -danger / -info) re-maps per theme',
  'Brand reduced to three tokens: primary, vibrant, accent',
  'Light & dark resolve from the same tokens — no parallel palettes',
];

const TYPE_OLD = [
  'Current text-* (15) and legacy text-* (14) size tokens coexist',
  '.typo-* component classes (10) overlap both of the above',
  'Legacy .font-* utilities bundle size + color → hundreds of combinations (×secondary / tertiary / white)',
  'font-semibold globally remapped to 500',
];
const TYPE_NEW = [
  't-display-lg → t-micro (11 steps); the class owns its weight',
  'Compact / Balanced / Editorial density modes from one scale',
  'Color stays a separate concern (fg-* tokens), never baked into a size class',
  'GT America for display and body, with a parallel Gestura serif scale (.t-g-*) for exploration',
];

const SPACE_OLD = [
  'One-off pixels off the 4px grid: 7px, 12px, 17px, 26px',
  'Component names baked into the scale: companyLogoPaddingX/Y, min-w-sidenav, clickableExpandableCard',
  'flex grow DEFAULT overridden to 2 (not 1)',
  'Two custom breakpoints plus many named one-off widths',
];
const SPACE_NEW = [
  'space-0 → space-12, every step a multiple of 4',
  'Radii xs→2xl + pill, with Sharp / Default / Rounded modes',
  'Elevation elev-0 → elev-4 as the only depth source',
  'No component-specific values living in the scale',
];

const HARD_OLD = [
  'SvgIcon.tsx: per-icon fill/stroke defaults (#0F172A, #4769F5, #005005, …)',
  'KYC badge bg/text colors duplicated in theme.ts / helper.ts',
  'Branding palette picker: 16 solids + 8 gradients in helper.ts',
  'Tooltip padding 7px 10px, overlay rgba(15,23,42,0.3), outline pixels',
];
const HARD_NEW = [
  'Icons inherit currentColor / fg-* tokens',
  'Status and badges use the semantic layer — no literals',
  'A single tokens.css as the source of truth',
  'Theme changes flow everywhere with no stragglers',
];

/* ── Evidence swatches (literal hexes from the current app) ──────────────── */
const OLD_BLUES = [
  { name: '#1976D2', varName: 'blue-primary',        value: '#1976D2' },
  { name: '#4769F5', varName: 'blue-bright',         value: '#4769F5' },
  { name: '#4365fe', varName: 'blue-600',            value: '#4365fe' },
  { name: '#263CA9', varName: 'blue-700',            value: '#263CA9' },
  { name: '#2A51E2', varName: 'blue-800',            value: '#2A51E2' },
  { name: '#4B6DEC', varName: 'blue-20',             value: '#4B6DEC' },
  { name: '#5367E4', varName: 'linkBlue-primary',    value: '#5367E4' },
  { name: '#4A64F5', varName: 'actionLink',          value: '#4A64F5' },
  { name: '#3490dc', varName: 'placeholder-primary', value: '#3490dc' },
];
const OLD_STATUS = [
  { name: 'success', varName: '#326425 ×5', value: '#326425' },
  { name: 'error',   varName: '#9E3B3B ×5', value: '#9E3B3B' },
  { name: 'warning', varName: '#734D15 ×5', value: '#734D15' },
  { name: 'neutral', varName: '#252F64 ×5', value: '#252F64' },
];

/* ── Migration map — old → new. Refine/extend from the migration doc. ───── */
const MAPPING = [
  { old: 'feedback-* · toasts-* · notif-*',     count: '23',  now: '--positive / -warning / -danger / -info {bg,fg}' },
  { old: 'text-default / dark / mid / light',   count: '4',   now: '--fg-default / -muted / -subtle / -inverse' },
  { old: 'stroke-* · borderInactive',           count: '14',  now: '--border-subtle / -default / -strong' },
  { old: '9+ blues · linkBlue · actionLink',    count: '11',  now: '--blue scale + --info-* / link role' },
  { old: 'buttons-* (primary/cancel/tertiary)', count: '10',  now: 'sd-btn variants + --primary / -accent' },
  { old: 'kyc-* (+ hard-coded dups)',           count: '8+',  now: 'status badges via --positive / -warning / -danger' },
  { old: 'legacy text-* · .font-* · .typo-*',   count: '39+', now: 't-display-lg … t-micro (+ density modes)' },
  { old: 'custom spacing / width one-offs',     count: '20+', now: 'space-0…12 + standard breakpoints' },
];

/* ── Helpers (audit-only; not promoted to DocKit) ───────────────────────── */
function ScoreRow({ stats }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
      gap: 12, width: '100%',
    }}>
      {stats.map(s => (
        <div key={s.label} style={{
          padding: '16px 18px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div className="t-micro fg-subtle">{s.label}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="t-body-sm fg-muted" style={{
              textDecoration: 'line-through', textDecorationColor: 'var(--border-strong)',
            }}>{s.old}</span>
            <span className="t-body-md" style={{ fontWeight: 600 }}>{s.now}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CompareCard({ side, title, points }) {
  const isOld = side === 'old';
  const accent = isOld ? 'var(--amber-400)' : 'var(--brand-vibrant)';
  return (
    <div style={{
      height: '100%',
      padding: 20,
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-subtle)',
      borderTop: `3px solid ${accent}`,
      borderRadius: 'var(--radius-lg)',
      display: 'flex', flexDirection: 'column', gap: 14,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Badge variant={isOld ? 'warning' : 'positive'}>{isOld ? 'Today' : 'This system'}</Badge>
        <span className="t-body-md" style={{ fontWeight: 600 }}>{title}</span>
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {points.map((p, i) => (
          <li key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span aria-hidden style={{
              marginTop: 7, width: 5, height: 5, borderRadius: 999,
              background: accent, flex: '0 0 5px',
            }} />
            <span className="t-body-sm" style={{ color: 'var(--fg-default)' }}>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FindingList({ items }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: 1,
      background: 'var(--border-subtle)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)', overflow: 'hidden', width: '100%',
    }}>
      {items.map((it, i) => (
        <div key={i} style={{
          display: 'flex', gap: 14, alignItems: 'flex-start',
          padding: '14px 18px', background: 'var(--bg-surface)',
        }}>
          <div style={{ flex: '0 0 84px' }}>
            <Badge variant={it.sev}>{SEV_LABEL[it.sev]}</Badge>
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="t-body-md" style={{ fontWeight: 600, marginBottom: 2 }}>{it.title}</div>
            <div className="t-body-sm fg-muted">{it.detail}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MappingTable({ rows }) {
  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <table className="sd-table">
        <thead>
          <tr>
            <th>Current app</th>
            <th style={{ width: 72 }}>Values</th>
            <th>This system</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td><span className="t-mono" style={{ fontSize: 12, color: 'var(--fg-muted)' }}>{r.old}</span></td>
              <td className="num">{r.count}</td>
              <td><Token>{r.now}</Token></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── Board ──────────────────────────────────────────────────────────────── */
export default function AuditPage() {
  return (
    <>
      <DocSection id="scorecard" title="At a glance" desc="The current product vs. this system">
        <div style={{ gridColumn: 'span 12' }}><ScoreRow stats={SCORECARD} /></div>
      </DocSection>

      <DocSection id="findings" title="Key findings" desc="What the token audit surfaced">
        <div style={{ gridColumn: 'span 12' }}><FindingList items={FINDINGS} /></div>
      </DocSection>

      <DocSection id="color" title="Color — sprawl → semantic" desc="16 overlapping groups → 7 scales mapped to roles">
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="old" title="16 groups · 130+ values" points={COLOR_OLD} /></div>
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="new" title="7 scales → semantic roles" points={COLOR_NEW} /></div>
        <Specimen label="EVIDENCE" name="9+ near-duplicate blues" span={6} block desc="No single source of truth for action/link color">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 12 }}>
            {OLD_BLUES.map(b => <Swatch key={b.varName} {...b} />)}
          </div>
        </Specimen>
        <Specimen label="EVIDENCE" name="Status colors reused everywhere" span={6} block desc="The same four hexes repeat across five groups">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(92px, 1fr))', gap: 12 }}>
            {OLD_STATUS.map(b => <Swatch key={b.varName} {...b} />)}
          </div>
        </Specimen>
      </DocSection>

      <DocSection id="type" title="Type — four systems → one ramp" desc="Size, weight and color, untangled">
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="old" title="4 parallel type systems" points={TYPE_OLD} /></div>
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="new" title="One ramp, density-aware" points={TYPE_NEW} /></div>
      </DocSection>

      <DocSection id="spacing" title="Spacing & layout — grid discipline" desc="Off-grid and component-named values → a 4-based scale">
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="old" title="Off-grid & component-named" points={SPACE_OLD} /></div>
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="new" title="4-based, role-free scale" points={SPACE_NEW} /></div>
      </DocSection>

      <DocSection id="hardcoded" title="Hard-coded values → tokenized" desc="30+ literals outside the token system → everything resolves to a token">
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="old" title="30+ values outside the system" points={HARD_OLD} /></div>
        <div style={{ gridColumn: 'span 6' }}><CompareCard side="new" title="Everything resolves to a token" points={HARD_NEW} /></div>
      </DocSection>

      <DocSection id="migration" title="Migration map" desc="How current tokens land in this system">
        <div style={{
          gridColumn: 'span 12', padding: '12px 16px', marginBottom: 4,
          background: 'var(--info-bg)', color: 'var(--info-fg)',
          borderRadius: 'var(--radius-md)',
        }} className="t-body-sm">
          Seeded from the current-app audit. The old → new mapping below will be refined once the migration doc lands.
        </div>
        <div style={{ gridColumn: 'span 12' }}><MappingTable rows={MAPPING} /></div>
      </DocSection>
    </>
  );
}
