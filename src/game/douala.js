// Décor de Douala : ciel chargé, ville au loin, pont sur le Wouri, palmiers, étals, motos et taxis jaunes.
import { STEP } from './draw'
import { at, glow, nightAt, sunPlace } from './light'
import { moto, palm, taxi } from './props'
import { rim } from './tint'
import { fish, sway } from './ambiance'
import { BANK_W, CITY_H, CITY_W, bank, city, cloud } from './backdrop'

const wrap = (v, size) => ((v % size) + size) % size
const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
const disc = (ctx, c, x, y, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill() }

export function drawClouds(ctx, w, h, cam, tick, p) {
  ctx.globalAlpha = 0.92 - nightAt(p) * 0.45
  ctx.imageSmoothingEnabled = true // les nuages sont agrandis : on les lisse, eux seuls
  for (let i = 0; i < 7; i++) {
    const size = 0.55 + (i % 3) * 0.22
    const x = wrap(i * 173 - cam * 0.05 - tick * (0.05 + (i % 3) * 0.02), w + 190) - 95
    const y = 18 + ((i * 47) % Math.max(40, Math.round(h * 0.3)))
    ctx.drawImage(cloud(i % 4, p), Math.round(x * 2) / 2, y, Math.round(92 * size), Math.round(36 * size))
  }
  ctx.globalAlpha = 1
  ctx.imageSmoothingEnabled = false
}

const DEEP = [[0, '#4e3a60'], [0.2, '#3f6680'], [0.44, '#466c82'], [0.6, '#6a3c5e'], [0.7, '#46264e'], [0.8, '#1a1a3c'], [1, '#0b1028']]
const WATER = [[0, '#8a6a8c'], [0.2, '#5f8fa8'], [0.44, '#6590a4'], [0.6, '#a85f78'], [0.7, '#7a3d6a'], [0.8, '#2c2a55'], [1, '#141a3a']]
const SHINE = [[0, '#f6c4a8'], [0.2, '#c6e0e6'], [0.44, '#e8e0d0'], [0.6, '#ffc078'], [0.7, '#ff8a62'], [0.8, '#8a6a9a'], [1, '#5a6298']]

