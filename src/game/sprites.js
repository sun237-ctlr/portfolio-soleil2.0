// Pixel art dessiné par le code. Chaque image est préparée une fois, contournée, puis réutilisée.
import { drawText, textWidth } from './font'
import { paintHero } from './hero'
import { WINDOWS, paintBuilding } from './buildings'
import { glow } from './light'
import { relief } from './relief'
import { rim } from './tint'

const OUT = '#24151c'
const cache = new Map()

export function sprite(key, w, h, paint) {
  let c = cache.get(key)
  if (c) return c
  c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  const r = (color, x, y, rw = 1, rh = 1) => { g.fillStyle = color; g.fillRect(x, y, rw, rh) }
  paint(r)
  // silhouette gardée de côté (pour le liseré de lumière), puis volume et contour
  c.core = document.createElement('canvas')
  c.core.width = w
  c.core.height = h
  c.core.getContext('2d').drawImage(c, 0, 0)
  relief(g, w, h, /^(hero|npc|walker)/.test(key))
  // les grands bâtiments : plus clairs en haut à gauche, plus sombres en bas à droite
  if (w >= 300) {
    const sweep = g.createLinearGradient(0, 0, w, h)
    sweep.addColorStop(0, 'rgba(255,228,190,.16)'); sweep.addColorStop(0.5, 'rgba(255,228,190,0)'); sweep.addColorStop(1, 'rgba(46,24,78,.24)')
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = sweep
    g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = 'source-over'
  }
  cache.set(key, c)
  return c
}


/* ───────── Personnage (voir hero.js) ───────── */
// jambes : [jambe arrière, jambe avant] = [décalage horizontal du pied, hauteur levée]
const WALK = [[[-4, 0], [4, 0]], [[-2, 2], [2, 0]], [[0, 3], [0, 0]], [[4, 0], [-4, 0]], [[2, 0], [-2, 2]], [[0, 0], [0, 3]]]
const RUN = [[[-7, 1], [7, 0]], [[-5, 4], [4, 1]], [[0, 6], [0, 0]], [[7, 0], [-7, 1]], [[4, 1], [-5, 4]], [[0, 0], [0, 6]]]

export function drawHero(ctx, x, ground, { walking, running, pos, air, rise, land, greet, cheer, tick, facing, shadow }) {
  let key, pose
  if (air) {
    key = rise ? 'jump' : 'fall'
    pose = rise ? { legs: [[-3, 5], [4, 3]], bob: 0, arm: 3, flap: 1, front: 'up' } : { legs: [[-4, 1], [4, 2]], bob: 0, arm: 3, flap: 3, front: 'up', back: 'up' }
  } else if (walking && running) {
    const i = ((Math.floor(pos / 11) % 6) + 6) % 6
    key = `run${i}`; pose = { legs: RUN[i], bob: i % 3 === 1 ? -2 : 0, arm: [5, 3, 0, -5, -3, 0][i], flap: i % 2, run: true }
  } else if (walking) {
    const i = ((Math.floor(pos / 7) % 6) + 6) % 6
    key = `walk${i}`; pose = { legs: WALK[i], bob: i % 3 === 1 ? -1 : 0, arm: [2, 1, 0, -2, -1, 0][i], flap: i % 2 }
  } else if (cheer) {
    const i = Math.floor(tick / 14) % 2
    key = `cheer${i}`; pose = { legs: [[-3, 0], [3, 0]], bob: i, arm: 0, flap: i, front: 'up', back: 'up', smile: true }
  } else if (greet) {
    const i = Math.floor(tick / 10) % 2
    key = `wave${i}`; pose = { legs: [[-1, 0], [1, 0]], bob: 0, arm: 0, flap: i, front: 'wave', smile: true }
  } else {
    const breath = Math.floor(tick / 36) % 2
    const blink = tick % 190 > 182
    key = `idle${breath}${blink}`; pose = { legs: [[-1, 0], [1, 0]], bob: breath, arm: 0, flap: 0, blink }
  }
  const img = sprite(`hero-${key}`, 64, 96, (r) => paintHero(r, pose))
  ctx.fillStyle = 'rgba(20,10,20,.3)'
  ctx.fillRect(Math.round(x) - shadow, Math.round(ground) - 1, shadow * 2, 3)
  // étirement pendant l'impulsion, écrasement à l'atterrissage
  const [sx, sy] = land > 0 ? [1 + land / 40, 1 - land / 44] : air && rise ? [0.93, 1.08] : [1, 1]
  return (lift) => {
    ctx.save()
    ctx.translate(Math.round(x), Math.round(ground - lift) + 1)
    ctx.scale((facing < 0 ? -1 : 1) * sx, sy)
    ctx.drawImage(rim(img, facing < 0), -16, -47, 32, 48)
    ctx.restore()
  }
}

