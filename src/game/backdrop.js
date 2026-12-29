// Le paysage lointain, peint deux fois plus finement. Chaque bande est préparée une fois par moment de la journée.
import { tools } from './paint'
import { at } from './light'

const cache = new Map()
const rnd = (i, n) => { const v = Math.sin(i * 12.9898 + 7.3) * 43758.5453; return Math.floor((v - Math.floor(v)) * n) }
export const stepOf = (p) => Math.round(p * 24)

// toile sans contour, en pixels du jeu × 2
function layer(key, w, h, paint) {
  let c = cache.get(key)
  // les bandes les plus anciennes sont oubliées, pour ménager la mémoire des téléphones
  if (c) { cache.delete(key); cache.set(key, c); return c }
  if (cache.size >= 36) cache.delete(cache.keys().next().value)
  c = document.createElement('canvas')
  c.width = w * 2
  c.height = h * 2
  const g = c.getContext('2d')
  const r = (color, x, y, rw = 1, rh = 1) => { g.fillStyle = color; g.fillRect(x, y, rw, rh) }
  r.ctx = g
  paint(tools(r), g)
  cache.set(key, c)
  return c
}

const mix = (a, b, t) => {
  const A = a.match(/\d+/g), B = b.match(/\d+/g)
  return `rgb(${[0, 1, 2].map((k) => Math.round(+A[k] + (+B[k] - +A[k]) * t)).join(',')})`
}

/* ───────── Nuages ───────── */
const CLOUD = [[0, '#f4c3b0'], [0.2, '#fbf1ea'], [0.44, '#fbeade'], [0.6, '#ffb08a'], [0.7, '#e8697a'], [0.8, '#6a4a7a'], [1, '#34335c']]
const BELLY = [[0, '#b98598'], [0.2, '#cfd3e0'], [0.44, '#d9c5c8'], [0.6, '#b8607e'], [0.7, '#7a3a68'], [0.8, '#3c2e58'], [1, '#22234a']]

export const cloud = (shape, p) => layer(`cloud${shape}-${stepOf(p)}`, 92, 36, (_, g) => {
  const q = stepOf(p) / 24
  const body = at(CLOUD, q), belly = at(BELLY, q), rim = mix(body, 'rgb(255,255,255)', 0.5)
  const puff = (color, x, y, s, a) => {
    const f = g.createRadialGradient(x, y, s * 0.25, x, y, s)
    f.addColorStop(0, color.replace('rgb', 'rgba').replace(')', `,${a})`)); f.addColorStop(0.72, color.replace('rgb', 'rgba').replace(')', `,${a * 0.75})`)); f.addColorStop(1, color.replace('rgb', 'rgba').replace(')', ',0)'))
    g.fillStyle = f; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill()
  }
  const puffs = []
  for (let i = 0; i < 12; i++) {
    const t = i / 11, hump = Math.sin(t * Math.PI)
    puffs.push([30 + t * 124 + rnd(shape * 31 + i, 12) - 6, 48 - hump * (8 + rnd(shape * 17 + i, 16)), 12 + hump * 13 + rnd(shape * 7 + i, 8)])
  }
  for (const [x, y, s] of puffs) puff(belly, x + 2, y + 5, s, 0.85)
  for (const [x, y, s] of puffs) puff(body, x, y, s * 0.94, 0.95)
  for (const [x, y, s] of puffs) puff(rim, x - s * 0.22, y - s * 0.3, s * 0.6, 0.85)
})

/* ───────── Le mont Cameroun et les collines ───────── */
const HILL = [[0, '#7d5a80'], [0.2, '#86a3b8'], [0.44, '#8a9fb2'], [0.6, '#a5607c'], [0.7, '#6d3a68'], [0.8, '#33274e'], [0.9, '#17173a'], [1, '#17173a']]
const HAZE = [[0, '#c78d8e'], [0.2, '#c4dbdc'], [0.44, '#cfd3cc'], [0.6, '#f09a6c'], [0.7, '#c4607a'], [0.8, '#4c3560'], [0.9, '#20214a'], [1, '#20214a']]

