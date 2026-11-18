export const Arrow = () => <span aria-hidden="true">↗</span>

export const CheckIcon = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Pill-shaped segmented control (Day / Week / Month in the reference). */
export function Segmented({ options, value, onChange, label, small }) {
  return (
    <div className={`segmented${small ? ' small' : ''}`} role="group" aria-label={label}>
      {options.map(o => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** iOS-style switch. */
export function Toggle({ checked, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)}>
      <i />
    </button>
  )
}

/** Green-tick checklist. `checked` is an { [id]: boolean } map. */
export function Checklist({ items, checked, onToggle }) {
  return (
    <ul className="checklist">
      {items.map(item => (
        <li key={item.id}>
          <button type="button" aria-pressed={!!checked[item.id]} onClick={() => onToggle(item.id)}>
            <span className="check"><CheckIcon /></span>
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Decorative cropped keycaps. */
export function Keycaps({ keys }) {
  return (
    <div className="keycaps" aria-hidden="true">
      {keys.map(([corner, glyph]) => (
        <div className="key" key={corner}>
          <small>{corner}</small>
          <span>{glyph}</span>
        </div>
      ))}
    </div>
  )
}

export const PlayIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4.5 2.8v10.4a.6.6 0 0 0 .9.5l8.2-5.2a.6.6 0 0 0 0-1L5.4 2.3a.6.6 0 0 0-.9.5z" fill="currentColor" /></svg>
)
export const PauseIcon = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><rect x="3.5" y="2.5" width="3.2" height="11" rx="1" fill="currentColor" /><rect x="9.3" y="2.5" width="3.2" height="11" rx="1" fill="currentColor" /></svg>
)
export const SkipIcon = ({ back }) => (
  <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M3 2.8v10.4a.6.6 0 0 0 .9.5l7-4.5V7.3l-7-4.5a.6.6 0 0 0-.9 0z" fill="currentColor" /><rect x="11.5" y="2.5" width="2" height="11" rx="1" fill="currentColor" />
  </svg>
)
