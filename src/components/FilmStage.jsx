import { useCallback, useEffect, useRef, useState } from 'react'
import FilmCanvas from '../film/FilmCanvas.jsx'
import { FILM_LENGTH } from '../film/shader.js'
import Seal from './Seal.jsx'
import { brand, film } from '../config/brand.js'
import { lockScroll, useReducedMotion } from '../lib/motion.js'
import { useI18n } from '../i18n/index.jsx'

const DARK_FROM = 34.6, DARK_TO = 42.9
const plateAt = (s) => (s < 13 ? 0 : s < 24.4 ? 1 : s < 34.4 ? 2 : s < 43 ? 3 : 0)

/**
 * The presentational film. It runs behind the hero and opens into a full-screen
 * viewing mode with captions. Swap in real footage with film.videoSrc.
 */
export default function FilmStage({ cinema, onClose, children, started }) {
  const { t } = useI18n()
  const reduced = useReducedMotion()
  const controls = useRef(null), video = useRef(null), root = useRef(null), range = useRef(null), closeButton = useRef(null)
  const [playing, setPlaying] = useState(!reduced)
  const [second, setSecond] = useState(0) // whole-ish seconds: enough for captions and tone
  const [available, setAvailable] = useState(Boolean(film.videoSrc))
  const [length, setLength] = useState(FILM_LENGTH)

  const onTime = useCallback((time) => {
    if (range.current && document.activeElement !== range.current) range.current.value = time
    setSecond(Math.round(time * 5) / 5)
  }, [])
  const seek = (s) => { if (video.current) video.current.currentTime = s; else controls.current?.seek(s) }

  useEffect(() => { if (reduced) setPlaying(false) }, [reduced])
  useEffect(() => { if (video.current) playing && started ? video.current.play().catch(() => {}) : video.current.pause() }, [playing, started])
  useEffect(() => {
    if (!cinema) return
    const others = [...document.querySelectorAll('.nav, .footer, .home > section:not(.hero), .hero-copy')]
    others.forEach((el) => { el.inert = true }); lockScroll(true); setPlaying(true); seek(0); closeButton.current.focus()
    const onKey = (e) => { if (e.key === 'Escape') onClose(); if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); setPlaying((p) => !p) } }
    window.addEventListener('keydown', onKey)
    return () => { others.forEach((el) => { el.inert = false }); lockScroll(false); window.removeEventListener('keydown', onKey) }
  }, [cinema]) // eslint-disable-line

  const dark = !film.videoSrc && available && second > DARK_FROM && second < DARK_TO
  const caption = t('film.captions').find((c) => second >= c.from && second < c.to)
  const ending = second >= 39.8 && second < 43
  return (
    <div className={`film ${cinema ? 'is-cinema' : ''} ${dark ? 'is-dark' : ''}`} ref={root} role={cinema ? 'dialog' : undefined} aria-modal={cinema || undefined} aria-label={cinema ? t('film.label') : undefined}>
      <div className="film-picture">
        <img src={film.poster} alt="" className="film-poster" fetchPriority="high" />
        {film.videoSrc
          ? <video ref={video} src={film.videoSrc} poster={film.poster} muted loop playsInline className="film-canvas" style={{ opacity: 1 }} onLoadedMetadata={(e) => { setLength(e.target.duration) }} onTimeUpdate={(e) => onTime(e.target.currentTime)} />
          : <FilmCanvas cinema={cinema} playing={playing && started} controls={controls} onTime={onTime} onReady={() => { setAvailable(true); if (reduced) controls.current.seek(9) }} />}
      </div>
      {children}
      {cinema && (
        <>
          <p className="film-caption" key={caption?.text} aria-live="polite">{caption?.text}</p>
          {ending && <div className="film-seal"><Seal text={brand.hanzi} lang={brand.hanziLang} /></div>}
        </>
      )}
      <div className="film-bar">
        {available && <button type="button" className="film-toggle" onClick={() => setPlaying((p) => !p)} aria-label={playing ? t('hero.pause') : t('hero.play')}><i className={playing ? 'pause' : 'play'} /></button>}
        {cinema
          ? <><input ref={range} type="range" min="0" max={length} step="0.1" defaultValue="0" aria-label={t('film.seek')} onChange={(e) => { seek(Number(e.target.value)) }} /><button type="button" className="brush-link" ref={closeButton} onClick={onClose}>{t('film.close')}</button></>
          : <p className="film-plate" key={plateAt(second)}>{!film.videoSrc && t('film.plates')[available ? plateAt(second) : 0]}</p>}
      </div>
    </div>
  )
}
