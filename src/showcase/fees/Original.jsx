import { useEffect, useRef, useState } from 'react';
import { Avatar, Badge, Button, Card, Icon, Tabs } from '../../components/index.jsx';
import { Sidebar, SegmentedOption } from '../../components/Shell.jsx';

const SYDECAR_FEE = 12_500;
const BLUE_SKY = 2_000;

const fmt = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const pct = (x) =>
  Number.isFinite(x) && x > 0 ? `${(x * 100).toFixed(2).replace(/\.?0+$/, '')}%` : '0%';

/* ── Header: deal identity + top-level actions ─────────────────────────── */
function DealHeader({ isMobile, onToggleNav }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: isMobile ? 10 : 16,
      padding: isMobile ? '12px 16px' : '18px 32px',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--bg-surface)',
      flexWrap: isMobile ? 'wrap' : 'nowrap',
    }}>
      {isMobile ? (
        <button
          onClick={onToggleNav}
          aria-label="Open navigation"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 36, height: 36,
            background: 'transparent', border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)', cursor: 'pointer',
            color: 'var(--fg-default)', padding: 0, flex: '0 0 36px', marginTop: 2,
          }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      ) : null}
      <Avatar initials="K" size={44} style={{ borderRadius: 'var(--radius-md)', color: 'var(--fg-default)', flex: '0 0 44px' }} />
      <div style={{ minWidth: 0, paddingTop: 2, flex: isMobile ? 1 : undefined }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className={isMobile ? 't-h3' : 't-h1'} style={{ fontWeight: 600 }}>Kaycakes</span>
          <Badge variant="neutral" square>DRAFT</Badge>
        </div>
        <div className="t-body-sm fg-muted" style={{ marginTop: 4 }}>
          Kaycakes Cap Fund a Series of CGF2022 LLC
        </div>
      </div>
      {!isMobile ? <div style={{ flex: 1 }} /> : null}
      <div style={{
        display: 'flex', gap: 10, paddingTop: 4,
        flexWrap: 'wrap',
        width: isMobile ? '100%' : undefined,
        justifyContent: isMobile ? 'flex-end' : 'flex-start',
      }}>
        <Button variant="secondary">Preview SPV</Button>
        <Button variant="primary">Request Sydecar Review</Button>
      </div>
    </div>
  );
}

/* ── Sub-step rail for the Investment Info tab ─────────────────────────── */
const STEPS = ['Company Info', 'SPV Terms', 'Fees', 'Investor Summary', 'Data Room', 'Syndicate Association'];

function StepperNav({ active, isMobile }) {
  const activeIdx = STEPS.indexOf(active);
  return (
    <nav style={isMobile ? {
      display: 'flex', flexDirection: 'row', gap: 4,
      overflowX: 'auto', padding: '4px 0',
      borderBottom: '1px solid var(--border-subtle)',
      marginBottom: 20,
    } : {
      flex: '0 0 196px', display: 'flex', flexDirection: 'column', gap: 2, alignSelf: 'flex-start',
    }}>
      {STEPS.map((label, i) => {
        const isActive = i === activeIdx;
        const done = i < activeIdx;
        return (
          <div key={label} aria-current={isActive ? 'step' : undefined} style={{
            display: 'flex', alignItems: 'center', gap: isMobile ? 8 : 12,
            padding: isMobile ? '8px 10px' : '9px 8px',
            borderRadius: 'var(--radius-md)',
            background: isActive ? 'var(--bg-surface-2)' : 'transparent',
            whiteSpace: 'nowrap', flex: '0 0 auto',
          }}>
            <span style={{
              width: 22, height: 22, flex: '0 0 22px', borderRadius: 999,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              font: '600 12px/1 var(--font-body)',
              background: isActive || done ? 'var(--bg-inverse)' : 'transparent',
              color: isActive || done ? 'var(--fg-inverse)' : 'var(--fg-muted)',
              border: isActive || done ? 'none' : '1.5px solid var(--border-default)',
            }}>
              {done ? <Icon name="check" size={13} /> : i + 1}
            </span>
            <span
              className={isActive ? 't-body-md' : 't-body-sm'}
              style={{ color: isActive ? 'var(--fg-default)' : 'var(--fg-muted)' }}>
              {label}
            </span>
          </div>
        );
      })}
    </nav>
  );
}

