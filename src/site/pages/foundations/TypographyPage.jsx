import { useLayoutEffect, useRef, useState } from 'react';
import { DocSection, Specimen } from '../../../docs/DocKit.jsx';

// 1rem = 16px. Trim trailing zeros: 2.25rem, 3rem, 0.875rem.
const toRem = (px) => `${+(px / 16).toFixed(4)}rem`;

const TYPE_RAMP = [
  ['Display L', 't-display-lg', 'Create a new SPV'],
  ['Display',   't-display',    'Create a new SPV'],
  ['Heading 1', 't-h1',         'Investor capital table'],
  ['Heading 2', 't-h2',         'What is your SPV investing in?'],
  ['Heading 3', 't-h3',         'Section title'],
  ['Heading 4', 't-h4',         'Card heading'],
  ['Heading 5', 't-h5',         'Subsection heading'],
  ['Heading 6', 't-h6',         'Field group label'],
  ['Body Large','t-body-lg',    'Sydecar handles fund admin, capital movement, and tax for SPVs.'],
  ['Body',      't-body',       'The full registered legal name of the investment target.'],
  ['Body Small','t-body-sm',    'Funds must be transferred in USD.'],
  ['Body XS',   't-body-xs',    'Last updated 3 hours ago.'],
  ['Caption',   't-caption',    'Closed · 3 hours ago'],
  ['Micro',     't-micro',      'Section label'],
];

// Gestura serif ramp — parallel to the GT America scale, shares the same sizes.
const GESTURA_RAMP = [
  ['Display L', 't-g-display-lg', 'Create a new SPV'],
  ['Display',   't-g-display',    'Create a new SPV'],
  ['Heading 1', 't-g-h1',         'Investor capital table'],
  ['Heading 2', 't-g-h2',         'What is your SPV investing in?'],
  ['Heading 3', 't-g-h3',         'Section title'],
  ['Heading 4', 't-g-h4',         'Card heading'],
  ['Heading 5', 't-g-h5',         'Subsection heading'],
  ['Heading 6', 't-g-h6',         'Field group label'],
  ['Body Large','t-g-body-lg',    'Sydecar handles fund admin, capital movement, and tax for SPVs.'],
  ['Body',      't-g-body',       'The full registered legal name of the investment target.'],
];

function ScaleRow({ name, cls, sample }) {
  const ref = useRef(null);
  const [m, setM] = useState(null);
  // Read the used px values straight from the DOM, then re-measure whenever
  // the box changes (e.g. the Density control rescales the type).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const cs = getComputedStyle(el);
      const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
      setM({ size: parseFloat(cs.fontSize), lh: parseFloat(cs.lineHeight), ls });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '190px 1fr', gap: 16, alignItems: 'baseline',
      padding: '10px 0', borderBottom: '1px solid var(--border-subtle)',
    }}>
      <div>
        <div className="t-body-sm" style={{ fontWeight: 500 }}>{name}</div>
        <div className="t-mono fg-subtle" style={{ fontSize: 10 }}>.{cls}</div>
        {m && (
          <div className="t-mono fg-subtle" style={{ fontSize: 10, marginTop: 6, lineHeight: 1.5 }}>
            <div>Size {Math.round(m.size)}px · {toRem(m.size)}</div>
            <div>LH {Math.round(m.lh)}px · {toRem(m.lh)}</div>
            <div>Tracking {m.ls.toFixed(2)}px · {+(m.ls / m.size * 100).toFixed(1)}%</div>
          </div>
        )}
      </div>
      <div ref={ref} className={cls} style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{sample}</div>
    </div>
  );
}

function ScaleRows({ ramp }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {ramp.map(([name, cls, sample]) => (
        <ScaleRow key={cls} name={name} cls={cls} sample={sample} />
      ))}
    </div>
  );
}

export default function TypographyPage() {
  return (
    <DocSection id="type" title="Typography" desc="GT America for the UI, with a Gestura serif scale alongside">
      <Specimen label="FAMILIES" name="Type families" span={12} block>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          <div style={{ padding: 18, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: 48, lineHeight: 1 }}>Aa</div>
            <div className="t-body-sm" style={{ fontWeight: 500, marginTop: 12 }}>GT America</div>
            <div className="t-mono fg-subtle" style={{ fontSize: 10 }}>--font-display / --font-body · display, headings &amp; body</div>
          </div>
          <div style={{ padding: 18, border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            <div style={{ fontFamily: 'var(--font-gestura-display)', fontWeight: 400, fontSize: 48, lineHeight: 1 }}>Aa</div>
            <div className="t-body-sm" style={{ fontWeight: 500, marginTop: 12 }}>Gestura</div>
            <div className="t-mono fg-subtle" style={{ fontSize: 10 }}>--font-gestura-* · serif display scale</div>
          </div>
        </div>
      </Specimen>
      <Specimen label="SCALE" name="Type scale" span={12} block desc="GT America · sizes shift with the Density control">
        <ScaleRows ramp={TYPE_RAMP} />
      </Specimen>
      <Specimen label="SCALE" name="Gestura scale" span={12} block desc="Serif ramp on the same sizes — .t-g-* classes">
        <ScaleRows ramp={GESTURA_RAMP} />
      </Specimen>
    </DocSection>
  );
}
