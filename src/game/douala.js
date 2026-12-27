// Décor de Douala : ciel chargé, ville au loin, pont sur le Wouri, palmiers, étals, motos et taxis jaunes.
import { STEP } from './draw'
import { at, glow, nightAt, sunPlace } from './light'
import { sprite } from './sprites'

const wrap = (v, size) => ((v % size) + size) % size
const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }

const CLOUD = [[0, '#f4c3b0'], [0.2, '#fbf1ea'], [0.44, '#fbeade'], [0.6, '#ffb08a'], [0.7, '#e8697a'], [0.8, '#6a4a7a'], [1, '#34335c']]
const BELLY = [[0, '#b98598'], [0.2, '#cfd3e0'], [0.44, '#d9c5c8'], [0.6, '#b8607e'], [0.7, '#7a3a68'], [0.8, '#3c2e58'], [1, '#22234a']]

export function drawClouds(ctx, w, h, cam, tick, p) {
  const top = at(CLOUD, p), belly = at(BELLY, p)
  ctx.globalAlpha = 0.85 - nightAt(p) * 0.45
  for (let i = 0; i < 7; i++) {
    const x = wrap(i * 173 - cam * 0.05 - tick * (0.05 + (i % 3) * 0.02), w + 130) - 65
    const y = 26 + ((i * 47) % Math.max(40, Math.round(h * 0.3)))
    box(ctx, top, x, y, 46, 8); box(ctx, top, x + 8, y - 5, 24, 5); box(ctx, top, x + 15, y - 9, 12, 4); box(ctx, top, x + 30, y - 3, 12, 3)
    box(ctx, belly, x + 3, y + 8, 40, 2); box(ctx, belly, x + 9, y + 10, 24, 1)
  }
  ctx.globalAlpha = 1
}

const CITY = [[0, '#6a4a70'], [0.2, '#77859f'], [0.44, '#7d829a'], [0.6, '#76426a'], [0.7, '#4c2a57'], [0.8, '#2a2246'], [1, '#1a1a38']]
const WATER = [[0, '#8a6a8c'], [0.2, '#5f8fa8'], [0.44, '#6590a4'], [0.6, '#a85f78'], [0.7, '#7a3d6a'], [0.8, '#2c2a55'], [1, '#141a3a']]
const SHINE = [[0, '#f6c4a8'], [0.2, '#c6e0e6'], [0.44, '#e8e0d0'], [0.6, '#ffc078'], [0.7, '#ff8a62'], [0.8, '#8a6a9a'], [1, '#5a6298']]

