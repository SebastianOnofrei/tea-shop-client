/** A price whose digits roll to their new value. Pass already formatted text. */
export default function Odometer({ children, className = '' }) {
  const chars = [...children]
  return (
    <span className={`odo ${className}`}><span className="sr-only">{children}</span>
      <span aria-hidden="true" className="odo-row">{chars.map((c, i) => {
        const key = chars.length - i // keyed from the right, so units stay units when a digit is added
        return /\d/.test(c)
          ? <span className="odo-slot" key={key}><span className="odo-reel" style={{ '--d': Number(c) }}>{'0123456789'.split('').map((d) => <b key={d}>{d}</b>)}</span><span className="odo-size">{c}</span></span>
          : <span key={key}>{c}</span>
      })}</span>
    </span>
  )
}
