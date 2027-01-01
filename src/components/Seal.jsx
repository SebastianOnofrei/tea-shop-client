// A carved seal. Characters are laid out as they are on real seals: one column
// `clean` drops the worn texture, which turns to mud below about 3rem.
// read downwards, or for four characters two columns read right to left.
export default function Seal({ text, lang = 'zh-Hant', className = '', outline = false, clean = false }) {
  const chars = [...text]
  const two = chars.length === 4
  const rows = two ? 2 : chars.length, cols = two ? 2 : 1
  const w = cols * 50 + 18, h = rows * 50 + 18
  return (
    <svg className={`seal ${outline ? 'is-outline' : ''} ${className}`} viewBox={`0 0 ${w} ${h}`} lang={lang} aria-hidden="true" focusable="false">
      <g filter={clean ? undefined : 'url(#seal-worn)'}>
        <rect className="seal-body" x="2" y="2" width={w - 4} height={h - 4} rx="5" />
        <rect className="seal-line" x="7" y="7" width={w - 14} height={h - 14} rx="2" />
        {chars.map((c, i) => {
          const col = two ? 1 - Math.floor(i / 2) : 0, row = two ? i % 2 : i
          return <text key={i} x={9 + col * 50 + 25} y={9 + row * 50 + 42} textAnchor="middle">{c}</text>
        })}
      </g>
    </svg>
  )
}

export function InkFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {/* uneven edge and missing specks, as when cinnabar paste meets silk */}
        <filter id="seal-worn" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 5.9" result="specks" />
          <feComposite in="d" in2="specks" operator="in" />
        </filter>
        {/* glyphs that melt into one another like wet ink */}
        <filter id="ink-merge" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -8" />
        </filter>
      </defs>
    </svg>
  )
}