export const MOUNT_W = 760
export const mountain = (p) => layer(`mount-${stepOf(p)}`, MOUNT_W, 120, ({ poly, limb }, g) => {
  const q = stepOf(p) / 24
  const base = at(HILL, q), haze = at(HAZE, q)
  const far = mix(base, haze, 0.35), dark = mix(base, 'rgb(20,14,40)', 0.16), light = mix(base, haze, 0.22)
  const ridge = (x) => {
    const d = x - 380
    const main = 98 * Math.exp(-((d / 150) ** 2)) + 18 * Math.exp(-((d / 34) ** 2))
    const side = 52 * Math.exp(-(((d + 215) / 88) ** 2)) + 30 * Math.exp(-(((d - 205) / 70) ** 2))
    return 120 - 10 - Math.max(main, side) - Math.sin(x / 13) * 1.6 - Math.sin(x / 5.3) * 0.8
  }
  const outline = []
  for (let x = 0; x <= MOUNT_W; x += 2) outline.push([x * 2, ridge(x) * 2])
  poly(far, [[0, 240], ...outline, [MOUNT_W * 2, 240]])
  // versants à l'ombre et arêtes éclairées
  for (const [sx, spread, deep] of [[382, 70, 92], [164, 44, 40], [586, 34, 24]]) {
    const top = ridge(sx) * 2
    poly(base, [[sx * 2, top + 2], [(sx + spread * 0.45) * 2, top + deep * 0.75], [(sx + spread * 1.5) * 2, 240], [(sx + spread * 0.1) * 2, 240], [(sx + 6) * 2, top + deep]])
    for (let i = 0; i < 7; i++) {
      const dx = (rnd(sx + i, spread * 2) - spread) * 1.4, y = top + 26 + rnd(sx * 3 + i, deep)
      const x0 = sx * 2 + dx * 0.6, y0 = Math.max(y, ridge(sx + dx * 0.3) * 2 + 6)
      limb(dx > 0 ? dark : light, [[x0, y0], [x0 + dx * 0.35, y0 + 24], [x0 + dx * 0.8, y0 + 52]], 1.1)
    }
  }
  for (let x = 2; x < MOUNT_W; x += 2) { g.fillStyle = light; g.fillRect(x * 2, ridge(x) * 2, 4, 2) }
  // brume au pied
  const mist = g.createLinearGradient(0, 130, 0, 240)
  mist.addColorStop(0, 'rgba(0,0,0,0)'); mist.addColorStop(1, haze.replace('rgb', 'rgba').replace(')', ',.85)'))
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = mist; g.fillRect(0, 130, MOUNT_W * 2, 110)
})

export const HILLS_W = 480
export const hills = (p) => layer(`hills-${stepOf(p)}`, HILLS_W, 40, ({ poly, ell }) => {
  const q = stepOf(p) / 24
  const color = mix(at(HILL, q), at(HAZE, q), 0.12), top = mix(color, at(HAZE, q), 0.3)
  const ridge = (x) => 46 - Math.sin((x / HILLS_W) * Math.PI * 4) * 16 - Math.sin((x / HILLS_W) * Math.PI * 10 + 2) * 7
  const pts = []
  for (let x = 0; x <= HILLS_W; x += 4) pts.push([x * 2, ridge(x)])
  poly(color, [[0, 80], ...pts, [HILLS_W * 2, 80]])
  // la forêt : une frange de cimes
  for (let x = 4; x < HILLS_W * 2 - 8; x += 7) { const y = ridge(x / 2) + 1; const s = 4 + rnd(x, 4); ell(top, x, y - 1, s, s * 0.8); ell(color, x + 1, y + 1, s, s * 0.8) }
})

/* ───────── La ville de l'autre côté du Wouri ───────── */
const CITY = [[0, '#6a4a70'], [0.2, '#77859f'], [0.44, '#7d829a'], [0.6, '#76426a'], [0.7, '#4c2a57'], [0.8, '#2a2246'], [1, '#1a1a38']]