/* ── Form subsection (lighter than Shell's Section) ────────────────────── */
function Group({ title, desc, children, style }) {
  return (
    <section style={{ marginBottom: 36, ...style }}>
      <h3 className="t-h4" style={{ margin: '0 0 6px', fontWeight: 600 }}>{title}</h3>
      {desc ? (
        <div className="t-body-sm fg-muted" style={{ margin: '0 0 16px', maxWidth: 560 }}>{desc}</div>
      ) : null}
      {children}
    </section>
  );
}

function LearnLink({ children, icon = true }) {
  if (!icon) {
    return (
      <a
        href="#" onClick={(e) => e.preventDefault()}
        style={{ color: 'var(--fg-default)', textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer' }}>
        {children}
      </a>
    );
  }
  return (
    <a
      href="#" onClick={(e) => e.preventDefault()}
      className="t-body-sm"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--fg-default)', textDecoration: 'none', cursor: 'pointer' }}>
      <Icon name="info" size={14} style={{ color: 'var(--fg-muted)' }} />
      <span style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}>{children}</span>
    </a>
  );
}

/* ── A label / value row used in breakdowns and the economics panel ────── */
function MoneyRow({ label, value, sub, info, indent, strong, small }) {
  const txt = small ? 't-caption' : 't-body-sm';
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: small ? '3px 0' : '6px 0' }}>
      <div style={{ paddingLeft: indent ? 16 : 0, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className={txt} style={{ color: strong ? 'var(--fg-default)' : 'var(--fg-muted)', fontWeight: strong ? 600 : 400 }}>{label}</span>
          {info ? <Icon name="info" size={13} style={{ color: 'var(--fg-subtle)', flex: '0 0 13px' }} /> : null}
        </div>
        {sub ? <div className="t-caption fg-subtle" style={{ marginTop: 2 }}>{sub}</div> : null}
      </div>
      <div style={{ flex: 1 }} />
      <span className={txt} style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--fg-default)', fontWeight: strong ? 600 : 500, whiteSpace: 'nowrap' }}>{value}</span>
    </div>
  );
}

/* ── Fee structure choice (reuses .sd-radio-card styling) ──────────────── */
function FeeStructureCard({ selected, onClick, badge, title, description, children }) {
  return (
    <div
      role="radio" aria-checked={selected} tabIndex={0}
      className={`sd-radio-card${selected ? ' is-selected' : ''}`}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 0, padding: 0 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: 16 }}>
        <span style={{
          width: 18, height: 18, marginTop: 2, flex: '0 0 18px', borderRadius: 999,
          border: '1.5px solid var(--field-border)',
          boxShadow: selected ? 'inset 0 0 0 5px var(--border-focus)' : 'none',
        }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span className="t-body-md" style={{ fontWeight: 600 }}>{title}</span>
            {badge ? <div style={{ marginLeft: 'auto' }}>{badge}</div> : null}
          </div>
          <div className="t-body-sm fg-muted">{description}</div>
        </div>
      </div>
      {children}
    </div>
  );
}

function ExampleBreakdown({ direction, rows, note, total, totalLabel, company }) {
  return (
    <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '12px 16px', background: 'var(--bg-surface-2)' }}>
      <div className="t-caption fg-subtle" style={{ marginBottom: 6 }}>Example — $2M target</div>
      <MoneyRow small label={rows[0].label} value={rows[0].value} />
      <div className="t-caption fg-subtle" style={{ margin: '6px 0 2px' }}>{direction}</div>
      {rows.slice(1).map((r) => (
        <MoneyRow key={r.label} small indent={r.indent} label={r.label} value={r.value} />
      ))}
      <div className="t-caption fg-subtle" style={{ marginTop: 4 }}>{note}</div>
      <hr className="sd-divider" style={{ margin: '8px 0' }} />
      <MoneyRow small strong label={totalLabel} value={total} />
      <MoneyRow small strong label="Company receives" value={company} />
    </div>
  );
}

