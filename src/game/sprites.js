// Pixel art dessiné par le code. Chaque image est préparée une fois, contournée, puis réutilisée.
import { drawText, textWidth } from './font'
import { figure, place } from './human'
import { SOLEIL } from './cast'
import { building } from './buildings'
import { glow } from './light'
import { rim } from './tint'

const OUT = '#24151c'
const cache = new Map()

export function sprite(key, w, h, paint) {
  let c = cache.get(key)
  if (c) return c
  c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')
  const r = (color, x, y, rw = 1, rh = 1) => { g.fillStyle = color; g.fillRect(x, y, rw, rh) }
  r.ctx = g
  paint(r)
  // silhouette gardée de côté (pour le liseré de lumière), puis volume et contour
  c.core = document.createElement('canvas')
  c.core.width = w
  c.core.height = h
  c.core.getContext('2d').drawImage(c, 0, 0)
  // le volume : lumière venant d'en haut à gauche, ombre en bas à droite et au pied
  g.globalCompositeOperation = 'source-atop'
  const light = g.createLinearGradient(0, 0, w, h)
  light.addColorStop(0, 'rgba(255,232,196,.24)'); light.addColorStop(0.45, 'rgba(255,232,196,0)'); light.addColorStop(1, 'rgba(46,24,78,.3)')
  g.fillStyle = light; g.fillRect(0, 0, w, h)
  const foot = g.createLinearGradient(0, h * 0.72, 0, h)
  foot.addColorStop(0, 'rgba(36,16,48,0)'); foot.addColorStop(1, 'rgba(36,16,48,.22)')
  g.fillStyle = foot; g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'source-over'
  cache.set(key, c)
  return c
}


/* ───────── Soleil (voir human.js et cast.js) ───────── */
// l'allure passe en douceur de l'arrêt à la marche puis à la course
const move = { gait: 0, run: 0, phase: 0, pos: 0, tick: 0 }

export function drawHero(ctx, x, ground, { walking, running, pos, air, rise, land, greet, cheer, tick, facing, shadow, progress }) {
  const dt = Math.min(4, Math.max(0, tick - move.tick))
  const step = Math.min(8, Math.abs(pos - move.pos))
  const ease = (from, to, k) => from + (to - from) * Math.min(1, k * dt)
  move.gait = ease(move.gait, walking && !air ? 1 : 0, 0.16)
  move.run = ease(move.run, running ? 1 : 0, 0.1)
  // le cycle avance avec la distance parcourue : les pieds ne patinent pas
  move.phase += step / (44 + 34 * move.run)
  move.tick = tick
  move.pos = pos
  const up = cheer ? 'up' : undefined
  const pose = {
    gait: move.gait, run: move.run, phase: move.phase, air, rise: rise ? 1 : 0, t: greet ? Math.floor(tick / 2) * 2 : 0,
    breath: Math.round(Math.sin(tick / 26) * 2) / 2, blink: tick % 190 > 183, smile: greet || cheer,
    armR: up || (greet ? 'wave' : undefined), armL: up, flow: Math.min(1, move.gait * (0.35 + move.run * 0.65) + (air ? 0.7 : 0) + Math.round(Math.sin(tick / 21)) * 0.08),
  }
  const img = figure(progress === undefined ? 'soleil-still' : 'soleil', SOLEIL, pose, progress)
  ctx.fillStyle = 'rgba(20,10,20,.3)'
  ctx.beginPath(); ctx.ellipse(x, ground, shadow, 2.2, 0, 0, Math.PI * 2); ctx.fill()
  // étirement pendant l'impulsion, écrasement à l'atterrissage
  const [sx, sy] = land > 0 ? [1 + land / 60, 1 - land / 66] : air && rise ? [0.96, 1.05] : [1, 1]
  return (lift) => place(ctx, img, x, ground - lift + 0.5, { flip: facing < 0, sx, sy })
}

/* ───────── Bâtiments (voir buildings.js) ───────── */
const SIGNS = {
  school: ['LYCÉE', 80, 111], campus: ['IUT DOUALA', 80, 108], office: ['DIGIPLUS', 80, 111], townhall: ['e-MAIRIE', 80, 69],
  board: ['TASKFLOW', 80, 103], arcade: ['OBSIDIAN', 80, 99], servers: ['LOCAL AI', 80, 113], mail: ['LA POSTE', 80, 110],
  aya: ['AYA', 80, 108], ohren: ['OHREN', 80, 110], cyber: ['CYBERSÉCURITÉ', 80, 98],
}