/* ───────── Bâtiments (voir buildings.js) ───────── */
const SIGNS = {
  school: ['LYCÉE', 75, 144], campus: ['IUT DOUALA', 76, 83], office: ['DIGIPLUS', 76, 149], townhall: ['e-MAIRIE', 75, 96],
  board: ['TASKFLOW', 78, 46], arcade: ['OBSIDIAN', 78, 60], servers: ['LOCAL AI', 77, 40], mail: ['CONTACT', 76, 76],
  aya: ['AYA', 80, 132], ohren: ['OHREN', 80, 135], cyber: ['CYBERSÉCURITÉ', 80, 110],
}

// Parties animées, dessinées par-dessus l'image préparée. (l, t) = coin haut gauche.
const LIVE = {
  school(ctx, box, t) { box('#e8d5d0', 140, 90, 2, 90); box('#9caf88', 142, 90 + (Math.floor(t / 20) % 2), 14, 9) },
  townhall(ctx, box, t) { box('#e8d5d0', 148, 84, 2, 96); box('#9caf88', 150, 84 + (Math.floor(t / 20) % 2), 9, 12) },
  board(ctx, box, t) {
    const col = ['#f0c2c2', '#f5dfa6', '#c4d5b2']
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - ((i + Math.floor(t / 45)) % 3); j++) { box(col[i], 30 + i * 34, 74 + j * 17, 28, 13); box('#8a7a74', 33 + i * 34, 78 + j * 17, 18, 1); box('#8a7a74', 33 + i * 34, 82 + j * 17, 12, 1) }
  },
  arcade(ctx, box, t) {
    const x = 56 + (Math.floor(t / 2) % 38), y = 82 + Math.abs((Math.floor(t / 3) % 56) - 28)
    box('#fdf8f2', x, y, 3, 3); box('#d4a5a5', 57, 100 + Math.floor(Math.sin(t / 20) * 8), 3, 12); box('#9caf88', 92, 96 - Math.floor(Math.sin(t / 20) * 8), 3, 12)
    for (let i = 0; i < 8; i++) box((i + Math.floor(t / 12)) % 2 ? '#e8c372' : '#8b4b52', 48 + i * 8, 63, 3, 3)
  },
  servers(ctx, box, t) {
    for (let k = 0; k < 3; k++) for (let j = 0; j < 8; j++) box((j * 3 + k + Math.floor(t / 12)) % 4 ? '#9caf88' : '#ffcf7a', 38 + k * 44, 79 + j * 12, 3, 2)
  },
  // le croissant des phases tourne autour du cycle
  aya(ctx, box, t) {
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, on = i === Math.floor(t / 18) % 12; box(on ? '#fdf8f2' : ['#c4546e', '#f59e0b', '#22c55e'][Math.floor(i / 4)], Math.round(79 + Math.cos(a) * 17), Math.round(82 + Math.sin(a) * 17), on ? 5 : 3, on ? 5 : 3) }
  },
  // les ondes sonores à côté du casque
  ohren(ctx, box, t) {
    const n = Math.floor(t / 10) % 4
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) box('#f59e0b', 80 + s * (37 + i * 5), 62 - i * 3, 2, 8 + i * 6)
  },
  cyber(ctx, box, t) {
    box(Math.floor(t / 30) % 2 ? '#9cf0b8' : '#2f4a55', 79, 18, 4, 4)
    for (let i = 0; i < 6; i++) box((i + Math.floor(t / 14)) % 3 ? '#9cf0b8' : '#ffcf7a', 62 + i * 7, 113, 3, 2)
  },
  mail(ctx, box, t) { if (Math.floor(t / 30) % 2) box('#fff0c4', 119, 82, 3, 11) },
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
export function drawScene(ctx, name, x, ground, tick, lit) {
  if (name === 'start') {
    const img = sprite('start', 60, 120, (r) => { r('#e8d5d0', 14, 14, 4, 106); r('#e8c372', 12, 8, 8, 7); r('#9a8a84', 8, 114, 16, 6) })
    ctx.drawImage(img, Math.round(x) - 16, ground - 120)
    for (let i = 0; i < 34; i += 2) { ctx.fillStyle = i < 17 ? '#d4a5a5' : '#c58f92'; ctx.fillRect(Math.round(x) + 2 + i, ground - 104 + Math.round(Math.sin((tick + i * 4) / 12) * 2), 2, 22) }
    return
  }
  const left = Math.round(x) - 76, top = ground - 180
  ctx.fillStyle = 'rgba(20,10,20,.28)'
  ctx.fillRect(left + 18, ground - 2, 128, 4)
  ctx.drawImage(rim(sprite(`${name}-${lit}`, 328, 360, (r) => paintBuilding(name, r, lit))), left, top, 164, 180)
  LIVE[name]?.(ctx, (c, bx, by, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + bx, top + by, w, h) }, tick)
  drawSign(ctx, name, left, top)
}

