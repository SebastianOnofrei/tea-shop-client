import { useEffect } from 'react'
import { brand } from '../config/brand.js'
export const useTitle = (title) => useEffect(() => { document.title = title ? `${title} | ${brand.name}` : brand.name }, [title])
