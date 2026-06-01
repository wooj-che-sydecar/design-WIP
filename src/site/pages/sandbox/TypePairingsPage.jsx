/* This file was created in whole or in part by Generative AI */
import { useState } from 'react';
import { DocSection, Specimen } from '../../../docs/DocKit.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   Sandbox · Type pairings — a scratch surface for trying display/body font
   combinations live, without touching the global tokens. The preview scopes
   --font-display / --font-body to a wrapper, so every choice here is local and
   throwaway. When a pairing feels right, copy the recipe into src/tokens.css.
   ────────────────────────────────────────────────────────────────────────── */

const FONT_OPTIONS = [
  { label: 'GT America',       value: 'var(--font-gt-america)' },
  { label: 'Gestura Display',  value: 'var(--font-gestura-display)' },
  { label: 'Gestura Headline', value: 'var(--font-gestura-headline)' },
  { label: 'Gestura Text',     value: 'var(--font-gestura-text)' },
];

const WEIGHTS = [300, 400, 500, 600, 700];

// Saved explorations — each loads a full pairing into the controls.
const ITERATIONS = [
  { name: 'Baseline',           desc: 'GT America throughout (current system)',     display: 'var(--font-gt-america)',       weight: 500, body: 'var(--font-gt-america)' },
  { name: 'Serif hero',         desc: 'Gestura Display for big moments, GT body',    display: 'var(--font-gestura-display)',  weight: 600, body: 'var(--font-gt-america)' },
  { name: 'Editorial headings', desc: 'Gestura Headline on headings, GT body',       display: 'var(--font-gestura-headline)', weight: 500, body: 'var(--font-gt-america)' },
  { name: 'Full serif',         desc: 'Gestura end to end (Headline + Text)',        display: 'var(--font-gestura-headline)', weight: 400, body: 'var(--font-gestura-text)' },
];

const labelFor = (value) => FONT_OPTIONS.find(o => o.value === value)?.label ?? value;

function Segmented({ label, value, options, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span className="t-micro fg-subtle">{label}</span>
      <div style={{
        display: 'inline-flex', flexWrap: 'wrap', padding: 2, gap: 2,
        background: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
      }}>
        {options.map(({ value: val, label: lbl }) => {
          const active = val === value;
          return (
            <button key={String(val)} onClick={() => onChange(val)}
              style={{
                font: '500 var(--t-caption)/1 var(--font-body)',
                padding: '6px 10px', border: 0, cursor: 'pointer',
                borderRadius: 'var(--radius-sm)',
                background: active ? 'var(--bg-surface)' : 'transparent',
                color: active ? 'var(--fg-default)' : 'var(--fg-muted)',
                boxShadow: active ? 'var(--elev-1)' : 'none',
                transition: 'background .12s, color .12s',
              }}>
              {lbl}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function TypePairingsPage() {
  const [display, setDisplay] = useState(ITERATIONS[1].display);
  const [weight, setWeight] = useState(ITERATIONS[1].weight);
  const [body, setBody] = useState(ITERATIONS[1].body);

  const loadIteration = (it) => { setDisplay(it.display); setWeight(it.weight); setBody(it.body); };
  const matches = (it) => it.display === display && it.weight === weight && it.body === body;

  const recipe = `/* src/tokens.css — :root */\n--font-display: ${display};\n--font-body: ${body};\n/* heading weight → ${weight} (set on .t-h1….t-h6) */`;

  return (
    <DocSection id="type-pairings" title="Type pairings" desc="Try a display/body combination live — scoped, never global">
      <Specimen label="CONTROLS" name="Tune the pairing" span={12} block>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          <Segmented label="Display / headings" value={display} onChange={setDisplay} options={FONT_OPTIONS} />
          <Segmented label="Heading weight" value={weight} onChange={setWeight}
            options={WEIGHTS.map(w => ({ value: w, label: String(w) }))} />
          <Segmented label="Body" value={body} onChange={setBody} options={FONT_OPTIONS} />
        </div>
      </Specimen>

      <Specimen label="ITERATIONS" name="Saved explorations" span={12} block
        desc="Click to load a pairing into the controls above">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, width: '100%' }}>
          {ITERATIONS.map((it) => {
            const active = matches(it);
            return (
              <button key={it.name} onClick={() => loadIteration(it)}
                style={{
                  textAlign: 'left', cursor: 'pointer', padding: 14,
                  background: 'var(--bg-surface)',
                  border: `1px solid ${active ? 'var(--border-focus)' : 'var(--border-subtle)'}`,
                  outline: active ? '1px solid var(--border-focus)' : 'none',
                  borderRadius: 'var(--radius-md)',
                }}>
                <div style={{ fontFamily: it.display, fontWeight: it.weight, fontSize: 26, lineHeight: 1.1, marginBottom: 8 }}>Ag</div>
                <div className="t-body-sm" style={{ fontWeight: 500 }}>{it.name}</div>
                <div className="t-body-sm fg-muted">{it.desc}</div>
              </button>
            );
          })}
        </div>
      </Specimen>

      <Specimen label="PREVIEW" name="Sample screen" span={8} block>
        {/* Local override — these vars only apply inside this wrapper. */}
        <div style={{ '--font-display': display, '--font-body': body }}>
          <div className="t-micro" style={{ color: 'var(--brand-vibrant, var(--fg-subtle))', marginBottom: 12 }}>WELCOME, BAKER</div>
          <h1 className="t-display-lg" style={{ margin: '0 0 16px', fontWeight: weight }}>
            Launch your first SPV in under five minutes.
          </h1>
          <p className="t-body-lg fg-muted" style={{ margin: '0 0 28px', maxWidth: 520 }}>
            We handle entity formation, KYC, capital movement, and tax filings. You handle the conviction.
          </p>
          <h2 className="t-h2" style={{ margin: '0 0 8px', fontWeight: weight }}>What is your SPV investing in?</h2>
          <p className="t-body" style={{ margin: '0 0 20px', maxWidth: 520 }}>
            The full registered legal name of the investment target. Funds must be transferred in USD before the close date.
          </p>
          <div style={{
            padding: 16, background: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', maxWidth: 320,
          }}>
            <div className="t-micro fg-subtle" style={{ marginBottom: 4 }}>COMMITTED CAPITAL</div>
            <div className="t-h3" style={{ fontWeight: weight, fontVariantNumeric: 'tabular-nums' }}>$2,450,000</div>
            <div className="t-body-sm fg-muted">Across 38 investors · Closed 3 hours ago</div>
          </div>
        </div>
      </Specimen>

      <Specimen label="RECIPE" name="Apply this pairing" span={4} block
        desc="Paste into tokens.css when you commit to a direction">
        <div style={{ width: '100%' }}>
          <div className="t-body-sm" style={{ marginBottom: 4 }}>Display / headings: <strong>{labelFor(display)}</strong></div>
          <div className="t-body-sm" style={{ marginBottom: 4 }}>Body: <strong>{labelFor(body)}</strong></div>
          <div className="t-body-sm" style={{ marginBottom: 14 }}>Heading weight: <strong>{weight}</strong></div>
          <pre style={{
            margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
            font: '11px/1.6 var(--font-mono)', color: 'var(--fg-muted)',
            background: 'var(--bg-surface-2)', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-sm)', padding: 12,
          }}>{recipe}</pre>
        </div>
      </Specimen>
    </DocSection>
  );
}
