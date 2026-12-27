// Pixel art dessiné par le code. Chaque image est préparée une fois, contournée, puis réutilisée.
import { drawText, textWidth } from './font'
import { glow } from './light'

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
  // contour automatique d'un pixel autour de la silhouette
  const a = g.getImageData(0, 0, w, h).data
  const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!full(x, y) && (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1))) r(OUT, x, y)
  }
  cache.set(key, c)
  return c
}

// lignes horizontales : [début, fin] pour chaque ligne à partir de y
const rows = (r, color, y, list) => list.forEach(([a, b], i) => r(color, a, y + i, b - a + 1, 1))

/* ───────── Personnage (32 × 46) ───────── */
const C = {
  scarf: '#efc6c0', scarfL: '#fbe0da', scarfD: '#c9928f', scarfDD: '#a87076',
  skin: '#94603f', skinL: '#ab744f', skinD: '#76482f', lip: '#8a4448', eye: '#1d100c', white: '#fdf8f2',
  top: '#e0a6aa', topL: '#f0c2c2', topD: '#bd7f88', pants: '#453d5e', pantsD: '#332c47', shoe: '#f4ece2', sole: '#8f5656', frame: '#2b2028', lens: '#cfe9f2', gold: '#e8c372',
}

const RUN = [[[-7, 1], [7, 0]], [[-5, 4], [4, 1]], [[0, 6], [0, 0]], [[7, 0], [-7, 1]], [[4, 1], [-5, 4]], [[0, 0], [0, 6]]]

// jambes : [jambe arrière, jambe avant] = [décalage horizontal du pied, hauteur levée]
const WALK = [[[-4, 0], [4, 0]], [[-2, 2], [2, 0]], [[0, 3], [0, 0]], [[4, 0], [-4, 0]], [[2, 0], [-2, 2]], [[0, 0], [0, 3]]]

function leg(r, hip, [dx, lift], color) {
  const length = 9 - lift
  for (let i = 0; i < length; i++) r(color, hip + Math.round((dx * i) / 8), 34 + i, 4, 1)
  r(C.shoe, hip + dx, 34 + length, 5, 2)
  r(C.sole, hip + dx, 36 + length, 5, 1)
}