/* ── Holdback line item (always-included fee, value or editable input) ─── */
function ReserveLine({ label, value, onChange, editable }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderTop: '1px solid var(--border-subtle)' }}>
      <label className="sd-check" style={{ cursor: 'default' }} title="Always included">
        <input type="checkbox" defaultChecked disabled />
      </label>
      <span className="t-body-sm" style={{ color: 'var(--fg-default)' }}>{label}</span>
      <span className="t-caption fg-subtle">Always included</span>
      <div style={{ flex: 1 }} />
      {editable ? (
        <MoneyInput value={value} onChange={onChange} style={{ maxWidth: 130 }} />
      ) : (
        <span className="t-body-sm" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{fmt(value)}</span>
      )}
    </div>
  );
}

function AdditionalExpenses({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 8,
          padding: '14px 16px', background: 'transparent', border: 0, cursor: 'pointer',
          color: 'var(--fg-default)', font: '500 var(--t-body-sm)/1 var(--font-body)',
        }}>
        <span>Additional deal expenses (optional)</span>
        <div style={{ flex: 1 }} />
        <Icon name="chevD" size={16} style={{ color: 'var(--fg-muted)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }} />
      </button>
      {open ? (
        <div style={{ padding: '0 16px 16px' }}>
          <div className="t-caption fg-muted" style={{ marginBottom: 6 }}>
            Estimated additional expenses (legal, filing, etc.)
          </div>
          <MoneyInput value={value} onChange={onChange} style={{ maxWidth: 200 }} />
        </div>
      ) : null}
    </div>
  );
}

/* ── Inputs ────────────────────────────────────────────────────────────── */
// Underline money field. The input is uncontrolled while focused so React
// never overwrites the DOM value mid-keystroke — that's what was yanking the
// caret to the end during mid-string edits. We read digits on input (parent
// state stays live), strip commas on focus, reformat on blur, and sync the
// DOM only when the value changes from outside while the field isn't focused.
function MoneyInput({ value, onChange, style }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = value ? value.toLocaleString('en-US') : '';
  }, [value, focus]);
  return (
    <label style={{
      display: 'flex', alignItems: 'baseline', gap: 6, cursor: 'text',
      borderBottom: `1px solid ${focus ? 'var(--border-focus)' : 'var(--field-border)'}`, ...style,
    }}>
      <span className="t-body fg-muted">$</span>
      <input
        ref={ref}
        inputMode="numeric"
        defaultValue={value ? value.toLocaleString('en-US') : ''}
        onFocus={(e) => { setFocus(true); e.target.value = value ? String(value) : ''; }}
        onInput={(e) => onChange(Number(e.target.value.replace(/[^0-9]/g, '')) || 0)}
        onBlur={(e) => {
          setFocus(false);
          const d = e.target.value.replace(/[^0-9]/g, '');
          e.target.value = d ? Number(d).toLocaleString('en-US') : '';
        }}
        style={{
          border: 0, background: 'transparent', outline: 'none', width: '100%',
          font: '400 var(--t-body)/1.5 var(--font-body)', color: 'var(--fg-default)', padding: '8px 0',
        }}
      />
    </label>
  );
}