export const CITY_W = 624
export const CITY_H = 80
export const city = (p, night) => layer(`city-${stepOf(p)}`, CITY_W, CITY_H, ({ r, ell, poly, limb }) => {
  const q = stepOf(p) / 24
  const base = at(CITY, q), haze = at(HAZE, q)
  const back = mix(base, haze, 0.3), edge = mix(base, haze, 0.18), shade = mix(base, 'rgb(20,14,40)', 0.2)
  const green = mix(base, 'rgb(48,86,60)', 0.45), leaf = mix(green, haze, 0.18)
  const H = CITY_H * 2, W = CITY_W * 2
  const lamp = (x, y, k) => r(night > rnd(k, 100) / 100 ? '#ffd27a' : 'rgba(255,255,255,.22)', x, y, 3, 4)
  // second plan, plus pâle
  for (let x = 6, i = 0; x < W - 40; x += 34 + rnd(i + 90, 26), i++) { const h = 30 + rnd(i + 40, 56); r(back, x, H - h, 24 + rnd(i, 18), h) }
  // premier plan : tours, immeubles et maisons
  for (let x = 4, i = 0; x < W - 60; i++) {
    const kind = rnd(i + 3, 5), wide = 30 + rnd(i + 11, 26), tall = 34 + rnd(i + 21, 66)
    if (kind === 3) { // maison à toit pentu
      const h = 24 + rnd(i, 14)
      r(base, x, H - h, wide, h); poly(shade, [[x - 4, H - h], [x + wide + 4, H - h], [x + wide / 2, H - h - 16]])
      for (let k = 0; k < 3; k++) lamp(x + 6 + k * 11, H - h + 8, i * 7 + k)
    } else {
      r(base, x, H - tall, wide, tall); r(edge, x, H - tall, 3, tall); r(shade, x + wide - 7, H - tall, 7, tall)
      if (kind === 0) { r(base, x + 6, H - tall - 10, wide - 16, 10); r(shade, x + wide / 2 - 1, H - tall - 24, 2, 14) }
      else if (kind === 1) { r(edge, x - 2, H - tall - 4, wide + 4, 4) }
      else if (kind === 2) { r(shade, x + 8, H - tall - 10, 16, 10); ell(edge, x + 16, H - tall - 10, 8, 4) }
      else { r(edge, x + 4, H - tall - 5, wide - 12, 5); r(shade, x + 10, H - tall - 11, 8, 6) }
      for (let y = H - tall + 8, row = 0; y < H - 14; y += 10, row++) {
        if (kind === 1) { r('rgba(255,255,255,.14)', x + 4, y, wide - 12, 4); if (rnd(i * 50 + row, 3) === 0) lamp(x + 6 + rnd(row + i, wide - 16), y, i * 40 + row) }
        else for (let wx = x + 6, k = 0; wx < x + wide - 10; wx += 9, k++) if (rnd(i * 100 + row * 9 + k, 3)) lamp(wx, y, i * 100 + row * 9 + k)
      }
    }
    x += wide + 4 + rnd(i + 31, 12)
  }
  // la cathédrale et les grues du port
  const cx = 420
  r(edge, cx, H - 62, 56, 62); poly(edge, [[cx - 4, H - 62], [cx + 60, H - 62], [cx + 28, H - 86]])
  for (const tx of [cx - 14, cx + 56]) { r(base, tx, H - 90, 14, 90); poly(shade, [[tx - 2, H - 90], [tx + 16, H - 90], [tx + 7, H - 122]]); r(shade, tx + 6, H - 130, 2, 10); r(shade, tx + 4, H - 127, 6, 2); r('rgba(255,255,255,.3)', tx + 5, H - 78, 4, 9) }
  ell(night > 0.4 ? '#ffd27a' : 'rgba(255,255,255,.35)', cx + 28, H - 52, 8, 8); r(shade, cx + 20, H - 22, 16, 22)
  for (const gx of [930, 1010]) {
    limb(shade, [[gx, H], [gx, H - 112]], 2); limb(shade, [[gx - 20, H - 108], [gx + 60, H - 108]], 1.4); limb(shade, [[gx, H - 126], [gx + 56, H - 108]], 0.6); limb(shade, [[gx, H - 126], [gx - 20, H - 108]], 0.6); limb(shade, [[gx, H - 126], [gx, H - 110]], 1.4)
    r(shade, gx + 44, H - 108, 1, 30); r(edge, gx + 39, H - 80, 11, 8); r(shade, gx - 24, H - 110, 10, 9)
  }
  // la berge d'en face : palmiers et feuillages
  for (let x = 8, i = 0; x < W - 8; x += 11 + rnd(i + 70, 9), i++) {
    if (i % 11 === 5) { limb(green, [[x, H], [x + 3, H - 30]], 1.4); for (const [dx, dy] of [[-13, -2], [13, -3], [-9, -10], [10, -10], [0, -12]]) limb(green, [[x + 3, H - 30], [x + 3 + dx * 0.6, H - 33 + dy * 0.5], [x + 3 + dx, H - 28 + dy * 0.4]], 1.6); continue }
    const s = 6 + rnd(i + 8, 6)
    ell(leaf, x - 1, H - s * 0.7, s, s * 0.8); ell(green, x + 1, H - s * 0.5, s, s * 0.8)
  }
})

