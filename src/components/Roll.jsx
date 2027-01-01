/** Letters turn over one after another when the link or button around it is hovered. */
export default function Roll({ children }) {
  return (
    <span className="roll-text"><span className="sr-only">{children}</span>
      <span aria-hidden="true">{[...children].map((c, i) => <i key={i} data-c={c} style={{ '--i': i }}>{c === ' ' ? '\u00a0' : c}</i>)}</span>
    </span>
  )
}
