// Development only. Try all ten loaders and ten interactions, then set
// `loader` in src/config/brand.js to the one you want. Not in the production build.
import { useEffect, useRef, useState } from 'react'
import Loader from '../components/Loader.jsx'
import Odometer from '../components/Odometer.jsx'
import Roll from '../components/Roll.jsx'
import { useSealStage } from '../components/SealStage.jsx'
import { teas } from '../data/teas.js'
import { STUDIO_KEY, activeLoader, loaders } from '../lib/loaders.js'
import { fitCanvas } from '../lib/teaBowl.js'
import { useI18n } from '../i18n/index.jsx'
import { useTitle } from '../lib/useTitle.js'

function Thumb({ kind }) {
  const ref = useRef(null)
  useEffect(() => {
    let raf = 0, visible = false; const began = performance.now() - Math.random() * 3000
    const frame = (now) => {
      raf = requestAnimationFrame(frame); if (!visible) return
      const t = (now - began) / 1000, { ctx, w, h } = fitCanvas(ref.current, 1.5)
      ctx.clearRect(0, 0, w, h); ctx.save(); loaders[kind].draw(ctx, w, h, Math.min(1, (t % 5) / 3.8), t); ctx.restore()
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(ref.current); raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); io.disconnect() }
  }, [kind])
  return <canvas ref={ref} />
}

export default function Studio() {
  useTitle('Studio')
  const { money } = useI18n(), { addTea } = useSealStage()
  const [chosen, setChosen] = useState(activeLoader), [playing, setPlaying] = useState(null), [price, setPrice] = useState(145), [fold, setFold] = useState(0), [shut, setShut] = useState(0), seal = useRef(null)
  const use = (kind) => { localStorage.setItem(STUDIO_KEY, kind); setChosen(kind) }
  const demos = [
    ['Ink fill', 'Ink floods a button from the exact point you enter, and the button leans towards you.', 'Every button', <button type="button" className="btn btn-seal"><span>Choose your tea</span></button>],
    ['Turning letters', 'Letters turn over one after another.', 'Menu and cart', <a className="nav-link studio-big" href="#turn" onClick={(e) => e.preventDefault()}><Roll>Asakura Chai</Roll></a>],
    ['Gold light', 'Light slides over gilding as the pointer moves.', 'Tea screen', <div className="studio-plate" data-sheen><span lang="zh-Hant">茶</span></div>],
    ['Lacquer tilt', 'The surface tips under your hand.', 'Round fans, home page', <div className="studio-plate" data-sheen data-tilt><img src={teas[0].photos[0].small} alt="" /></div>],
    ['Folding screen', 'One panel opens as the others fold.', 'The teas', <div className="studio-fold">{teas.map((t, i) => <i key={t.id} className={i === fold ? 'on' : ''} onPointerEnter={() => setFold(i)} onClick={() => setFold(i)}><img src={t.photos[0].small} alt="" /></i>)}</div>],
    ['Moon window', 'A round window follows the pointer and shows the tea.', 'Footer, next tea', <ul className="studio-list">{teas.slice(0, 3).map((t) => <li key={t.id} data-moon={t.photos[0].small}>{t.slug.replaceAll('-', ' ')}</li>)}</ul>],
    ['Seal press', 'The seal stamps the photo, then flies to the cart. This one really adds a tea.', 'Add to cart', <div ref={seal} className="studio-plate"><button type="button" className="btn" onClick={() => addTea(teas[1], 50, 1, seal.current)}>Press</button></div>],
    ['Rolling price', 'Digits roll to the new amount.', 'Prices and subtotal', <button type="button" className="studio-price" onClick={() => setPrice((p) => ({ 145: 270, 270: 510, 510: 1020, 1020: 145 })[p])}><Odometer>{money(price)}</Odometer><small>Press to change</small></button>],
    ['Tea rings', 'Press the surface and rings spread out.', 'Photos and brewing bowl', <div className="studio-plate is-tea" data-water />],
    ['Lacquer shutter', 'A green panel lifts away from the picture.', 'The teas, on arrival', <button type="button" className="studio-plate" onClick={() => setShut((n) => n + 1)} aria-label="Play again"><img src={teas[3].photos[0].small} alt="" /><i className="leaf-shutter is-demo" key={shut} /></button>],
  ]
  return (
    <div className="studio page">
      <h1>Studio</h1><p className="studio-lead">Ten loaders and ten interactions. Only you see this page: it is left out of the finished site.</p>
      <h2>Loaders</h2>
      <ul className="studio-loaders">{Object.entries(loaders).map(([kind, l]) => (
        <li key={kind} className={kind === chosen ? 'on' : ''}><div className="studio-thumb"><Thumb kind={kind} /></div>
          <h3><span lang="zh-Hant" aria-hidden="true">{l.glyph}</span>{l.name}</h3><p>{l.note}</p>
          <div><button type="button" className="btn btn-small" onClick={() => setPlaying(kind)}>Play</button><button type="button" className="btn btn-small" aria-pressed={kind === chosen} onClick={() => use(kind)}>{kind === chosen ? 'In use' : 'Use this'}</button></div></li>
      ))}</ul>
      <p className="studio-save">“Use this” applies it in this browser; reload any page to see it. To keep it for everyone, set <code>loader: '{chosen}'</code> in <code>src/config/brand.js</code>.</p>
      <h2>Interactions</h2>
      <ul className="studio-demos">{demos.map(([name, note, where, demo]) => <li key={name}><div className="studio-demo">{demo}</div><h3>{name}</h3><p>{note}</p><p className="studio-where">{where}</p></li>)}</ul>
      {playing && <Loader key={playing} kind={playing} onDone={() => setPlaying(null)} />}
    </div>
  )
}