// Parties animées, dessinées par-dessus l'image préparée. (l, t) = coin haut gauche.
const LIVE = {
  school(ctx, box, t) { box('#9caf88', 141.4, 40 + (Math.floor(t / 20) % 2), 13, 8) },
  townhall(ctx, box, t) { box('#e8d5d0', 143, 46, 1.4, 34); box('#2f7a4f', 144.4, 46 + (Math.floor(t / 20) % 2), 4, 9); box('#c4444a', 148.4, 46, 4, 9); box('#eec04a', 152.4, 46 + (Math.floor(t / 20) % 2), 4, 9) },
  board(ctx, box, t) { const k = Math.floor(t / 45) % 3; box('#fdf1e4', 29 + k * 9, 151, 7, 4) },
  arcade(ctx, box, t) { for (let i = 0; i < 9; i++) if ((i + Math.floor(t / 12)) % 3 === 0) box('#fff3cc', 51 + i * 7, 34, 2, 2) },
  servers(ctx, box, t) { for (let i = 0; i < 9; i++) box((i * 5 + Math.floor(t / 14)) % 4 ? '#7df0b0' : '#ffc76a', 22 + i * 14, 110, 2, 2); box(Math.floor(t / 30) % 2 ? '#ff8a80' : '#7a3a40', 135, 19, 2, 2) },
  // le repère du cycle avance autour de la rosace
  aya(ctx, box, t) {
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, on = i === Math.floor(t / 18) % 12; box(on ? '#24151c' : ['#c4546e', '#f59e0b', '#22a85a'][Math.floor(i / 4)], Math.round(79 + Math.cos(a) * 15), Math.round(76 + Math.sin(a) * 15), on ? 3.5 : 2.5, on ? 3.5 : 2.5) }
  },
  // les ondes sonores à côté du casque
  ohren(ctx, box, t) {
    const n = Math.floor(t / 10) % 4
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) box('#f59e0b', 80 + s * (40 + i * 5) - 1, 42 - i * 3, 2, 8 + i * 6)
  },
  cyber(ctx, box, t) { box(Math.floor(t / 30) % 2 ? '#e6fff0' : '#2f7a55', 125, 8, 2.4, 2.4) },
}

function drawSign(ctx, name, left, top) {
  const [text, sx, sy] = SIGNS[name]
  const half = Math.ceil(textWidth(text) / 2) + 6
  const x = left + sx - half, y = top + sy - 8
  const box = (c, bx, by, bw, bh) => { ctx.fillStyle = c; ctx.fillRect(bx, by, bw, bh) }
  box('rgba(20,10,20,.3)', x + 1, y + 2, half * 2 + 1, 15)
  box(OUT, x - 1, y - 0.5, half * 2 + 2, 15)
  box('#8a564a', x, y + 0.5, half * 2, 13)
  box('#fdf1e4', x + 1.5, y + 2, half * 2 - 3, 10)
  box('#fffaf2', x + 1.5, y + 2, half * 2 - 3, 1)
  for (const dx of [2.5, half * 2 - 3.5]) box('#c9a15a', x + dx, y + 6.5, 1, 1)
  drawText(ctx, text, left + sx, y + 3.5, OUT)
}

// x = centre, ground = niveau du sol
const painter = (ctx, left, top) => (c, bx, by, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + bx, top + by, w, h) }

export function drawScene(ctx, name, x, ground, tick, lit) {
  if (name === 'start') {
    const img = sprite('start', 60, 120, (r) => { r('#e8d5d0', 14, 14, 4, 106); r('#e8c372', 12, 8, 8, 7); r('#9a8a84', 8, 114, 16, 6) })
    ctx.drawImage(img, Math.round(x) - 16, ground - 120)
    for (let i = 0; i < 34; i += 2) { ctx.fillStyle = i < 17 ? '#d4a5a5' : '#c58f92'; ctx.fillRect(Math.round(x) + 2 + i, ground - 104 + Math.round(Math.sin((tick + i * 4) / 12) * 2), 2, 22) }
    return
  }
  const left = Math.round(x) - 76, top = ground - 180
  const { day, night } = building(name)
  ctx.fillStyle = 'rgba(20,10,20,.22)'
  ctx.beginPath(); ctx.ellipse(left + 82, ground, 76, 3.4, 0, 0, Math.PI * 2); ctx.fill()
  ctx.drawImage(rim(day), left, top, 164, 180)
  if (lit) { ctx.globalAlpha = 0.45; ctx.drawImage(night, left, top, 164, 180); ctx.globalAlpha = 1 }
  LIVE[name]?.(ctx, painter(ctx, left, top), tick)
  drawSign(ctx, name, left, top)
}

// halos colorés des écrans et enseignes : [x, y, rayon x, rayon y, couleur]
const SHINE = {
  school: [80, 148, 70, 26, '255,200,120'], campus: [80, 146, 76, 28, '255,200,120'], office: [80, 100, 62, 80, '255,210,140'],
  townhall: [80, 110, 70, 70, '255,220,160'], board: [80, 148, 70, 32, '255,220,160'], arcade: [80, 100, 70, 80, '170,130,255'],
  servers: [80, 110, 74, 60, '110,210,210'], mail: [80, 148, 60, 28, '255,200,130'], aya: [80, 110, 62, 66, '255,180,170'],
  ohren: [80, 100, 62, 70, '255,200,120'], cyber: [80, 60, 56, 56, '110,240,180'],
}

// appelé après le voile du soir : la lumière des fenêtres, des portes et des écrans
export function lightScene(ctx, name, x, ground, night, tick) {
  if (!night || name === 'start') return
  const left = Math.round(x) - 76, top = ground - 180
  ctx.globalAlpha = night
  ctx.drawImage(building(name).night, left, top, 164, 180)
  ctx.globalAlpha = 1
  const pulse = 0.85 + 0.15 * Math.sin(tick / 17)
  const [hx, hy, rx, ry, rgb] = SHINE[name]
  glow(ctx, left + hx, top + hy, rx, ry, rgb, 0.24 * night * pulse)
  LIVE[name]?.(ctx, painter(ctx, left, top), tick)
  // l'enseigne reste éclairée
  const [, sx, sy] = SIGNS[name]
  ctx.globalAlpha = night
  drawSign(ctx, name, left, top)
  ctx.globalAlpha = 1
  glow(ctx, left + sx, top + sy, 46, 16, '255,220,170', 0.28 * night)
  glow(ctx, left + 80, ground + 2, 66, 11, '255,190,110', 0.45 * night)
}
