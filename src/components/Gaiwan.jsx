/** A lidded cup on its saucer, drawn in one gold line. Shown when the cart is empty. */
export default function Gaiwan() {
  const lines = ['M70 96c2 40 24 62 60 62s58-22 60-62', 'M62 96h136', 'M104 158l-4 12h60l-4-12', 'M52 172c20 14 136 14 156 0c-8-5-30-8-48-9', 'M52 172c8-5 30-8 48-9', 'M78 90c8-26 30-36 52-36s44 10 52 36', 'M72 90h116', 'M116 54c0-12 28-12 28 0', 'M92 116c12 6 18-8 30 0s18-8 30 0 12 2 18 0', 'M98 130c10 5 16-6 26 0s16-6 26 0 8 2 12 0']
  const steam = ['M112 38c-8-8 8-14 0-24', 'M130 34c-9-10 9-17 0-30', 'M148 38c-8-8 8-14 0-24']
  return (
    <svg className="gaiwan" viewBox="0 0 260 190" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
      {lines.map((d, i) => <path key={d} d={d} pathLength="1" style={{ '--i': i }} />)}
      <g className="gaiwan-steam">{steam.map((d, i) => <path key={d} d={d} pathLength="1" style={{ '--i': i }} />)}</g>
    </svg>
  )
}
