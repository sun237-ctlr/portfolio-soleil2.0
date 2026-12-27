// Décor de Douala : ciel chargé, ville au loin, pont sur le Wouri, palmiers, étals, motos et taxis jaunes.
import { STEP } from './draw'
import { sprite } from './sprites'

const wrap = (v, size) => ((v % size) + size) % size
const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }

export function drawClouds(ctx, w, h, cam, tick, night) {
  ctx.globalAlpha = night ? 0.18 : 0.75
  for (let i = 0; i < 6; i++) {
    const x = wrap(i * 173 - cam * 0.05 - tick * (0.05 + (i % 3) * 0.02), w + 120) - 60
    const y = 26 + ((i * 47) % Math.max(40, Math.round(h * 0.3)))
    box(ctx, '#f6e3dc', x, y, 46, 8); box(ctx, '#f6e3dc', x + 8, y - 5, 24, 5); box(ctx, '#f6e3dc', x + 15, y - 9, 12, 4); box(ctx, '#d9b9c0', x + 3, y + 8, 40, 2)
  }
  ctx.globalAlpha = 1
}

// ville, fleuve et pont : trois plans qui défilent à des vitesses différentes
export function drawWouri(ctx, w, ground, cam, tick, night) {
  const water = ground - 50
  for (let i = Math.floor((cam * 0.1) / 26) - 1; i * 26 - cam * 0.1 < w + 26; i++) {
    const n = Math.abs((i * 7349) % 101)
    const x = i * 26 - cam * 0.1
    const tall = 18 + (n % 34)
    box(ctx, night ? '#2b2645' : '#8c7390', x, water - tall, 21, tall)
    for (let y = 5; y < tall - 4; y += 7) for (let dx = 3; dx < 18; dx += 6) if ((n + y + dx) % 3 === 0) box(ctx, night ? '#ffcf7a' : '#c9b1c4', x + dx, water - tall + y, 2, 3)
  }
  box(ctx, night ? '#232845' : '#6f8ea0', 0, water, w, 34)
  for (let i = 0; i < 40; i++) {
    const x = wrap(i * 67 - cam * 0.2 + Math.sin((tick + i * 30) / 40) * 6, w + 20) - 10
    box(ctx, night ? '#4a5077' : '#a9c3cc', x, water + 4 + ((i * 11) % 28), 4 + (i % 7), 1)
  }
  // tablier, piles et lampadaires du pont
  const deck = water - 6
  const off = wrap(cam * 0.25, 64)
  for (let x = -off; x < w + 64; x += 64) {
    box(ctx, night ? '#4b4660' : '#b9aaa4', x + 26, deck + 6, 8, 30)
    box(ctx, night ? '#37334a' : '#968784', x + 31, deck + 6, 3, 30)
    box(ctx, night ? '#4b4660' : '#b9aaa4', x + 20, deck + 6, 20, 4)
    box(ctx, night ? '#6a6580' : '#cfc2ba', x + 62, deck - 18, 2, 18)
    box(ctx, night ? '#fff0c4' : '#efe4da', x + 59, deck - 20, 8, 3)
    if (night) { ctx.fillStyle = 'rgba(255,207,122,.16)'; ctx.fillRect(Math.round(x + 54), Math.round(deck - 17), 18, 17) }
  }
  box(ctx, night ? '#6a6580' : '#d8ccc4', 0, deck, w, 3); box(ctx, night ? '#37334a' : '#8f807d', 0, deck + 3, w, 4)
  for (let x = -wrap(cam * 0.25, 8); x < w; x += 8) box(ctx, night ? '#6a6580' : '#cfc2ba', x, deck - 4, 1, 4)
  // une pirogue
  const px = wrap(420 - cam * 0.3 + tick * 0.15, w + 300) - 60
  const py = water + 24 + Math.round(Math.sin(tick / 30))
  box(ctx, '#4a2f2a', px, py, 34, 3); box(ctx, '#4a2f2a', px + 4, py + 3, 26, 2); box(ctx, '#24151c', px + 15, py - 9, 5, 9); box(ctx, '#d4a5a5', px + 14, py - 12, 7, 4); box(ctx, '#4a2f2a', px + 22, py - 12, 2, 16)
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

export function drawTraffic(ctx, w, ground, cam, tick) {
  if (!tick) return // mouvement réduit : pas de véhicules qui passent
  const m = wrap(tick * 1.5 - cam * 0.4, w + 420) - 60
  ctx.drawImage(moto(), Math.round(m), ground - 43 + (Math.floor(tick / 6) % 2))
  const t = w + 60 - wrap(tick * 1.1 + 260 + cam * 0.4, w + 640)
  ctx.save(); ctx.translate(Math.round(t), ground - 35); ctx.scale(-1, 1); ctx.drawImage(taxi(), -76, 0); ctx.restore()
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
