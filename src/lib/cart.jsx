import { useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { shop } from '../config/brand.js'
import { CartContext } from './contexts.js'
import { teaById } from '../data/teas.js'

// A line is { key, teaId, grams, qty }. Prices are looked up, never stored, so a
// price change in teas.js reaches carts that were saved earlier.
const clampQty = (qty) => Math.min(shop.maxQuantity, Math.max(1, Math.round(qty) || 1))
const variantOf = (line) => teaById(line.teaId)?.variants.find((v) => v.grams === line.grams)

function reducer(lines, action) {
  switch (action.type) {
    case 'add': {
      const key = `${action.teaId}-${action.grams}`
      const existing = lines.find((l) => l.key === key)
      if (existing) return lines.map((l) => (l.key === key ? { ...l, qty: clampQty(l.qty + action.qty) } : l))
      return [...lines, { key, teaId: action.teaId, grams: action.grams, qty: clampQty(action.qty) }]
    }
    case 'qty': return lines.map((l) => (l.key === action.key ? { ...l, qty: clampQty(action.qty) } : l))
    case 'remove': return lines.filter((l) => l.key !== action.key)
    case 'restore': return lines.some((l) => l.key === action.line.key) ? lines : lines.toSpliced(action.index, 0, action.line)
    case 'sync': return action.lines
    default: return lines
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(shop.storageKey))
    if (!Array.isArray(saved)) return []
    return saved.filter((l) => l && variantOf(l)).map((l) => ({ key: `${l.teaId}-${l.grams}`, teaId: l.teaId, grams: l.grams, qty: clampQty(l.qty) }))
  } catch { return [] }
}

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(reducer, null, load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(shop.storageKey, JSON.stringify(lines)) } catch { /* private mode: cart lasts for this visit */ }
  }, [lines])

  // keep two tabs in step
  useEffect(() => {
    const onStorage = (e) => e.key === shop.storageKey && dispatch({ type: 'sync', lines: load() })
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => {
    const detailed = lines.map((line) => {
      const price = variantOf(line).price
      return { ...line, tea: teaById(line.teaId), price, total: price * line.qty }
    })
    return {
      lines: detailed, open, setOpen,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: detailed.reduce((n, l) => n + l.total, 0),
      add: (teaId, grams, qty = 1) => dispatch({ type: 'add', teaId, grams, qty }),
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      restore: (line, index) => dispatch({ type: 'restore', line: { key: line.key, teaId: line.teaId, grams: line.grams, qty: line.qty }, index }),
    }
  }, [lines, open])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
export const useCart = () => useContext(CartContext)
