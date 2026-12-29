import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, ChevronsDown, DoorOpen, Play, Volume2, VolumeX } from 'lucide-react'
import { profile, projects, timeline, ui } from '../content'
import { STEP } from './draw'
import { drawFloor, drawWorlds, lightWorlds } from './worlds'
import { drawBanner, drawDoor, drawMail, lightDoor } from './react'
import Inside from './Inside'
import { drawWalkers } from './walkers'
import { drawForeground, drawLamps, drawMountain, drawSky, fireflies, glow, headlight, lampLight, nightAt, shade } from './light'
import { drawBank, drawClouds, drawRain, drawStreet, drawTraffic, drawWouri } from './douala'
import { drawHero, drawScene, lightScene } from './sprites'
import { DIALOGS, burst, drawBirds, drawMarker, drawParticles, drawPeople, npcX } from './life'
import { MiniMap, Talk } from './Hud'
import { setSun } from './tint'
import { drawText, textWidth } from './font'
import { createAudio } from './audio'
import './game.css'

const HD = 2
const PX = 3 // pixels de défilement pour un pixel du jeu
const SCENE = ['townhall', 'board', 'arcade', 'servers', 'aya', 'ohren']

function stations(lang) {
  const tr = (v) => (typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)
  const step = (i, scene) => ({ scene, label: tr(timeline[i].year), title: tr(timeline[i].title), text: tr(timeline[i].text), tags: [] })
  return [
    { scene: 'start', start: true },
    step(0, 'school'),
    step(1, 'campus'),
    step(2, 'office'),
    ...projects.map((p, i) => ({ scene: SCENE[i], label: tr(p.kind), title: p.title, text: tr(p.summary), tags: p.tech.slice(0, 4), link: `#p-${p.id}`, project: p })),
    step(4, 'cyber'),
    { scene: 'mail', label: tr({ fr: 'Fin du niveau', en: 'End of level' }), title: ui[lang].contactTitle, text: ui[lang].contactLead, tags: [], link: '#contact', end: true },
  ]
}

// Objets à ramasser, entre les étapes. Un sur deux est en hauteur : il faut sauter.
const ITEMS = ['HTML', 'CSS', 'JS', 'React', 'Node', 'Python', 'SQL', 'Git', 'Flask', 'Docker', 'FastAPI', 'Ollama']
  .map((name, i) => ({ name, x: STEP * (i < 8 ? i : i - 8 + 0.3) + (i < 8 ? 150 : 180), high: i % 2 === 1 }))
  .concat({ name: 'Expo', x: STEP * 8 + 150, high: false }, { name: 'IAM', x: STEP * 9 + 150, high: true })

