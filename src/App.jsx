import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import Curtain from './components/Curtain.jsx'
import Gates from './components/Gates.jsx'
import { activeLoader, loaders } from './lib/loaders.js'
import Loader from './components/Loader.jsx'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import CartDrawer from './components/CartDrawer.jsx'
import { InkFilters } from './components/Seal.jsx'
import { SealStage } from './components/SealStage.jsx'
import { EnteredContext } from './components/Reveal.jsx'
import { ScrollTrigger, lockScroll, prefersReduced, scrollTo, startSmoothScroll, useReducedMotion } from './lib/motion.js'
import { startInteractions } from './lib/fx.js'
import { useI18n } from './i18n/index.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import Cart from './pages/Cart.jsx'
import Credits from './pages/Credits.jsx'
import NotFound from './pages/NotFound.jsx'

// Development only: every loader and interaction side by side. Not part of the build.
const Studio = import.meta.env.DEV ? lazy(() => import('./pages/Studio.jsx')) : null

export default function App() {
  const { t } = useI18n()
  const location = useLocation()
  const navType = useNavigationType()
  const [shown, setShown] = useState(location) // the route on screen; lags behind while the curtain closes
  const [loading, setLoading] = useState(true)
  const [entered, setEntered] = useState(false)
  const curtain = useRef(null)
  const main = useRef(null)
  const positions = useRef(new Map())
  const run = useRef(0)
  const reduced = useReducedMotion()

  useEffect(() => { history.scrollRestoration = 'manual' }, [])
  useEffect(() => (reduced ? undefined : startSmoothScroll()), [reduced])
  useEffect(() => { lockScroll(loading) }, [loading])
  useEffect(startInteractions, [])

  const settle = useCallback((loc, top) => {
    ScrollTrigger.refresh()
    const anchor = loc.hash && document.getElementById(loc.hash.slice(1))
    scrollTo(anchor || top || 0, { immediate: true })
  }, [])

  const onLoaded = useCallback(async () => {
    settle(location)
    setEntered(true); setLoading(false)
    await curtain.current.open({ slow: true })
  }, [location, settle])

  useEffect(() => {
    if (location === shown) return
    if (location.pathname === shown.pathname) {
      setShown(location)
      const anchor = location.hash && document.getElementById(location.hash.slice(1))
      scrollTo(anchor || 0)
      return
    }
    const id = ++run.current
    positions.current.set(shown.key, window.scrollY)
    ;(async () => {
      await curtain.current.close()
      if (id !== run.current) return
      flushSync(() => setShown(location))
      settle(location, navType === 'POP' ? positions.current.get(location.key) : 0)
      main.current.focus({ preventScroll: true })
      await curtain.current.open({})
    })()
  }, [location]) // eslint-disable-line

  return (
    <EnteredContext.Provider value={entered}>
      <InkFilters />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main.current.focus() }}>{t('nav.skip')}</a>
      <SealStage>
        <div inert={loading}>
          <Nav path={shown.pathname} />
          <main id="main" ref={main} tabIndex={-1}>
            <Routes location={shown}>
              <Route path="/" element={<Home />} />
              <Route path="/teas" element={<Shop />} />
              <Route path="/teas/:slug" element={<Product key={shown.pathname} />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/credits" element={<Credits />} />
              {Studio && <Route path="/studio" element={<Suspense><Studio /></Suspense>} />}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
        </div>
      </SealStage>
      {loaders[activeLoader()].full ? <Gates ref={curtain} /> : <Curtain ref={curtain} />}
      {loading && <Loader onDone={onLoaded} withFilm={location.pathname === '/' && !prefersReduced()} />}
    </EnteredContext.Provider>
  )
}