function paintHero(r, { legs, bob, arm, flap, blink, run, back, front, smile }) {
  leg(r, 11, legs[0], C.pantsD)
  leg(r, 16, legs[1], C.pants)
  const y = bob
  // pan du foulard qui flotte derrière
  if (run) rows(r, C.scarfD, 17 + y - flap, [[3, 10], [1, 11], [0, 11], [2, 11], [1, 8], [3, 6]]) // le foulard file au vent
  else rows(r, C.scarfD, 19 + y, [[8, 11], [8, 11], [8, 11], [8, 11], [8, 11], [7, 11], [7, 11], [7 - flap, 10], [7 - flap, 10], [7 - flap, 9 - flap], [7 - flap, 8 - flap]])
  // bras arrière
  if (back === 'up') { for (let i = 0; i < 8; i++) r(C.topD, 9 - Math.round(i * 0.8), 25 + y - i, 3, 2); r(C.skinD, 2, 15 + y, 3, 3) }
  else { r(C.topD, 9 - arm, 23 + y, 3, 8); r(C.skinD, 9 - arm, 31 + y, 3, 2) }
  // tunique
  rows(r, C.top, 22 + y, [[11, 21], [10, 22], [10, 22], [11, 21], [11, 21], [11, 21], [11, 22], [10, 22], [10, 23], [9, 23], [9, 23], [9, 23]])
  r(C.topD, 11, 25 + y, 2, 9); r(C.topL, 20, 25 + y, 1, 7); r(C.topD, 9, 33 + y, 15, 1)
  // foulard
  rows(r, C.scarf, 2 + y, [[12, 20], [10, 22], [9, 23], [8, 24], [7, 24], [7, 25], [7, 25], [7, 25], [7, 25], [7, 25], [7, 25], [7, 25], [7, 25], [7, 25], [8, 24], [8, 24], [8, 24], [9, 24], [9, 23], [10, 23], [10, 22], [12, 22], [14, 21], [16, 20]])
  r(C.scarfL, 13, 3 + y, 7, 1); r(C.scarfL, 10, 5 + y, 3, 2); r(C.scarfD, 7, 10 + y, 2, 7); r(C.scarfD, 10, 20 + y, 9, 1); r(C.scarfDD, 14, 23 + y, 6, 1)
  // visage
  rows(r, C.skin, 9 + y, [[14, 21], [13, 22], [12, 23], [12, 23], [12, 23], [12, 23], [12, 23], [13, 22], [14, 21], [15, 20]])
  r(C.skinD, 12, 11 + y, 1, 6); r(C.skinL, 17, 10 + y, 4, 1); r(C.skinL, 21, 15 + y, 2, 1)
  r(C.eye, 15, 12 + y, 3, 1); r(C.eye, 20, 12 + y, 2, 1)
  if (blink) { r(C.eye, 15, 14 + y, 2, 1); r(C.eye, 20, 14 + y, 2, 1) } else {
    r(C.white, 15, 13 + y, 2, 2); r(C.eye, 16, 13 + y, 1, 2); r(C.white, 20, 13 + y, 2, 2); r(C.eye, 21, 13 + y, 1, 2)
  }
  r(C.skinD, 19, 15 + y, 1, 2)
  if (smile) { r(C.lip, 16, 16 + y, 1, 1); r(C.lip, 21, 16 + y, 1, 1); r(C.lip, 17, 17 + y, 4, 2); r(C.white, 17, 17 + y, 4, 1) } else r(C.lip, 17, 17 + y, 4, 1)
  // lunettes relevées sur le foulard
  for (const x of [12, 19]) { r(C.frame, x, 4 + y, 5, 4); r(C.lens, x + 1, 5 + y, 3, 2); r(C.white, x + 1, 5 + y, 1, 1) }
  r(C.frame, 17, 5 + y, 2, 1); r(C.frame, 9, 6 + y, 3, 1)
  // collier et bras avant
  r(C.gold, 18, 27 + y, 1, 2); r(C.frame, 17, 29 + y, 3, 2)
  if (front === 'up') { for (let i = 0; i < 9; i++) r(C.topL, 21 + Math.round(i * 0.75), 26 + y - i, 3, 2); r(C.skin, 27, 14 + y, 3, 4) }
  else if (front === 'wave') { for (let i = 0; i < 6; i++) r(C.topL, 21 + i, 25 + y - Math.round(i / 3), 3, 3); r(C.topL, 26, 18 + y, 3, 6); r(C.skin, 26 + flap, 13 + y, 4, 5) }
  else { r(C.topL, 20 + arm, 24 + y, 3, 7); r(C.topD, 20 + arm, 30 + y, 3, 1); r(C.skin, 20 + arm, 31 + y, 3, 3) }
}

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
  const img = sprite(`hero-${key}`, 32, 47, (r) => paintHero(r, pose))
  ctx.fillStyle = 'rgba(20,10,20,.3)'
  ctx.fillRect(Math.round(x) - shadow, Math.round(ground) - 1, shadow * 2, 3)
  // étirement pendant l'impulsion, écrasement à l'atterrissage
  const [sx, sy] = land > 0 ? [1 + land / 40, 1 - land / 44] : air && rise ? [0.93, 1.08] : [1, 1]
  return (lift) => {
    ctx.save()
    ctx.translate(Math.round(x), Math.round(ground - lift) + 1)
    ctx.scale((facing < 0 ? -1 : 1) * sx, sy)
    ctx.drawImage(img, -16, -47)
    ctx.restore()
  }
}

/* ───────── Bâtiments ───────── */
const WIN = { day: ['#6f8fa8', '#a9c8d8'], night: ['#ffcf7a', '#fff0c4'] }

// fenêtres allumées de chaque bâtiment, pour les faire briller la nuit
const WINDOWS = {}
let collect = []

function win(r, x, y, w, h, lit) {
  if (lit) collect.push([x, y, w, h])
  const [dark, light] = WIN[lit ? 'night' : 'day']
  r('#f7ede0', x - 1, y - 1, w + 2, h + 2); r(dark, x, y, w, h)
  r(light, x + 1, y + 1, 2, h - 3); r(light, x + 3, y + 1, 1, 2)
  r('#f7ede0', x + Math.floor(w / 2), y, 1, h); r('#7a5a50', x - 2, y + h + 1, w + 4, 2)
}
// façade avec face latérale pour le volume
function block(r, x, y, w, h, [face, shade, light]) {
  r(face, x, y, w, h); r(shade, x + w, y + 4, 8, h - 4)
  for (let i = 0; i < 4; i++) r(shade, x + w + i * 2, y + i, 2, 4 - i)
  r(light, x, y, w, 2); r(light, x, y, 2, h); r(shade, x, y + h - 6, w, 6)
}
function roof(r, x, y, w, levels, [face, shade, light]) {
  for (let k = 0; k < levels; k++) {
    const yy = y - (k + 1) * 4, xx = x + k * 5, ww = w - k * 10
    r(face, xx, yy, ww, 4); r(shade, xx, yy + 3, ww, 1); r(light, xx + 1, yy, ww - 2, 1)
    for (let i = (k % 2) * 4; i < ww - 2; i += 8) r(shade, xx + i, yy + 1, 1, 2)
  }
}
function door(r, x, y, w, h) {
  r('#f7ede0', x - 2, y - 2, w + 4, h + 2); r('#6b3f38', x, y, w, h); r('#8a564a', x + 2, y + 2, w / 2 - 3, h - 2); r('#8a564a', x + w / 2 + 1, y + 2, w / 2 - 3, h - 2)
  r('#e8c372', x + w / 2 - 2, y + h / 2, 1, 2); r('#e8c372', x + w / 2 + 1, y + h / 2, 1, 2); r('#9a8a84', x - 4, y + h - 2, w + 8, 2)
}