export default function Game({ lang }) {
  const t = ui[lang].game
  const list = stations(lang)
  const end = STEP * (list.length - 1)
  const section = useRef(null)
  const canvas = useRef(null)
  const input = useRef({ dir: 0, jump: false })
  const [current, setCurrent] = useState(0)
  const [got, setGot] = useState(0)
  const audio = useRef(null)
  const [sound, setSound] = useState(false)
  const [inside, setInside] = useState(null)
  const visiting = useRef(false)
  const leave = useCallback(() => setInside(null), [])
  // on n'entre ni au départ ni à la boîte aux lettres
  const canEnter = (i) => i > 0 && i < list.length - 1
  useEffect(() => { visiting.current = inside !== null }, [inside])

  useEffect(() => () => { audio.current?.close() }, [])

  // le son ne démarre qu'après un clic du visiteur
  const toggleSound = () => {
    if (sound) { audio.current?.close(); audio.current = null; setSound(false); return }
    audio.current = createAudio()
    audio.current?.resume()
    setSound(Boolean(audio.current))
  }

  useEffect(() => {
    const el = section.current
    const cv = canvas.current
    const ctx = cv.getContext('2d')
    // la rue est dessinée à part, pour recevoir la couleur du soir sans toucher au ciel
    const street = document.createElement('canvas')
    const sctx = street.getContext('2d')
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const taken = new Set()
    const bits = []
    const doors = list.map(() => 0)
    const unlocked = new Set()
    let banner = null
    let talk = -1, since = 0, wasAir = false
    let held = 0, running = 0, land = 0, idle = 0, party = 0, allDone = false
    // téléphone : l'écran du jeu est en haut, les textes et les boutons en dessous
    const small = matchMedia('(max-width: 700px)')
    const floor = () => h - (small.matches ? 24 : 52)
    let raf, w = 0, h = 0, last = 0, tick = 0, y = 0, vy = 0, prev = 0, facing = 1, walking = 0, station = -1

    const resize = () => {
      const r = cv.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      const scale = small.matches
        ? Math.min(2, Math.max(1, Math.round((r.height / 208) * dpr) / dpr))
        : Math.max(2, Math.floor(r.height / 260))
      w = Math.ceil(r.width / scale)
      h = Math.ceil(r.height / scale)
      // deux points de toile par pixel du décor : Soleil est dessinée plus finement
      cv.width = w * HD
      cv.height = h * HD
      ctx.setTransform(HD, 0, 0, HD, 0, 0)
      ctx.imageSmoothingEnabled = false
      street.width = w * HD
      street.height = h * HD
      sctx.setTransform(HD, 0, 0, HD, 0, 0)
      sctx.imageSmoothingEnabled = false
    }
    const range = () => el.offsetHeight - cv.closest('.stage').offsetHeight
    const playing = () => el.getBoundingClientRect().bottom > innerHeight * 0.6

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min((now - (last || now)) / 16.67, 3)
      last = now
      if (!playing() || document.hidden) { audio.current?.pause(); return }
      if (visiting.current) return
      audio.current?.resume()
      tick += calm ? 0 : dt
      const ctl = input.current
      // en maintenant la direction, la marche devient course
      held = ctl.dir ? held + dt : 0
      if (ctl.dir) window.scrollBy({ top: ctl.dir * (held > 45 ? 4.4 : 2.4) * PX * dt, behavior: 'instant' })
      const progress = Math.min(1, Math.max(0, (68 - el.getBoundingClientRect().top) / range()))
      const pos = progress * end
      const moved = pos - prev
      prev = pos
      if (Math.abs(moved) > 0.05) { facing = Math.sign(moved); walking = 8 } else walking = Math.max(0, walking - dt)
      // course : longue pression, ou défilement rapide (pas un saut direct sur la mini-carte)
      if (Math.abs(moved) / (dt || 1) > 3.4 && Math.abs(moved) < 60) running = 14
      else running = Math.max(0, running - dt)
      idle = walking > 0 || y > 0 ? 0 : idle + dt

      if (ctl.jump && y === 0) { vy = 6.2; audio.current?.play('jump'); if (!calm) burst(bits, 'dust', pos, floor() - 3) }
      ctl.jump = false
      y += vy * dt
      vy -= 0.34 * dt
      if (y <= 0) { y = 0; vy = 0 }

      const ground = floor()
      const me = w < 400 ? Math.round(w * 0.3) : Math.round(w * 0.38)
      const cam = pos - me
      if (wasAir && y === 0 && !calm) { burst(bits, 'dust', pos, ground - 3); land = 9 }
      land = Math.max(0, land - dt)
      if (running && y === 0 && !calm && Math.floor(tick / 9) !== Math.floor((tick - dt) / 9)) burst(bits, 'dust', pos - facing * 12, ground - 2)
      wasAir = y > 0
      const night = nightAt(progress)
      setSun(progress)
      // à l'arrivée, Soleil et l'habitant se saluent
      const stop = Math.round(pos / STEP)
      const greeting = !calm && idle > 8 && idle < 100 && Math.abs(pos - stop * STEP) < 55
      drawSky(ctx, w, h, ground, progress, tick)
      drawClouds(ctx, w, h, cam, tick, progress)
      drawBirds(ctx, w, h, tick, night > 0.5)
      drawMountain(ctx, w, ground, cam, progress)
      drawWouri(ctx, w, h, ground, cam, tick, progress)

      sctx.clearRect(0, 0, w, h)
      drawBank(sctx, w, ground, cam, (list.length - 1) * STEP - 104 - cam)
      drawWorlds(sctx, w, ground, cam, tick)
      drawStreet(sctx, w, ground, cam, tick)
      const seen = []
      for (let i = 0; i < list.length; i++) {
        // le lieu réagit quand Soleil arrive devant
        const here = i > 0 && Math.abs(pos - i * STEP) < 60
        doors[i] = calm ? Number(here) : Math.min(1, Math.max(0, doors[i] + (here ? 0.06 : -0.06) * dt))
        if (here && !unlocked.has(i)) {
          unlocked.add(i)
          banner = { i, age: 0 }
          audio.current?.play('win')
          if (!calm) for (const dx of [-30, 0, 30]) burst(bits, 'spark', i * STEP + dx, ground - 90)
        }
        const x = i * STEP + 46 - cam
        if (x > -100 && x < w + 100) {
          drawScene(sctx, list[i].scene, x, ground, tick + doors[i] * tick * 2, progress > 0.55 || doors[i] > 0.5)
          drawDoor(sctx, list[i].scene, x, ground, doors[i])
          seen.push([list[i].scene, x, i])
        }
      }
      drawLamps(sctx, w, ground, cam)
      drawFloor(sctx, w, h, ground, cam)
      const lights = drawTraffic(sctx, w, ground, cam, tick)
      shade(sctx, w, h, progress)
      ctx.drawImage(street, 0, 0, w, h)

      // tout ce qui éclaire
      lightWorlds(ctx, w, ground, cam, night, tick)
      for (const [scene, x, i] of seen) {
        lightScene(ctx, scene, x, ground, night, tick)
        if (night) drawDoor(ctx, scene, x, ground, doors[i])
        lightDoor(ctx, scene, x, ground, doors[i], tick)
        if (scene === 'mail') drawMail(ctx, x, ground, doors[i], tick)
      }
      lampLight(ctx, w, ground, cam, night)
      for (const [x, y, dir] of lights) headlight(ctx, x, y, dir, ground, night)
      // les personnages passent sur la toile fine, devant la rue
      drawWalkers(ctx, w, ground, cam, tick, progress)
      drawPeople(ctx, w, ground, cam, tick, greeting ? stop : -1, progress)
      fireflies(ctx, w, ground, cam, tick, night)

      for (const it of ITEMS) {
        if (taken.has(it.name)) continue
        const x = it.x - cam
        const iy = ground - (it.high ? 68 : 22) + Math.round(Math.sin(tick / 14 + it.x) * 2)
        if (Math.abs(it.x - pos) < 14 && Math.abs(ground - y - 22 - iy) < 28) { taken.add(it.name); setGot(taken.size); audio.current?.play('collect'); if (!calm) burst(bits, 'spark', it.x, iy); continue }
        if (x < -30 || x > w + 30) continue
        const half = Math.ceil(textWidth(it.name) / 2) + 4
        ctx.fillStyle = '#2b1b1b'; ctx.fillRect(Math.round(x - half - 1), iy - 8, half * 2 + 2, 14)
        ctx.fillStyle = '#ffd9a0'; ctx.fillRect(Math.round(x - half), iy - 7, half * 2, 12)
        drawText(ctx, it.name, Math.round(x), iy - 4, '#2b1b1b')
      }

      const shadow = Math.max(4, 11 - Math.round(y / 8))
      // victoire : tous les outils ramassés, ou arrivée au bout du chemin
      if (!allDone && taken.size === ITEMS.length) { allDone = true; party = 220; audio.current?.play('win') }
      party = Math.max(0, party - dt)
      const cheer = !calm && (party > 0 || (idle > 110 && pos > end - 40))
      const hop = cheer && y === 0 ? Math.abs(Math.sin(tick / 9)) * 5 : 0
      if (night) glow(ctx, me, ground - y - 24, 26, 32, '255,200,150', 0.22 * night)
      if (greeting || cheer) facing = 1
      drawHero(ctx, me, ground, { walking: walking > 0, running: running > 0, pos, air: y > 0, rise: vy > 0, land, greet: greeting, cheer, tick, facing, shadow, progress })(y + hop)
      drawParticles(ctx, bits, cam, dt)
      drawForeground(ctx, w, h, ground, cam, tick, me + 30)
      if (banner) { drawBanner(ctx, me, ground, t.unlocked, banner.age); banner.age += dt }
      drawRain(ctx, w, ground, progress, tick)
      // le personnage le plus proche parle
      const close = Math.round(pos / STEP)
      const speaker = Math.abs(pos - close * STEP) < 55 ? close : -1
      if (speaker !== talk) {
        talk = speaker; since = 0
      }
      // petit bip pendant que la bulle s'écrit
      if (talk >= 0 && !calm) {
        const before = Math.floor(since * 0.7), after = Math.floor((since + dt) * 0.7)
        if (Math.floor(after / 4) > Math.floor(before / 4) && after <= DIALOGS[talk][lang].length) audio.current?.play('talk')
      }
      since += dt
      if (talk >= 0) drawMarker(ctx, ground, npcX(talk) - cam, tick)

      const near = Math.round(pos / STEP)
      if (near !== station) { station = near; setCurrent(near) }
    }

    const typing = (e) => e.target.closest?.('input, textarea, select, button, a')
    // toucher le bâtiment pour y entrer
    const tap = (e) => {
      const r = cv.getBoundingClientRect()
      const x = ((e.clientX - r.left) * w) / r.width, up = floor() - ((e.clientY - r.top) * h) / r.height
      const i = Math.round(prev / STEP)
      if (canEnter(i) && doors[i] > 0.5 && Math.abs(x - (i * STEP + 46 - prev + (w < 400 ? Math.round(w * 0.3) : Math.round(w * 0.38)))) < 60 && up > -10 && up < 150) setInside(i)
    }
    const down = (e) => {
      if (!playing() || visiting.current || e.altKey || e.ctrlKey || e.metaKey) return
      const near = Math.round(prev / STEP)
      if ((e.key === 'Enter' || e.key === 'e') && canEnter(near) && doors[near] > 0.5 && !typing(e)) { e.preventDefault(); setInside(near); return }
      const side = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (side) { input.current.dir = side; e.preventDefault() }
      else if ((e.key === 'ArrowUp' || e.key === ' ') && !typing(e)) { input.current.jump = true; e.preventDefault() }
    }
    const up = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') input.current.dir = 0 }
    const stop = () => { input.current.dir = 0 }

    const ro = new ResizeObserver(resize)
    ro.observe(cv)
    resize()
    raf = requestAnimationFrame(frame)
    cv.addEventListener('click', tap)
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('blur', stop)
    addEventListener('pointerup', stop)
    addEventListener('pointercancel', stop)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect()
      cv.removeEventListener('click', tap)
      removeEventListener('keydown', down); removeEventListener('keyup', up); removeEventListener('blur', stop)
      removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop)
    }
  }, [end, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const goTo = (i) => {
    const el = section.current
    const range = el.offsetHeight - canvas.current.closest('.stage').offsetHeight
    window.scrollTo({ top: el.offsetTop - 68 + (range * i) / (list.length - 1) })
  }
  const hold = (dir) => ({
    onPointerDown: (e) => { e.preventDefault(); input.current.dir = dir },
    onPointerLeave: () => { input.current.dir = 0 },
    onContextMenu: (e) => e.preventDefault(),
    onKeyDown: (e) => { if (e.key === 'Enter') input.current.dir = dir },
    onKeyUp: () => { input.current.dir = 0 },
  })
  const s = list[current]

  return (
    <div id="top" className="game" ref={section} style={{ '--travel': `${end * PX}px` }}>
      <div className="stage">
        <div className="screen"><canvas ref={canvas} aria-hidden="true" /></div>
        <div className="hud">
          <MiniMap list={list} current={current} goTo={goTo} label={(x, i) => `${t.stage} ${i + 1} : ${x.start ? t.start : x.title}`} />
          <span className="score">{t.items} {got}/{ITEMS.length}</span>
          <button className="pill sound" onClick={toggleSound} aria-pressed={sound} aria-label={t.sound}>{sound ? <Volume2 size={15} /> : <VolumeX size={15} />} <span>{t.sound}</span></button>
          <a className="pill" href="#work">{t.skip} <ChevronsDown size={15} /></a>
        </div>

        <div className={s.start ? 'card card-start' : 'card'} aria-live="polite">
          <h1 className={s.start ? '' : 'sr'}>{profile.name}<span>{ui[lang].role}</span></h1>
          {s.start ? (
            <>
              <p>{t.how}</p>
              <div className="start">
                <button className="play" onClick={() => goTo(1)}><Play size={18} fill="currentColor" /> {t.play}</button>
                <button className="pill" onClick={() => { if (!sound) toggleSound(); goTo(1) }}><Volume2 size={15} /> {t.playSound}</button>
              </div>
            </>
          ) : (
            <>
              <p className="kicker">{s.label}</p>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              {s.tags.length > 0 && <ul>{s.tags.map((x) => <li key={x}>{x}</li>)}</ul>}
              {(canEnter(current) || s.link) && (
                <div className="actions">
                  {canEnter(current) && <button className="pill enter" onClick={() => setInside(current)}><DoorOpen size={15} /> {t.enter}</button>}
                  {s.link && <a className="pill solid" href={s.link}>{s.end ? ui[lang].write : t.more} <ArrowRight size={15} /></a>}
                </div>
              )}
              {s.end && got === ITEMS.length && <p className="kicker">{t.all}</p>}
            </>
          )}
        </div>

        <Talk key={`${current}-${lang}`} i={current} lang={lang} />
        <p className="sr" aria-live="polite">{DIALOGS[current].who[lang]} : {DIALOGS[current][lang]}</p>

        <div className="pad">
          <button {...hold(-1)} aria-label={t.left}><ArrowLeft /></button>
          <button {...hold(1)} aria-label={t.right}><ArrowRight /></button>
          <button className="jump" onPointerDown={(e) => { e.preventDefault(); input.current.jump = true }} onClick={(e) => { if (e.detail === 0) input.current.jump = true }} aria-label={t.jump}><ArrowUp /></button>
        </div>
        {inside !== null && <Inside station={list[inside]} index={inside} lang={lang} onClose={leave} />}
      </div>
    </div>
  )
}
