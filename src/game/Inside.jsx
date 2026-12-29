// Vue intérieure d'un lieu : la salle animée, puis ce qui a été construit.
import { useEffect, useRef } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { ui } from '../content'
import { ROOM_H, ROOM_W, drawRoom } from './rooms'

export default function Inside({ station, index, lang, onClose }) {
  const t = ui[lang].game
  const canvas = useRef(null)
  const close = useRef(null)
  const dialog = useRef(null)
  const p = station.project
  const tr = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)

  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf, tick = calm ? 130 : 0, last = 0
    const frame = (now) => {
      drawRoom(ctx, station.scene, index, Math.floor(tick))
      if (calm) return
      tick += Math.min((now - (last || now)) / 16.67, 3)
      last = now
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [station.scene, index])

  // la page ne défile pas pendant la visite ; Échap ressort, Tab reste dans la salle
  useEffect(() => {
    const before = document.activeElement
    const root = document.documentElement
    const overflow = root.style.overflow
    root.style.overflow = 'hidden'
    close.current.focus({ preventScroll: true })
    const key = (e) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab') return
      const items = dialog.current.querySelectorAll('a, button')
      const edge = e.shiftKey ? items[0] : items[items.length - 1]
      if (document.activeElement === edge) { e.preventDefault(); items[e.shiftKey ? items.length - 1 : 0].focus() }
    }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); root.style.overflow = overflow; before?.focus?.({ preventScroll: true }) }
  }, [onClose])

  return (
    <div className="inside" role="dialog" aria-modal="true" aria-label={station.title} ref={dialog}>
      <div className="inside-bar">
        <p className="kicker">{station.label}</p>
        <button className="pill" ref={close} onClick={onClose}>{t.exit} <X size={15} /></button>
      </div>
      <div className="inside-body">
        <figure>
          {p?.shot ? <img src={p.shot} alt={station.title} /> : <canvas ref={canvas} width={ROOM_W * 2} height={ROOM_H * 2} aria-hidden="true" />}
          {p?.shot ? <canvas ref={canvas} width={ROOM_W * 2} height={ROOM_H * 2} hidden /> : p && <figcaption>{t.illustration}</figcaption>}
        </figure>
        <div>
          <h2>{station.title}</h2>
          <p>{station.text}</p>
          {p && (
            <>
              <ul className="done">{tr(p.highlights).map((x) => <li key={x}>{x}</li>)}</ul>
              <ol className="flow" aria-label={ui[lang].archi}>{p.flow.map(tr).map((x) => <li key={x}>{x}</li>)}</ol>
              <ul className="tags">{p.tech.map((x) => <li key={x}>{x}</li>)}</ul>
              <a className="pill solid" href={`#p-${p.id}`} onClick={onClose}>{t.more} <ArrowRight size={15} /></a>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