// halos colorés des écrans et enseignes : [x, y, rayon x, rayon y, couleur]
const SHINE = {
  board: [[78, 92, 80, 60, '255,236,220']], arcade: [[76, 98, 44, 40, '150,120,255'], [78, 59, 48, 20, '255,160,190']],
  servers: [[33, 120, 34, 70, '120,220,170'], [77, 112, 34, 80, '120,190,255'], [121, 120, 34, 70, '120,220,170']],
  aya: [[80, 83, 46, 40, '255,160,190']], ohren: [[80, 62, 56, 30, '255,200,110']], cyber: [[80, 70, 44, 46, '110,240,180']],
  townhall: [[75, 78, 40, 36, '255,220,160']], mail: [[76, 112, 48, 40, '255,200,170']], office: [[76, 33, 56, 16, '255,160,160']],
}

// appelé après le voile du soir : la lumière des fenêtres, des portes et des écrans
export function lightScene(ctx, name, x, ground, night, tick) {
  if (!night || name === 'start') return
  const left = Math.round(x) - 76, top = ground - 180
  for (const [wx, wy, ww, wh] of WINDOWS[name] || []) {
    const x = left + wx, y = top + wy
    ctx.globalAlpha = night
    ctx.fillStyle = '#ffd27c'; ctx.fillRect(x, y, ww, wh)
    ctx.fillStyle = '#ffe6ae'; ctx.fillRect(x, y, ww, wh * 0.45)
    ctx.fillStyle = '#d98a5a'; ctx.fillRect(x, y, ww * 0.18, wh * 0.7); ctx.fillRect(x + ww * 0.82, y, ww * 0.18, wh * 0.7)
    ctx.fillStyle = '#a8704a'; ctx.fillRect(x + ww / 2 - 0.5, y, 1, wh); ctx.fillRect(x, y + wh * 0.42, ww, 1)
    ctx.globalAlpha = 1
    glow(ctx, x + ww / 2, y + wh / 2, ww * 1.5, wh * 1.2, '255,190,100', 0.36 * night)
  }
  const pulse = 0.85 + 0.15 * Math.sin(tick / 17)
  for (const [sx, sy, rx, ry, rgb] of SHINE[name] || []) glow(ctx, left + sx, top + sy, rx, ry, rgb, 0.3 * night * pulse)
  if (['arcade', 'servers', 'board', 'aya', 'cyber'].includes(name)) LIVE[name](ctx, (c, bx, by, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + bx, top + by, w, h) }, tick)
  // l'enseigne reste éclairée
  const [, sx, sy] = SIGNS[name]
  ctx.globalAlpha = night
  drawSign(ctx, name, left, top)
  ctx.globalAlpha = 1
  glow(ctx, left + sx, top + sy, 46, 16, '255,220,170', 0.28 * night)
  glow(ctx, left + 78, ground + 2, 66, 11, '255,190,110', 0.45 * night)
}