// Auto-width number field with a trailing unit; also uncontrolled while
// focused. Width tracks the live text length so the unit stays glued to the
// number as digits are added or removed.
function RateField({ value, unit, onChange }) {
  const ref = useRef(null);
  const [focus, setFocus] = useState(false);
  const [w, setW] = useState(Math.max(String(value).length, 1));
  useEffect(() => {
    if (!focus && ref.current) ref.current.value = String(value);
    if (!focus) setW(Math.max(String(value).length, 1));
  }, [value, focus]);
  return (
    <label style={{
      display: 'flex', alignItems: 'baseline', cursor: 'text',
      borderBottom: `1px solid ${focus ? 'var(--border-focus)' : 'var(--field-border)'}`,
    }}>
      <input
        ref={ref}
        inputMode="decimal"
        defaultValue={String(value)}
        onFocus={() => setFocus(true)}
        onInput={(e) => {
          const d = e.target.value.replace(/[^0-9.]/g, '');
          setW(Math.max(d.length, 1));
          onChange(Number(d) || 0);
        }}
        onBlur={(e) => {
          setFocus(false);
          const d = e.target.value.replace(/[^0-9.]/g, '');
          const n = Number(d) || 0;
          e.target.value = String(n);
          setW(Math.max(String(n).length, 1));
        }}
        style={{
          border: 0, background: 'transparent', outline: 'none',
          width: `${w + 1}ch`, minWidth: '2.5ch',
          font: '400 var(--t-body)/1.5 var(--font-body)', color: 'var(--fg-default)', padding: '8px 0',
        }}
      />
      <span className="t-body fg-muted">{unit}</span>
      <span style={{ flex: 1 }} />
    </label>
  );
}

/* ── Deal/Investor view toggle inside the economics panel ──────────────── */
function ViewToggle({ value, onChange }) {
  const opt = (key, label) => (
    <button
      onClick={() => onChange(key)}
      style={{
        padding: '5px 10px', border: 0, cursor: 'pointer', borderRadius: 'var(--radius-sm)',
        font: '500 var(--t-caption)/1 var(--font-body)',
        background: value === key ? 'var(--bg-surface)' : 'transparent',
        color: value === key ? 'var(--fg-default)' : 'var(--fg-muted)',
        boxShadow: value === key ? 'var(--elev-1)' : 'none',
      }}>
      {label}
    </button>
  );
  return (
    <div style={{ display: 'flex', gap: 2, padding: 2, background: 'var(--bg-surface-2)', borderRadius: 'var(--radius-md)' }}>
      {opt('deal', 'Deal View')}
      {opt('investor', 'Investor View')}
    </div>
  );
}