// ville, fleuve et pont : trois plans qui défilent à des vitesses différentes, avec leurs reflets
export function drawWouri(ctx, w, h, ground, cam, tick, p) {
  const water = ground - 50
  const night = nightAt(p)
  const city = at(CITY, p)
  const towers = []
  for (let i = Math.floor((cam * 0.1) / 26) - 1; i * 26 - cam * 0.1 < w + 26; i++) {
    const n = Math.abs((i * 7349) % 101)
    const x = i * 26 - cam * 0.1
    const tall = 18 + (n % 34)
    towers.push([x, tall, n])
    box(ctx, city, x, water - tall, 21, tall)
    for (let y = 5; y < tall - 4; y += 7) for (let dx = 3; dx < 18; dx += 6) {
      if ((n + y + dx) % 3) continue
      box(ctx, night > ((n + dx) % 10) / 10 ? '#ffd27a' : 'rgba(255,255,255,.18)', x + dx, water - tall + y, 2, 3)
    }
  }
  box(ctx, at(WATER, p), 0, water, w, 34)
  // reflets de la ville, qui ondulent
  ctx.globalAlpha = 0.45
  for (const [x, tall, n] of towers) for (let y = 2; y < Math.min(tall * 0.6, 32); y += 3) {
    const wave = Math.sin(tick / 14 + y * 0.9 + n) * 2
    box(ctx, city, x + wave, water + y, 21 - (y % 2) * 3, 2)
    if (night > 0.3 && (n + y) % 4 === 0) box(ctx, '#ffd27a', x + wave + 4 + (n % 11), water + y, 3, 1)
  }
  ctx.globalAlpha = 1
  // rides brillantes
  const shine = at(SHINE, p)
  for (let i = 0; i < 46; i++) {
    const x = wrap(i * 67 - cam * 0.2 + Math.sin((tick + i * 30) / 40) * 6, w + 20) - 10
    box(ctx, shine, x, water + 3 + ((i * 11) % 29), 3 + (i % 8), 1)
  }
  // traînée du soleil (ou de la lune) sur le Wouri
  const sun = sunPlace(w, h, ground, p)
  const low = p < 0.74 ? Math.max(0, 1 - sun.up) : 0
  const moon = Math.max(0, (p - 0.76) / 0.24)
  const column = (cx, color, strength) => {
    if (strength < 0.05) return
    ctx.globalAlpha = Math.min(1, strength)
    for (let y = 1; y < 33; y += 3) {
      const wide = 8 + y * 0.7 + Math.sin(tick / 9 + y * 2.1) * 6
      box(ctx, color, cx - wide / 2 + Math.sin(tick / 13 + y) * 3, water + y, wide, 1)
    }
    ctx.globalAlpha = 1
  }
  column(sun.x, sun.color, low * 1.2)
  column(Math.round(w * (0.68 + Math.min(1, Math.max(0, (p - 0.73) / 0.27)) * 0.12)), '#dfe4ff', moon * 0.75)
  if (low > 0.3) glow(ctx, sun.x, water + 12, 46, 20, '255,150,80', (low - 0.3) * 0.7)
  // tablier, piles et lampadaires du pont
  const dim = night > 0.5
  const deck = water - 6
  const off = wrap(cam * 0.25, 64)
  for (let x = -off; x < w + 64; x += 64) {
    box(ctx, dim ? '#4b4660' : '#b9aaa4', x + 26, deck + 6, 8, 30)
    box(ctx, dim ? '#37334a' : '#968784', x + 31, deck + 6, 3, 30)
    box(ctx, dim ? '#4b4660' : '#b9aaa4', x + 20, deck + 6, 20, 4)
    box(ctx, dim ? '#6a6580' : '#cfc2ba', x + 62, deck - 18, 2, 18)
    box(ctx, night > 0.1 ? '#fff0c4' : '#efe4da', x + 59, deck - 20, 8, 3)
    if (night > 0.1) {
      glow(ctx, x + 63, deck - 18, 12, 12, '255,214,140', night)
      for (let y = 8; y < 34; y += 4) box(ctx, `rgba(255,214,140,${(night * (1 - y / 40)).toFixed(2)})`, x + 61 + Math.sin(tick / 8 + y) * 2, water + y, 4, 1)
    }
  }
  box(ctx, dim ? '#6a6580' : '#d8ccc4', 0, deck, w, 3); box(ctx, dim ? '#37334a' : '#8f807d', 0, deck + 3, w, 4)
  for (let x = -wrap(cam * 0.25, 8); x < w; x += 8) box(ctx, dim ? '#6a6580' : '#cfc2ba', x, deck - 4, 1, 4)
  // une pirogue
  const px = wrap(420 - cam * 0.3 + tick * 0.15, w + 300) - 60
  const py = water + 24 + Math.round(Math.sin(tick / 30))
  box(ctx, '#2e1c22', px, py, 34, 3); box(ctx, '#2e1c22', px + 4, py + 3, 26, 2); box(ctx, '#24151c', px + 15, py - 9, 5, 9); box(ctx, '#d4a5a5', px + 14, py - 12, 7, 4); box(ctx, '#2e1c22', px + 22, py - 12, 2, 16)
  if (night > 0.2) glow(ctx, px + 4, py - 3, 10, 10, '255,200,120', night)
}

// berge végétale, sans rayures : blocs jointifs
export function drawBank(ctx, w, ground, cam) {
  const off = wrap(cam * 0.55, 6)
  const first = Math.floor((cam * 0.55) / 6)
  for (let i = -1; i * 6 - off < w + 6; i++) {
    const k = i + first
    const tall = 14 + Math.round(Math.sin(k / 4) * 4 + Math.sin(k / 1.7) * 3)
    box(ctx, '#4f6248', i * 6 - off, ground - tall, 6, tall)
    box(ctx, '#66805a', i * 6 - off, ground - tall, 6, 3)
  }
}

const palm = () => sprite('palm', 72, 110, (r) => {
  for (let y = 30; y < 109; y++) {
    const x = 33 + Math.round(Math.sin((y - 30) / 34) * 5)
    r(y % 7 < 2 ? '#5e3f36' : '#8a6248', x, y, 6, 1); r('#a67c5b', x, y, 2, 1)
  }
  for (const [dir, rise, len] of [[-1, 12, 32], [1, 12, 32], [-1, -2, 30], [1, -2, 30], [-1, 22, 20], [1, 22, 20]]) {
    for (let i = 0; i < len; i++) {
      const t = i / len
      const x = 37 + dir * i
      const y = Math.round(32 - Math.sin(t * Math.PI * 0.75) * rise + t * t * 14)
      r('#55693f', x, y, 1, 4); r('#7f9c62', x, y, 1, 2)
      if (i % 3 === 0) r('#55693f', x, y + 4, 1, Math.round(5 * (1 - t)) + 1)
    }
  }
  r('#6b4a32', 33, 33, 5, 5); r('#6b4a32', 39, 34, 5, 5)
})

