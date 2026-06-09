import Icon from './Icon.jsx';

export { Icon };

export function Button({ variant = 'primary', size, children, icon, iconRight, ...rest }) {
  return (
    <button className={`sd-btn sd-btn--${variant}${size ? ' sd-' + size : ''}`} {...rest}>
      {icon ? <Icon name={icon} size={16} /> : null}
      {children}
      {iconRight ? <Icon name={iconRight} size={16} /> : null}
    </button>
  );
}

export function Badge({ variant = 'neutral', children, dot, square }) {
  return (
    <span className={`sd-badge sd-badge--${variant}${square ? ' sd-square' : ''}`}>
      {dot ? <span className="dot" /> : null}
      {children}
    </span>
  );
}

export function Field({ label, help, error, children }) {
  return (
    <label className="sd-field">
      {label ? <span className="sd-field-label">{label}</span> : null}
      {help ? <span className="sd-field-help">{help}</span> : null}
      {children}
      {error ? <span className="sd-field-err">{error}</span> : null}
    </label>
  );
}

export function Input({ underline, ...rest }) {
  return <input className={`sd-input${underline ? ' sd-underline' : ''}`} {...rest} />;
}

export function Select({ underline, placeholder, options, value, defaultValue, children, ...rest }) {
  const opts = options ? options.map(o => typeof o === 'string' ? { value: o, label: o } : o) : null;
  const showPlaceholder = placeholder != null;
  return (
    <select
      className={`sd-select${underline ? ' sd-underline' : ''}`}
      value={value}
      defaultValue={value === undefined && defaultValue === undefined && showPlaceholder ? '' : defaultValue}
      {...rest}
    >
      {showPlaceholder ? <option value="" disabled hidden>{placeholder}</option> : null}
      {opts ? opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>) : children}
    </select>
  );
}

export function Checkbox({ label, ...rest }) {
  return <label className="sd-check"><input type="checkbox" {...rest} /><span>{label}</span></label>;
}

export function Radio({ label, ...rest }) {
  return <label className="sd-radio"><input type="radio" {...rest} /><span>{label}</span></label>;
}

export function Switch({ checked, onChange, label, disabled, ...rest }) {
  return (
    <label className={`sd-switch${disabled ? ' is-disabled' : ''}`}>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange && onChange(e.target.checked)}
        {...rest}
      />
      <span className="sd-switch-track"><span className="sd-switch-thumb" /></span>
      {label ? <span className="sd-switch-label">{label}</span> : null}
    </label>
  );
}

export function RadioCard({ title, description, selected, onClick }) {
  return (
    <div className={`sd-radio-card${selected ? ' is-selected' : ''}`} onClick={onClick}>
      <input
        type="radio"
        className="sd-radio"
        style={{
          appearance: 'none', WebkitAppearance: 'none', margin: 0, marginTop: 3,
          width: 18, height: 18, flex: '0 0 18px', borderRadius: 999,
          border: '1.5px solid var(--field-border)', background: 'var(--field-bg)',
          boxShadow: selected ? 'inset 0 0 0 5px var(--brand-primary)' : 'none',
          cursor: 'pointer',
        }}
        checked={selected} readOnly
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="sd-radio-card-title">{title}</div>
        {description ? <div className="sd-radio-card-desc">{description}</div> : null}
      </div>
    </div>
  );
}

export function Card({ elev, style, children, ...rest }) {
  return (
    <div className={`sd-card${elev ? ' sd-card-elev' : ''}`} style={style} {...rest}>
      {children}
    </div>
  );
}

export function Tabs({ items, value, onChange }) {
  return (
    <div className="sd-tabs">
      {items.map(it => (
        <button key={it} className={`sd-tab${value === it ? ' is-active' : ''}`}
          onClick={() => onChange && onChange(it)}>{it}</button>
      ))}
    </div>
  );
}

export function SearchField({ placeholder = 'Search', shortcut = '⌘K', style }) {
  return (
    <div className="sd-searchfield" style={style}>
      <Icon name="search" size={16} style={{ flex: '0 0 16px' }} />
      <span className="placeholder">{placeholder}</span>
      {shortcut ? <span className="sd-kbd">{shortcut}</span> : null}
    </div>
  );
}

export function UserPill({ count = 1 }) {
  return (
    <div className="sd-user-pill">
      <div className="glyph"><Icon name="user" size={16} /></div>
      <span className="count">+{count}</span>
    </div>
  );
}

export function Avatar({ initials, size = 32, style }) {
  return (
    <div className="sd-avatar" style={{ width: size, height: size, fontSize: size * 0.42, ...style }}>
      {initials}
    </div>
  );
}
