import { createContext } from 'react'

// Kept apart from their providers so hot reload never swaps them for new ones.
export const I18nContext = createContext(null)
export const CartContext = createContext(null)