// Toiles de 160 × 180, le sol est à y = 180.
const BUILD = {
  school(r, lit) {
    block(r, 24, 108, 106, 72, ['#f0d5bd', '#c9a48f', '#fae8d6']); roof(r, 18, 108, 122, 8, ['#a85f5c', '#7e4245', '#c98079'])
    for (const x of [34, 58, 92, 114]) win(r, x, 122, 10, 16, lit)
    for (const x of [34, 58, 92, 114]) win(r, x, 152, 10, 14, lit)
    door(r, 70, 150, 16, 30)
  },
  campus(r, lit) {
    block(r, 12, 86, 128, 94, ['#e6d3bd', '#bfa590', '#f6e8d6']); r('#55693f', 8, 78, 140, 10); r('#7d9460', 8, 78, 140, 3)
    for (let i = 0; i < 6; i++) { win(r, 20 + i * 20, 94, 11, 16, lit); win(r, 20 + i * 20, 120, 11, 16, lit) }
    for (const x of [20, 40, 100, 120]) win(r, x, 148, 11, 18, lit)
    r('#55693f', 58, 144, 38, 6); door(r, 66, 152, 22, 28)
  },
  office(r, lit) {
    block(r, 40, 34, 72, 146, ['#5d6b8a', '#424d69', '#7f8eae']); r('#d4a5a5', 36, 28, 84, 8); r('#f0c2c2', 36, 28, 84, 2)
    r('#424d69', 74, 14, 3, 14); r('#e8c372', 73, 10, 5, 5)
    for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) win(r, 48 + i * 22, 44 + j * 19, 13, 11, lit && (i + j) % 3 !== 0)
    door(r, 64, 160, 24, 20)
  },
  townhall(r, lit) {
    block(r, 16, 108, 118, 72, ['#f3e7d8', '#cbb49f', '#fffaf2']); roof(r, 10, 108, 134, 6, ['#b76f70', '#8b4b52', '#d99091'])
    r('#f3e7d8', 58, 56, 34, 30); roof(r, 54, 58, 42, 4, ['#b76f70', '#8b4b52', '#d99091']); r('#fdf8f2', 68, 62, 14, 14); r('#24151c', 74, 63, 2, 7); r('#24151c', 72, 67, 2, 2); r('#24151c', 70, 65, 2, 2); r('#b76f70', 74, 62, 2, 1); r('#b76f70', 74, 75, 2, 1); r('#b76f70', 68, 68, 1, 2); r('#b76f70', 81, 68, 1, 2)
    for (const x of [28, 48, 96, 116]) win(r, x, 130, 9, 26, lit)
    for (let i = 0; i < 6; i++) { const x = 20 + i * 21; r('#fffaf2', x, 118, 6, 58); r('#cbb49f', x + 4, 118, 2, 58); r('#cbb49f', x - 1, 116, 8, 3) }
    door(r, 66, 148, 18, 30); r('#cbb49f', 10, 176, 132, 4)
  },
  board(r) {
    r('#6b4a40', 34, 130, 6, 50); r('#6b4a40', 114, 130, 6, 50); r('#8a564a', 20, 50, 116, 86); r('#fdf8f2', 25, 55, 106, 76)
    for (let i = 0; i < 3; i++) { r(['#d4a5a5', '#e8c372', '#9caf88'][i], 30 + i * 34, 66, 30, 4); r('#e8ddd2', 61 + i * 34, 62, 1, 66) }
  },
  arcade(r) {
    block(r, 48, 66, 56, 114, ['#4d3a70', '#35274f', '#6a5494']); r('#d4a5a5', 44, 50, 68, 18); r('#f0c2c2', 44, 50, 68, 3)
    r('#141228', 54, 78, 44, 40); r('#24151c', 52, 124, 50, 14); r('#e8c372', 60, 126, 3, 6); r('#d4a5a5', 58, 124, 7, 4)
    r('#d4a5a5', 80, 128, 6, 4); r('#9caf88', 90, 128, 6, 4); r('#35274f', 66, 148, 20, 24); r('#e8c372', 70, 154, 4, 2); r('#e8c372', 78, 154, 4, 2)
  },
  servers(r) {
    for (let k = 0; k < 3; k++) {
      const x = 18 + k * 44
      block(r, x, 66 + (k === 1 ? -16 : 0), 30, 114 + (k === 1 ? 16 : 0), ['#3a4054', '#262a39', '#5b637d'])
      for (let j = 0; j < 8; j++) { r('#1c1f2c', x + 4, 76 + j * 12, 22, 8); r('#545c74', x + 6, 79 + j * 12, 10, 2) }
    }
  },
  mail(r) {
    r('#6b4a40', 72, 132, 8, 48); r('#8a564a', 72, 132, 3, 48)
    rows(r, '#d4a5a5', 92, [[64, 88], [60, 92], [58, 94], [56, 96], [55, 97], [54, 98]]); r('#d4a5a5', 54, 98, 45, 34)
    r('#f0c2c2', 62, 94, 26, 2); r('#b76f70', 54, 126, 45, 6); r('#8b4b52', 62, 106, 28, 4); r('#fdf8f2', 66, 116, 20, 8); r('#e8c372', 99, 82, 4, 34); r('#e8c372', 103, 82, 16, 11)
  },
}
const SIGNS = {
  school: ['LYCÉE', 75, 144], campus: ['IUT DOUALA', 76, 83], office: ['DIGIPLUS', 76, 149], townhall: ['e-MAIRIE', 75, 96],
  board: ['TASKFLOW', 78, 46], arcade: ['OBSIDIAN', 78, 60], servers: ['LOCAL AI', 77, 40], mail: ['CONTACT', 76, 76],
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
  mail(ctx, box, t) { if (Math.floor(t / 30) % 2) box('#fff0c4', 119, 82, 3, 11) },
}

