import { Fragment } from 'react';

/* ──────────────────────────────────────────────────────────────────────────
   DocKit — documentation-only primitives for the in-app design-system reference.
   Kept separate from src/components (the product library) so docs chrome never
   leaks into the product. Everything here is built from the system's own tokens.
   ────────────────────────────────────────────────────────────────────────── */

function DragHandle() {
  return (
    <span aria-hidden style={{
      display: 'grid', gridTemplateColumns: 'repeat(2, 3px)', gap: 3,
      marginRight: 4, opacity: 0.5,
    }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <span key={i} style={{ width: 3, height: 3, borderRadius: 999, background: 'var(--fg-subtle)' }} />
      ))}
    </span>
  );
}

/* Board background + header — mirrors the Foundations board. */
export function DocCanvas({ title, subtitle, controls, tabs, children }) {
  return (
    <div style={{
      height: '100%', overflow: 'auto',
      background: 'var(--bg-canvas)',
      backgroundImage: 'radial-gradient(var(--border-subtle) 1px, transparent 1px)',
      backgroundSize: '22px 22px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 40px 96px' }}>
        <header style={{ display: 'flex', alignItems: 'flex-start', gap: 24, marginBottom: 28, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 280 }}>
            <h1 className="t-display" style={{ margin: '0 0 8px' }}>{title}</h1>
            {subtitle ? <p className="t-body-lg fg-muted" style={{ margin: 0, maxWidth: 620 }}>{subtitle}</p> : null}
          </div>
          {controls}
        </header>
        {tabs}
        <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 44 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* A Figma-style "frame": ⠿ handle + title + one-line description, wrapping a
   responsive 12-column specimen grid. */
export function DocSection({ id, title, desc, children }) {
  return (
    <section id={id} style={{ scrollMarginTop: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <DragHandle />
        <h2 className="t-h3" style={{ margin: 0 }}>{title}</h2>
        {desc ? <span className="t-body-sm fg-muted">· {desc}</span> : null}
      </div>
      <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-xl)',
        padding: 24,
        boxShadow: 'var(--elev-1)',
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 16 }}>
          {children}
        </div>
      </div>
    </section>
  );
}

/* One labeled specimen: eyebrow + name + desc, the live example, optional spec
   footer. `span` = grid columns (1–12). `block` lets content own its own width
   (forms, tables); otherwise examples wrap centered like chips. */
export function Specimen({ label, name, desc, spec, span = 4, block = false, children }) {
  return (
    <div style={{ gridColumn: `span ${span}`, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
      {label ? <div className="t-micro fg-subtle" style={{ marginBottom: 6 }}>{label}</div> : null}
      {name ? <div className="t-body-md" style={{ marginBottom: desc ? 2 : 10 }}>{name}</div> : null}
      {desc ? <div className="t-body-sm fg-muted" style={{ marginBottom: 12 }}>{desc}</div> : null}
      <div style={{
        flex: 1,
        ...(block
          ? { display: 'block' }
          : { display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }),
        padding: 18,
        background: 'var(--bg-canvas)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        minHeight: 56,
      }}>
        {children}
      </div>
      {spec ? <div style={{ marginTop: 10 }}>{spec}</div> : null}
    </div>
  );
}

/* Variant × state matrix with labeled rows and columns. */
export function VariantGrid({ cols, rows }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `minmax(72px, auto) repeat(${cols.length}, 1fr)`,
      gap: 12, alignItems: 'center', width: '100%',
    }}>
      <span />
      {cols.map(c => <div key={c} className="t-micro fg-subtle" style={{ textAlign: 'center' }}>{c}</div>)}
      {rows.map(r => (
        <Fragment key={r.label}>
          <div className="t-body-sm fg-muted">{r.label}</div>
          {r.cells.map((cell, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'center' }}>{cell}</div>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

/* Monospace token / prop annotation chip. */
export function Token({ children }) {
  return (
    <code style={{
      font: 'var(--t-caption)/1.5 var(--font-mono)',
      color: 'var(--fg-muted)',
      background: 'var(--bg-surface-2)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)',
      padding: '2px 6px',
      display: 'inline-block',
      wordBreak: 'break-word',
    }}>{children}</code>
  );
}

/* Color swatch used by the Foundations page. `value` is any CSS color (incl.
   var() references, so swatches stay live across theme changes). */
export function Swatch({ name, varName, value, height = 48 }) {
  return (
    <div style={{ minWidth: 0 }}>
      <div style={{
        height, borderRadius: 'var(--radius-sm)',
        background: value, border: '1px solid var(--border-subtle)',
      }} />
      <div className="t-body-sm" style={{ fontWeight: 500, marginTop: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
      {varName ? <div className="t-mono fg-subtle" style={{ fontSize: 10, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{varName}</div> : null}
    </div>
  );
}

/* Compact segmented control for the docs controls (theme / density / radius). */
function Segmented({ label, value, options, onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span className="t-micro fg-subtle">{label}</span>
      <div style={{
        display: 'inline-flex', padding: 2,
        background: 'var(--bg-surface-2)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
      }}>
        {options.map(({ value: val, label: lbl }) => {
          const active = val === value;
          return (
            <button key={val} onClick={() => onChange(val)}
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

/* Live token-mode controls — surfaces the latent theme/typescale/radius
   capabilities already defined in tokens.css. */
export function DocControls({ theme, setTheme, density, setDensity, radius, setRadius }) {
  return (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <Segmented label="Theme" value={theme} onChange={setTheme}
        options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      <Segmented label="Density" value={density} onChange={setDensity}
        options={[
          { value: 'compact', label: 'Compact' },
          { value: 'balanced', label: 'Balanced' },
          { value: 'editorial', label: 'Editorial' },
        ]} />
      <Segmented label="Radius" value={radius} onChange={setRadius}
        options={[
          { value: 'sharp', label: 'Sharp' },
          { value: 'default', label: 'Default' },
          { value: 'rounded', label: 'Rounded' },
        ]} />
    </div>
  );
}