// ville, fleuve et pont : trois plans qui défilent à des vitesses différentes, avec leurs reflets
export function drawWouri(ctx, w, h, ground, cam, tick, p) {
  const water = ground - 50
  const night = nightAt(p)
  const town = city(p, night)
  const off = wrap(cam * 0.1, CITY_W)
  for (let x = -off; x < w; x += CITY_W) ctx.drawImage(town, x, water - CITY_H, CITY_W, CITY_H)
  // le fleuve, plus clair au loin
  const tone = ctx.createLinearGradient(0, water, 0, water + 34)
  tone.addColorStop(0, at(SHINE, p)); tone.addColorStop(0.12, at(WATER, p)); tone.addColorStop(1, at(DEEP, p))
  box(ctx, tone, 0, water, w, 34)
  // reflets de la ville, qui ondulent : des tranches de l'image, renversées et décalées
  ctx.globalAlpha = 0.32
  for (let y = 0; y < 30; y += 1.5) {
    const wave = Math.round((Math.sin(tick / 14 + y * 0.8) * (0.5 + y / 14)) * 2) / 2
    for (let x = -off; x < w; x += CITY_W) ctx.drawImage(town, 0, (CITY_H - y * 2 - 2) * 2, CITY_W * 2, 3, x + wave, water + y + 1, CITY_W, 1)
  }
  ctx.globalAlpha = 1
  // rides brillantes
  const shine = at(SHINE, p)
  for (let i = 0; i < 46; i++) {
    const x = wrap(i * 67 - cam * 0.2 + Math.sin((tick + i * 30) / 40) * 6, w + 20) - 10
    box(ctx, shine, x, water + 3 + ((i * 11) % 29), 3 + (i % 8), 0.5)
    box(ctx, shine, x + 2, water + 4 + ((i * 11) % 29), 1 + (i % 4), 0.5)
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
  // le pont : arches, piles en pierre, garde-corps et lampadaires
  const dim = night > 0.5
  const deck = water - 6
  const stone = dim ? '#4b4660' : '#bfb0a8', under = dim ? '#37334a' : '#918280', top = dim ? '#6a6580' : '#dccfc6'
  const span = wrap(cam * 0.25, 64)
  for (let x = -span - 64; x < w + 64; x += 64) {
    // voûte entre deux piles
    for (let k = 0; k <= 32; k += 1) {
      const rise = Math.round((1 - Math.sqrt(Math.max(0, 1 - ((k - 16) / 17) ** 2))) * 22) / 2
      box(ctx, under, x + 34 + k * 1.75, deck + 6, 2, 1 + rise)
    }
    box(ctx, stone, x + 24, deck + 6, 10, 28); box(ctx, top, x + 24, deck + 6, 1.5, 28); box(ctx, under, x + 30.5, deck + 6, 3.5, 28)
    for (let y = 12; y < 32; y += 6) box(ctx, under, x + 24, deck + y, 10, 0.5)
    box(ctx, stone, x + 22, deck + 30, 14, 3); box(ctx, top, x + 22, deck + 30, 14, 0.5)
    box(ctx, under, x + 62.5, deck - 18, 1.5, 18); box(ctx, under, x + 59, deck - 19, 9, 1)
    box(ctx, night > 0.1 ? '#fff0c4' : '#efe4da', x + 58, deck - 18.5, 3, 2.5); box(ctx, night > 0.1 ? '#fff0c4' : '#efe4da', x + 66, deck - 18.5, 3, 2.5)
    if (night > 0.1) {
      glow(ctx, x + 63.5, deck - 17, 13, 12, '255,214,140', night)
      for (let y = 8; y < 34; y += 3) box(ctx, `rgba(255,214,140,${(night * (1 - y / 40)).toFixed(2)})`, x + 61 + Math.sin(tick / 8 + y) * 2, water + y, 4, 0.5)
    }
  }
  box(ctx, top, 0, deck, w, 1.5); box(ctx, stone, 0, deck + 1.5, w, 2); box(ctx, under, 0, deck + 3.5, w, 3); box(ctx, 'rgba(0,0,0,.25)', 0, deck + 6.5, w, 1)
  for (let x = -wrap(cam * 0.25, 6); x < w; x += 6) box(ctx, stone, x, deck - 4, 0.5, 4)
  box(ctx, top, 0, deck - 4.5, w, 1); box(ctx, stone, 0, deck - 2, w, 0.5)
  fish(ctx, w, water, cam, tick)
  // une pirogue et son pêcheur
  const px = wrap(420 - cam * 0.3 + tick * 0.15, w + 300) - 60
  const py = water + 24 + Math.round(Math.sin(tick / 30) * 2) / 2
  const row = Math.round(Math.sin(tick / 22) * 4) / 2
  const curve = (color, x1, y1, bend, x2, y2, back) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(px + x1, py + y1); ctx.quadraticCurveTo(px + 18, py + bend, px + x2, py + y2); ctx.quadraticCurveTo(px + 18, py + back, px + x1, py + y1); ctx.fill() }
  curve('#2e1c22', -3, -2, 11, 39, -2, 2); curve('#8a5a4a', -3, -2, 3.4, 39, -2, 0.6)
  ctx.fillStyle = '#c4646a'; ctx.beginPath(); ctx.moveTo(px + 13.5, py + 0.5); ctx.quadraticCurveTo(px + 13.5, py - 8.5, px + 17.5, py - 8.5); ctx.quadraticCurveTo(px + 21, py - 8, px + 20.5, py + 0.5); ctx.fill()
  disc(ctx, '#94603f', px + 17.5, py - 10.5, 2.4)
  ctx.fillStyle = '#e8c372'; ctx.beginPath(); ctx.moveTo(px + 11.5, py - 11.5); ctx.quadraticCurveTo(px + 17.5, py - 18, px + 23.5, py - 11.5); ctx.fill()
  ctx.lineCap = 'round'; ctx.strokeStyle = '#76482f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 17, py - 6.5); ctx.lineTo(px + 21, py - 4); ctx.stroke()
  ctx.strokeStyle = '#6b4a32'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 18, py - 7); ctx.lineTo(px + 26 + row * 2, py + 6); ctx.stroke()
  box(ctx, 'rgba(255,255,255,.35)', px - 8, py + 5, 14, 0.5); box(ctx, 'rgba(255,255,255,.25)', px + 28, py + 6, 16, 0.5)
  if (night > 0.2) glow(ctx, px + 4, py - 3, 10, 10, '255,200,120', night)
}

// berge végétale, sans rayures : blocs jointifs
// pas de berge à partir de `stop` : le quai s'ouvre sur le fleuve
export function drawBank(ctx, w, ground, cam, stop = w) {
  const off = wrap(cam * 0.55, BANK_W)
  const img = bank()
  for (let x = -off; x < Math.min(w, stop); x += BANK_W) {
    const wide = Math.min(BANK_W, stop - x)
    if (wide > 0) ctx.drawImage(img, 0, 0, wide * 2, 60, x, ground - 25, wide, 30)
  }
}

// quelques palmiers entre deux mondes
export function drawStreet(ctx, w, ground, cam, tick = 0) {
  for (const i of [4, 7]) {
    const p = i * STEP + 196 - cam
    if (p > -80 && p < w + 80) sway(ctx, palm(), Math.round(p), ground, tick, 3.5, i)
  }
}

// renvoie la position des phares pour les allumer après la tombée du jour
export function drawTraffic(ctx, w, ground, cam, tick) {
  if (!tick) return [] // mouvement réduit : pas de véhicules qui passent
  const m = wrap(tick * 1.5 - cam * 0.4, w + 420) - 60
  ctx.drawImage(rim(moto()), Math.round(m), ground - 43 + (Math.floor(tick / 6) % 2), 46, 44)
  const t = w + 60 - wrap(tick * 1.1 + 260 + cam * 0.4, w + 640)
  ctx.save(); ctx.translate(Math.round(t), ground - 35); ctx.scale(-1, 1); ctx.drawImage(rim(taxi(), true), -76, 0, 76, 36); ctx.restore()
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