function drawSign(ctx, name, left, top) {
  const [text, sx, sy] = SIGNS[name]
  const half = Math.ceil(textWidth(text) / 2) + 5
  ctx.fillStyle = OUT; ctx.fillRect(left + sx - half - 1, top + sy - 9, half * 2 + 2, 16)
  ctx.fillStyle = '#fdf1e4'; ctx.fillRect(left + sx - half, top + sy - 8, half * 2, 14)
  drawText(ctx, text, left + sx, top + sy - 4, OUT)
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
  ctx.drawImage(sprite(`${name}-${lit}`, 164, 180, (r) => {
    collect = []
    BUILD[name](r, lit)
    if (lit) WINDOWS[name] = collect
  }), left, top)
  LIVE[name]?.(ctx, (c, bx, by, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + bx, top + by, w, h) }, tick)
  drawSign(ctx, name, left, top)
}

// halos colorés des écrans et enseignes : [x, y, rayon x, rayon y, couleur]
const SHINE = {
  board: [[78, 92, 80, 60, '255,236,220']], arcade: [[76, 98, 44, 40, '150,120,255'], [78, 59, 48, 20, '255,160,190']],
  servers: [[33, 120, 34, 70, '120,220,170'], [77, 112, 34, 80, '120,190,255'], [121, 120, 34, 70, '120,220,170']],
  townhall: [[75, 78, 40, 36, '255,220,160']], mail: [[76, 112, 48, 40, '255,200,170']], office: [[76, 33, 56, 16, '255,160,160']],
}

// appelé après le voile du soir : la lumière des fenêtres, des portes et des écrans
export function lightScene(ctx, name, x, ground, night, tick) {
  if (!night || name === 'start') return
  const left = Math.round(x) - 76, top = ground - 180
  for (const [wx, wy, ww, wh] of WINDOWS[name] || []) {
    ctx.globalAlpha = night
    ctx.fillStyle = '#ffcf7a'; ctx.fillRect(left + wx, top + wy, ww, wh)
    ctx.fillStyle = '#fff0c4'; ctx.fillRect(left + wx + 1, top + wy + 1, 2, wh - 3)
    ctx.fillStyle = '#a8704a'; ctx.fillRect(left + wx + Math.floor(ww / 2), top + wy, 1, wh)
    ctx.globalAlpha = 1
    glow(ctx, left + wx + ww / 2, top + wy + wh / 2, ww * 1.5, wh * 1.2, '255,190,100', 0.4 * night)
  }
  const pulse = 0.85 + 0.15 * Math.sin(tick / 17)
  for (const [sx, sy, rx, ry, rgb] of SHINE[name] || []) glow(ctx, left + sx, top + sy, rx, ry, rgb, 0.3 * night * pulse)
  if (name === 'arcade' || name === 'servers' || name === 'board') LIVE[name](ctx, (c, bx, by, w, h) => { ctx.fillStyle = c; ctx.fillRect(left + bx, top + by, w, h) }, tick)
  // l'enseigne reste éclairée
  const [, sx, sy] = SIGNS[name]
  ctx.globalAlpha = night
  drawSign(ctx, name, left, top)
  ctx.globalAlpha = 1
  glow(ctx, left + sx, top + sy, 46, 16, '255,220,170', 0.28 * night)
  glow(ctx, left + 78, ground + 2, 66, 11, '255,190,110', 0.45 * night)
}