export default function FeesScreen({ onNavigate, isMobile, mobileNavOpen, onToggleMobileNav, onCloseMobileNav }) {
  const [tab, setTab] = useState('Investment Info');
  const [feeMode, setFeeMode] = useState('onTop'); // 'onTop' | 'within'
  const [target, setTarget] = useState(1_000_000);
  const [chargeMgmt, setChargeMgmt] = useState('yes');
  const [mgmtRate, setMgmtRate] = useState(2);
  const [mgmtYears, setMgmtYears] = useState(1);
  const [buffer, setBuffer] = useState(1_000);
  const [additional, setAdditional] = useState(0);
  const [acceptRec, setAcceptRec] = useState('yes');
  const [customReserve, setCustomReserve] = useState(15_500);
  const [view, setView] = useState('deal');
  const [commitment, setCommitment] = useState(50_000);

  // Live economics — fee structure decides whether fees ride on top of the
  // raise or come out of it. Mgmt fee uses the literal rate (2% × 1yr = $20k).
  const mgmtFee = chargeMgmt === 'yes' ? Math.round(target * (mgmtRate / 100) * mgmtYears) : 0;
  const recommendedReserve = SYDECAR_FEE + buffer + BLUE_SKY + additional;
  const reserve = acceptRec === 'yes' ? recommendedReserve : customReserve;
  const fees = mgmtFee + reserve;
  const totalInvestorWire = feeMode === 'within' ? target : target + fees;
  const companyReceives = feeMode === 'within' ? target - fees : target;
  const remaining = Math.max(0, reserve - SYDECAR_FEE - BLUE_SKY);
  const covered = reserve >= recommendedReserve;

  // Investor View — a single investor's pro-rata share of the deal-level math.
  const share = target > 0 ? commitment / target : 0;
  const invMgmt = Math.round(mgmtFee * share);
  const invReserve = Math.round(reserve * share);
  const invWire = feeMode === 'within' ? commitment : commitment + invMgmt + invReserve;
  const invNet = feeMode === 'within' ? commitment - invMgmt - invReserve : commitment;

  // When the lead opts out of the recommendation, seed the custom field from
  // the current recommended total rather than a stale constant.
  const useCustomReserve = () => { setCustomReserve(recommendedReserve); setAcceptRec('no'); };

  return (
    <div style={{ display: 'flex', height: '100%', background: 'var(--bg-surface)' }}>
      <Sidebar active="Lead" onNavigate={onNavigate}
        isMobile={isMobile} isOpen={mobileNavOpen} onClose={onCloseMobileNav} />
      <div style={{ flex: 1, overflow: 'auto', minWidth: 0 }}>
        <DealHeader isMobile={isMobile} onToggleNav={onToggleMobileNav} />
        <div style={{
          padding: isMobile ? '0 16px' : '0 32px',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface)',
          overflowX: 'auto',
        }}>
          <Tabs items={['Checklist', 'Investment Info', 'Updates', 'Expenses']} value={tab} onChange={setTab} />
        </div>

        {tab !== 'Investment Info' ? (
          <div style={{
            maxWidth: 1080, margin: '0 auto',
            padding: isMobile ? '48px 16px' : '80px 32px', textAlign: 'center',
          }}>
            <div className="t-h3" style={{ marginBottom: 8 }}>{tab}</div>
            <div className="t-body-sm fg-muted">This section isn't part of the Fees prototype.</div>
          </div>
        ) : (
          <div style={{
            maxWidth: 1080, margin: '0 auto',
            padding: isMobile ? '20px 16px' : '32px',
            display: 'flex', gap: isMobile ? 0 : 40,
            flexDirection: isMobile ? 'column' : 'row',
          }}>
            <StepperNav active="Fees" isMobile={isMobile} />

            <div style={{ flex: 1, minWidth: 0, maxWidth: isMobile ? '100%' : 680 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
                <h2 className="t-h2" style={{ margin: 0, fontWeight: 600 }}>Fees</h2>
                <div style={{ flex: 1 }} />
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Button variant="secondary" onClick={() => onNavigate && onNavigate('CreateSPV')}>Back</Button>
                  <Button variant="primary" onClick={() => onNavigate && onNavigate('Dashboard')}>Save &amp; Continue</Button>
                </div>
              </div>

              <Group
                title="Fee structure"
                desc={<>Controls whether fees are deducted from within the total raise or added on top. This affects how much each investor contributes. <strong style={{ color: 'var(--fg-default)', fontWeight: 600 }}>It cannot be changed after your first investor commits.</strong></>}>
                <div style={{ marginBottom: 16 }}>
                  <LearnLink>Learn how fee structures work</LearnLink>
                </div>
                <div role="radiogroup" aria-label="Fee structure" style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
                  <FeeStructureCard
                    selected={feeMode === 'onTop'}
                    onClick={() => setFeeMode('onTop')}
                    badge={<Badge variant="info">RECOMMENDED</Badge>}
                    title="Fees On Top"
                    description="Fees are added on top of the target raise. The company receives exactly the amount you specify.">
                    <ExampleBreakdown
                      direction="↑ Added on top of raise"
                      rows={[
                        { label: 'Target investment (to company)', value: '$2,000,000' },
                        { label: 'Management fee (2%)', value: '$50,000' },
                        { label: 'Expense reserve (2%)', value: '$40,000' },
                        { label: 'Sydecar fee', value: '$12,500', indent: true },
                        { label: 'Buffer', value: '$37,500', indent: true },
                      ]}
                      note="Reserve covers Sydecar fee"
                      totalLabel="Total investor wire"
                      total="$2,090,000"
                      company="$2,000,000"
                    />
                  </FeeStructureCard>

                  <FeeStructureCard
                    selected={feeMode === 'within'}
                    onClick={() => setFeeMode('within')}
                    title="Fees Within"
                    description="Fees are deducted from within the total raise. The company receives the target amount minus fees.">
                    <ExampleBreakdown
                      direction="↓ Deducted from raise"
                      rows={[
                        { label: 'Investors contribute', value: '$2,000,000' },
                        { label: 'Management fee (2%)', value: '$50,000' },
                        { label: 'Expense reserve (2%)', value: '$40,000' },
                        { label: 'Sydecar fee', value: '$12,500', indent: true },
                      ]}
                      note="Reserve does not cover Sydecar fee"
                      totalLabel="Total investor wires"
                      total="$2,000,000"
                      company="$1,897,500"
                    />
                  </FeeStructureCard>
                </div>
              </Group>

              <Group
                title="Target Raise Amount"
                desc="The exact amount the company will receive. Fees are calculated on top of this — it's not the investor wire amount.">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 360 }}>
                  <span className="t-body-sm fg-muted">Company to receive</span>
                  <MoneyInput value={target} onChange={setTarget} />
                </div>
              </Group>

              <Group
                title="Will you be charging a management fee?"
                desc={<>An annual fee charged to investors to cover fund management costs. Expressed as a percentage of committed capital, paid over a defined period. <em>The default rate applies to all investors, but deal leads have the ability to customize the fee for individual investors as needed.</em></>}>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr', gap: 12, maxWidth: 340 }}>
                  <SegmentedOption checked={chargeMgmt === 'yes'} onClick={() => setChargeMgmt('yes')}>Yes</SegmentedOption>
                  <SegmentedOption checked={chargeMgmt === 'no'} onClick={() => setChargeMgmt('no')}>No</SegmentedOption>
                </div>
                {chargeMgmt === 'yes' ? (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: isMobile ? '1fr' : '220px 1fr',
                    rowGap: 20, columnGap: 24,
                    alignItems: 'center', marginTop: 24,
                  }}>
                    <span className="t-body-sm fg-muted">Default annual rate</span>
                    <RateField value={mgmtRate} unit="%" onChange={setMgmtRate} />
                    <span className="t-body-sm fg-muted">Years payable (prepaid)</span>
                    <RateField value={mgmtYears} unit="yr" onChange={setMgmtYears} />
                  </div>
                ) : null}
              </Group>

              <Group
                title="Expense Reserve"
                desc={<>A percentage withheld from investor wires at close to cover legal, admin, and other deal costs. Any unused amount is returned to investors at distribution. <LearnLink>Learn more</LearnLink></>}>
                <div style={{
                  display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px',
                  borderRadius: 'var(--radius-md)', marginBottom: 16,
                  background: covered ? 'var(--positive-bg)' : 'var(--warning-bg)',
                  color: covered ? 'var(--positive-fg)' : 'var(--warning-fg)',
                }}>
                  <Icon name={covered ? 'check' : 'info'} size={16} style={{ marginTop: 1, flex: '0 0 16px' }} />
                  <span className="t-body-sm" style={{ color: 'inherit' }}>
                    {covered
                      ? 'Holdback covers the estimated fees. Any unused reserve is returned to investors after distribution.'
                      : 'Holdback may not cover the estimated fees. Consider increasing the reserve.'}
                  </span>
                </div>

                <Card style={{ padding: 0 }}>
                  <div style={{ padding: '14px 16px 4px' }}>
                    <div className="t-body-md" style={{ fontWeight: 600 }}>Holdback Coverage</div>
                    <div className="t-caption fg-muted" style={{ marginTop: 2 }}>
                      These fees are always included in your holdback.
                    </div>
                  </div>

                  <ReserveLine label="Est. Sydecar Fee" value={SYDECAR_FEE} />
                  <ReserveLine label="Buffer (legal / admin)" value={buffer} onChange={setBuffer} editable />
                  <ReserveLine label="Blue Sky Fee" value={BLUE_SKY} />
                  <AdditionalExpenses value={additional} onChange={setAdditional} />

                  <div style={{ borderTop: '1px solid var(--border-subtle)', padding: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'baseline' }}>
                      <div>
                        <div className="t-body-md" style={{ fontWeight: 600 }}>Accept recommendation?</div>
                        <div className="t-caption fg-muted" style={{ marginTop: 2 }}>Calculated from fees selected above</div>
                      </div>
                      <div style={{ flex: 1 }} />
                      <div style={{ textAlign: 'right' }}>
                        <div className="t-body-md" style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{fmt(recommendedReserve)}</div>
                        <div className="t-caption fg-muted">{pct(recommendedReserve / target)} of raise</div>
                      </div>
                    </div>
                    <div className="t-caption fg-subtle" style={{ margin: '10px 0 14px', fontStyle: 'italic' }}>
                      This is an estimate based on your deal's fee structure. Actual costs may vary slightly depending on final deal terms.
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 12 }}>
                      <SegmentedOption checked={acceptRec === 'yes'} onClick={() => setAcceptRec('yes')}>Yes, use this</SegmentedOption>
                      <SegmentedOption checked={acceptRec === 'no'} onClick={useCustomReserve}>No, I'll set my own</SegmentedOption>
                    </div>
                    {acceptRec === 'no' ? (
                      <div style={{ marginTop: 16, maxWidth: 240 }}>
                        <div className="t-body-sm fg-muted" style={{ marginBottom: 6 }}>Custom reserve amount</div>
                        <MoneyInput value={customReserve} onChange={setCustomReserve} />
                      </div>
                    ) : null}
                  </div>
                </Card>
              </Group>

              {/* ── Deal Economics ─────────────────────────────────────── */}
              <Card style={{ padding: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
                  <span className="t-body-md" style={{ fontWeight: 600 }}>Deal Economics</span>
                  <div style={{ flex: 1 }} />
                  <ViewToggle value={view} onChange={setView} />
                </div>
                <div style={{ padding: 16 }}>
                  <div className="t-micro fg-muted" style={{ marginBottom: 10 }}>
                    {feeMode === 'onTop' ? 'FEES ON TOP' : 'FEES WITHIN'}
                  </div>

                  {view === 'investor' ? (
                    <>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, padding: '6px 0' }}>
                        <span className="t-body-sm fg-muted">Your Commitment</span>
                        <div style={{ flex: 1 }} />
                        <MoneyInput value={commitment} onChange={setCommitment} style={{ maxWidth: 140 }} />
                      </div>
                      {chargeMgmt === 'yes' ? (
                        <MoneyRow label="Management Fee" sub={`${mgmtRate}% × ${mgmtYears}yr`} value={fmt(invMgmt)} info />
                      ) : null}
                      <MoneyRow label={`Expense Reserve (${pct(reserve / target)})`} value={fmt(invReserve)} info />
                      <hr className="sd-divider" style={{ margin: '12px 0' }} />
                      <MoneyRow strong label="Total You Wire" value={fmt(invWire)} />
                      <hr className="sd-divider" style={{ margin: '12px 0' }} />
                      <MoneyRow strong label="Net to Company" sub="Your pro-rata share, after fees" value={fmt(invNet)} />
                    </>
                  ) : (
                    <>
                      <MoneyRow label="Target Raise" value={fmt(target)} info />
                      {chargeMgmt === 'yes' ? (
                        <MoneyRow label="Management Fee" sub={`${mgmtRate}% × ${mgmtYears}yr`} value={fmt(mgmtFee)} info />
                      ) : null}
                      <MoneyRow label={`Expense Reserve (${pct(reserve / target)})`} sub="What happens to excess/insufficient funds?" info value={fmt(reserve)} />
                      <MoneyRow small indent label="Est. Sydecar Fee" value={fmt(SYDECAR_FEE)} info />
                      <MoneyRow small indent label="Est. Remaining Expense Reserve (legal/admin)" value={fmt(remaining)} />
                      <MoneyRow small indent label="Blue Sky Fee" value={fmt(BLUE_SKY)} />
                      <hr className="sd-divider" style={{ margin: '12px 0' }} />
                      <MoneyRow strong label="Total Investor Wire" value={fmt(totalInvestorWire)} />
                      <hr className="sd-divider" style={{ margin: '12px 0' }} />
                      <MoneyRow strong label="Company Receives" sub="After fees, before distribution" value={fmt(companyReceives)} />
                    </>
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