/* ───────── Les sols, une dalle par monde ───────── */
export const floorTile = (i, width, [edge, shine, soil, detail, kind]) => layer(`floor${i}`, width, 56, ({ r, ell }) => {
  const W = width * 2
  r(soil, 0, 0, W, 112)
  for (let k = 0; k < 500; k++) r(k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)', rnd(k + i * 7, W - 3), 14 + rnd(k * 3 + i, 98), 2 + (k % 3), 2)
  for (let y = 16, row = 0; y < 112; y += 18, row++) {
    if (kind === 'planks') {
      for (let x = -((row % 2) * 34); x < W; x += 68) {
        r(detail, x, y, 2, 16); r('rgba(255,255,255,.14)', x + 3, y + 1, 62, 2); r('rgba(0,0,0,.18)', x + 2, y + 9 + rnd(row + x, 4), 20 + rnd(x + 5, 34), 1)
        r(detail, x + 7, y + 4, 2, 2); r(detail, x + 60, y + 4, 2, 2)
      }
      r(detail, 0, y + 16, W, 2)
    } else if (kind === 'tiles') {
      for (let x = -((row % 2) * 20); x < W; x += 40) {
        r(detail, x, y, 2, 16); r('rgba(255,255,255,.16)', x + 3, y + 1, 35, 2); r('rgba(0,0,0,.14)', x + 3, y + 13, 36, 3)
        if (rnd(row * 61 + x, 6) === 0) { r(detail, x + 10, y + 6, 12, 1); r(detail, x + 20, y + 7, 6, 1) }
      }
      r(detail, 0, y + 16, W, 2)
    } else if (kind === 'grid') {
      for (let x = 2; x < W; x += 12) { r(detail, x, y, 7, 14); r('rgba(255,255,255,.18)', x, y + 14, 7, 2) }
    } else {
      for (let x = rnd(row + i, 20), k = 0; x < W - 18; x += 30 + rnd(row * 13 + k, 18), k++) {
        const rx = 6 + rnd(k + row * 5, 6), ry = 3 + rnd(k * 2 + row, 3), cy = y + 6 + rnd(k + row, 8)
        ell('rgba(0,0,0,.25)', x + rx + 1, cy + 2, rx, ry); ell(detail, x + rx, cy, rx, ry); ell('rgba(255,255,255,.18)', x + rx - 1, cy - 1, rx * 0.6, ry * 0.45)
      }
    }
  }
  // bordure : herbe, dalle ou liseré
  r(edge, 0, 0, W, 10); r(shine, 0, 0, W, 2); r('rgba(0,0,0,.32)', 0, 10, W, 4); r('rgba(0,0,0,.18)', 0, 14, W, 2)
  if (kind === 'stones') for (let x = 3; x < W; x += 7) ell(edge, x, 10, 4.5, 2 + rnd(x + i, 4))
  if (kind === 'stones' && i !== 1 && i !== 4) for (let x = 2; x < W; x += 9) ell(shine, x, 4 + rnd(x, 3), 1, 3)
  if (kind === 'tiles') for (let x = 0; x < W; x += 40) r('rgba(0,0,0,.25)', x, 2, 2, 8)
})

/* ───────── La berge végétale du premier plan ───────── */
export const BANK_W = 240
export const bank = () => layer('bank', BANK_W, 30, ({ r, ell }) => {
  const W = BANK_W * 2
  for (const [color, lift, step, size] of [['#3f5340', 16, 17, 13], ['#4f6248', 8, 13, 11], ['#66805a', 0, 19, 8]]) {
    for (let x = 0, i = 0; x < W; x += step, i++) {
      const s = size + rnd(i + step, 6), y = 60 - lift - 8 - rnd(i * 3 + step, 10)
      for (const dx of [0, W, -W]) { ell(color, x + dx, y, s, s * 0.75); r(color, x + dx - s, y, s * 2, 60 - y) }
    }
  }
  for (let i = 0; i < 260; i++) { const x = rnd(i, W - 4), y = 24 + rnd(i + 500, 34); r(i % 3 ? '#8aa574' : '#2f4034', x, y, 3, 1); r(i % 3 ? '#8aa574' : '#2f4034', x + 1, y - 1, 1, 3) }
  for (let i = 0; i < 26; i++) { const x = rnd(i + 900, W - 6), y = 34 + rnd(i + 30, 20); r(['#f0c2c2', '#f5dfa6', '#fdf1e4'][i % 3], x, y, 3, 3) }
})