const stall = (kind) => sprite(`stall${kind}`, 58, 62, (r) => {
  const c = ['#c4646a', '#e8c372', '#7f9c62'][kind]
  r('#8a6248', 28, 16, 2, 30)
  for (let k = 0; k < 5; k++) r(k % 2 ? '#fdf1e4' : c, 29 - (k * 5 + 4), 6 + k * 3, (k * 5 + 4) * 2, 3)
  for (let i = 0; i < 10; i++) r(i % 2 ? '#fdf1e4' : c, 1 + i * 5.6, 21, 6, 4)
  r('#94603f', 40, 34, 8, 8); r('#e0a6aa', 39, 30, 10, 4); r('#7f9c62', 38, 42, 12, 8)
  r('#a67c5b', 6, 46, 46, 5); r('#6b4a32', 9, 51, 4, 10); r('#6b4a32', 45, 51, 4, 10)
  const fruit = [['#e8c372', '#d98a45', '#c4646a'], ['#e8d26a', '#e8d26a', '#7f9c62'], ['#c4646a', '#7f9c62', '#d98a45']][kind]
  for (let i = 0; i < 7; i++) { r(fruit[i % 3], 9 + i * 6, 41, 5, 5); r(fruit[(i + 1) % 3], 12 + i * 5, 37, 4, 4) }
})

const wheel = (r, x, y) => { r('#1b141c', x + 2, y, 5, 9); r('#1b141c', x, y + 2, 9, 5); r('#9a8a94', x + 3, y + 3, 3, 3) }

const moto = () => sprite('moto', 46, 44, (r) => {
  wheel(r, 4, 33); wheel(r, 32, 33)
  r('#8b4b52', 11, 30, 22, 5); r('#c4646a', 24, 26, 10, 6); r('#2b2028', 12, 27, 13, 3); r('#9a8a94', 34, 22, 2, 14); r('#2b2028', 31, 21, 7, 2); r('#fff0c4', 37, 25, 3, 3)
  r('#453d5e', 19, 20, 9, 7); r('#453d5e', 26, 24, 4, 10); r('#e8c372', 18, 10, 9, 11); r('#76482f', 26, 13, 7, 3); r('#94603f', 20, 4, 6, 6); r('#55693f', 19, 1, 8, 4)
})

const taxi = () => sprite('taxi', 76, 36, (r) => {
  r('#eab83e', 4, 15, 68, 13); r('#eab83e', 17, 5, 38, 11); r('#f7d46a', 19, 5, 34, 2); r('#c4922c', 4, 25, 68, 3)
  r('#bfe0ea', 21, 8, 14, 8); r('#bfe0ea', 38, 8, 14, 8); r('#76482f', 27, 10, 5, 6); r('#fdf8f2', 31, 1, 12, 4); r('#2b2028', 34, 2, 6, 2)
  r('#fff0c4', 68, 18, 4, 4); r('#c4646a', 4, 18, 3, 4); r('#2b2028', 36, 17, 1, 9)
  wheel(r, 12, 25); wheel(r, 54, 25)
})

// palmiers et étals entre les bâtiments, au niveau de la rue
export function drawStreet(ctx, w, ground, cam) {
  for (let i = -1; i < 10; i++) {
    const p = i * STEP + 158 - cam
    if (p > -80 && p < w + 80) ctx.drawImage(palm(), Math.round(p) - 36, ground - 109)
    const s = i * STEP + 218 - cam
    if (i >= 0 && i < 8 && s > -60 && s < w + 60) ctx.drawImage(stall(i % 3), Math.round(s) - 29, ground - 61)
  }
}

// renvoie la position des phares pour les allumer après la tombée du jour
export function drawTraffic(ctx, w, ground, cam, tick) {
  if (!tick) return [] // mouvement réduit : pas de véhicules qui passent
  const m = wrap(tick * 1.5 - cam * 0.4, w + 420) - 60
  ctx.drawImage(moto(), Math.round(m), ground - 43 + (Math.floor(tick / 6) % 2))
  const t = w + 60 - wrap(tick * 1.1 + 260 + cam * 0.4, w + 640)
  ctx.save(); ctx.translate(Math.round(t), ground - 35); ctx.scale(-1, 1); ctx.drawImage(taxi(), -76, 0); ctx.restore()
  return [[m + 40, ground - 17, 1], [t + 6, ground - 15, -1]]
}

// averse tropicale sur une partie du parcours
export function drawRain(ctx, w, ground, progress, tick) {
  const strength = Math.max(0, 1 - Math.abs(progress - 0.31) / 0.11)
  if (!strength || !tick) return
  ctx.fillStyle = 'rgba(40,50,80,' + (0.22 * strength).toFixed(2) + ')'
  ctx.fillRect(0, 0, w, ground)
  ctx.fillStyle = 'rgba(214,232,245,.65)'
  for (let i = 0; i < Math.round((w / 4) * strength); i++) {
    const x = wrap(i * 61 - tick * 1.5, w)
    const y = wrap(i * 37 + tick * 6, ground)
    ctx.fillRect(Math.round(x), Math.round(y), 1, 5)
  }
}
