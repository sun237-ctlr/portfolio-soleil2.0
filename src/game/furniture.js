// Murs, sols et meubles des salles, peints deux fois plus finement (coordonnées doublées).
import { sprite } from './sprites'
import { tools } from './paint'

const hd = (key, w, h, paint) => sprite(`room-${key}`, w * 2, h * 2, (raw) => paint(tools(raw)))
const rnd = (i, n) => { const v = Math.sin(i * 12.9898 + 9.7) * 43758.5453; return Math.floor((v - Math.floor(v)) * n) }

/* ───────── Murs et sols : [mur, motif, lambris, sol, joint, type] ───────── */
const SHELLS = {
  school: ['#e0c2a0', '#d5b592', '#a9745a', '#96634a', '#6e4434', 'planks'],
  campus: ['#c3d0ba', '#b7c4ae', '#7d8f7a', '#8b8496', '#625c74', 'tiles'],
  office: ['#9ba6c2', '#919cb9', '#5d6482', '#5a5470', '#3d3950', 'tiles'],
  townhall: ['#efe3d0', '#e5d6c0', '#b08a72', '#c2a48c', '#8a6a58', 'checks'],
  board: ['#b9735c', '#a9634e', '#6e463a', '#8a6246', '#5c3c2e', 'planks'],
  arcade: ['#2c2244', '#342850', '#1d1633', '#241c40', '#4a3a70', 'carpet'],
  servers: ['#2e3448', '#353c53', '#232838', '#2a2f42', '#454d68', 'grid'],
  aya: ['#f3d8d4', '#ecccc8', '#c97c5d', '#b98d74', '#8a6250', 'planks'],
  ohren: ['#f1dfae', '#e8d39c', '#5d6b8a', '#9a7254', '#6e4c38', 'planks'],
  cyber: ['#2f4a55', '#355460', '#22363f', '#24343c', '#3f6470', 'grid'],
}

const shells = new Map()
export function shell(room) {
  let c = shells.get(room)
  if (c) return c
  c = document.createElement('canvas')
  c.width = 400
  c.height = 220
  const g = c.getContext('2d')
  const pen = (color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h) }
  pen.ctx = g
  const { r, poly, ell } = tools(pen)
  const [wall, motif, panel, floor, joint, kind] = SHELLS[room]
  r(wall, 0, 0, 400, 172)
  if (room === 'board') {
    for (let y = 0, row = 0; y < 132; y += 10, row++) { r('#d8b8a4', 0, y + 9, 400, 1); for (let x = -(row % 2) * 14; x < 400; x += 28) { r('#d8b8a4', x, y, 1, 9); if (rnd(row * 40 + x, 4) === 0) r(motif, x + 1, y, 27, 9) } }
  } else if (room === 'servers') {
    for (let x = 0; x < 400; x += 48) { r(motif, x + 2, 4, 44, 124); r('rgba(255,255,255,.07)', x + 2, 4, 44, 2); for (const [dx, dy] of [[6, 8], [40, 8], [6, 122], [40, 122]]) r('#1c2030', x + dx, dy, 2, 2) }
  } else {
    for (let x = 12; x < 400; x += 32) { r(motif, x, 0, 12, 132); r('rgba(255,255,255,.1)', x, 0, 1, 132) }
    for (let i = 0; i < 160; i++) r('rgba(255,255,255,.12)', rnd(i, 398), rnd(i + 300, 130), 2, 1)
  }
  // ombre sous le plafond, lambris et plinthe
  r('rgba(0,0,0,.2)', 0, 0, 400, 6); r('rgba(0,0,0,.1)', 0, 6, 400, 5)
  r(panel, 0, 132, 400, 40); r('rgba(255,255,255,.25)', 0, 132, 400, 3); r('rgba(0,0,0,.25)', 0, 135, 400, 2)
  for (let x = 8; x < 400; x += 40) { r('rgba(0,0,0,.18)', x, 142, 30, 22); r('rgba(255,255,255,.12)', x + 1, 143, 28, 2); r(panel, x + 2, 145, 26, 17) }
  // sol en perspective
  r(floor, 0, 172, 400, 48); r(joint, 0, 168, 400, 6); r('rgba(255,255,255,.2)', 0, 168, 400, 1)
  const at = (x, y) => 200 + (x - 200) * (1 + (y - 172) / 60)
  if (kind === 'carpet') {
    for (let i = 0; i < 240; i++) { const x = rnd(i, 396), y = 176 + rnd(i + 77, 42); r(['#ff9ac2', '#8fd8ff', '#ffd27a'][i % 3], x, y, 3, 1); r(['#ff9ac2', '#8fd8ff', '#ffd27a'][i % 3], x + 1, y - 1, 1, 3) }
  } else {
    let y = 174
    for (let row = 0; y < 220; row++) {
      const tall = 6 + row * 2
      for (let k = -10; k < 10; k++) {
        const a = 200 + k * 34 + (kind === 'planks' ? (row % 2) * 17 : 0)
        const quad = [[at(a, y), y], [at(a + 34, y), y], [at(a + 34, y + tall), y + tall], [at(a, y + tall), y + tall]]
        if (kind === 'checks' && (k + row) % 2) poly('#a9866e', quad)
        if (kind !== 'checks') poly(joint, [[at(a, y), y], [at(a, y) + 2, y], [at(a, y + tall) + 2, y + tall], [at(a, y + tall), y + tall]])
      }
      r(kind === 'checks' ? 'rgba(0,0,0,.12)' : joint, 0, y + tall - 1, 400, 1)
      if (kind === 'grid') for (let x = 4; x < 400; x += 10) r('rgba(0,0,0,.35)', x, y + 2, 5, tall - 4)
      y += tall
    }
  }
  ell('rgba(0,0,0,.14)', 200, 196, 150, 12)
  shells.set(room, c)
  return c
}

/* ───────── Meubles communs ───────── */
export const window_ = (view) => hd(`window-${view}`, 34, 46, ({ r, ell, limb, poly }) => {
  r('#f7ede0', 2, 2, 64, 82); r('#cbb49f', 2, 80, 64, 4)
  r('#8fc0dc', 6, 6, 56, 72); r('#c4e0ea', 6, 40, 56, 38)
  if (view === 'city') { for (const [x, h, c] of [[8, 34, '#77859f'], [22, 48, '#5b6c8a'], [38, 28, '#8a93ad'], [50, 40, '#66749a']]) { r(c, x, 78 - h, 12, h); for (let y = 82 - h; y < 74; y += 6) for (let dx = 2; dx < 10; dx += 4) r('#ffe0a0', x + dx, y, 2, 2) } }
  else { ell('#fdf8f2', 20, 20, 10, 4); ell('#fdf8f2', 27, 17, 7, 5); limb('#6b4a32', [[48, 78], [46, 56]], 2); for (const [x, y] of [[46, 46], [36, 56], [55, 54]]) ell('#55693f', x, y, 10, 9); ell('#7f9c62', 43, 43, 8, 6); for (const [x, y] of [[40, 52], [52, 48], [48, 60]]) r('#e8a33c', x, y, 2, 3) }
  poly('rgba(255,255,255,.4)', [[10, 8], [22, 8], [8, 32], [8, 20]])
  r('#f7ede0', 33, 6, 3, 72); r('#f7ede0', 6, 40, 56, 3); r('#d8ccc4', 0, 84, 68, 5)
})

export const bookshelf = () => hd('books', 30, 54, ({ r, ell }) => {
  r('#6b4a32', 2, 2, 56, 104); r('#8a6248', 2, 2, 56, 3)
  for (let y = 8, row = 0; y < 96; y += 25, row++) {
    r('#3a2418', 6, y, 48, 20)
    for (let x = 7, i = 0; x < 50; x += 5 + rnd(row * 9 + i, 2), i++) { const h = 12 + rnd(row * 30 + i, 7); r(['#c4646a', '#e8c372', '#7f9c62', '#5d8aa8', '#f4ece2', '#a9668a'][rnd(row * 7 + i, 6)], x, y + 20 - h, 4, h); r('rgba(0,0,0,.3)', x + 3, y + 20 - h, 1, h); r('rgba(255,255,255,.4)', x, y + 23 - h, 3, 1) }
    r('#8a6248', 4, y + 20, 52, 4)
  }
  ell('#5d8aa8', 30, 4, 1, 1)
})

export const bigPlant = () => hd('plant', 24, 50, ({ r, poly, limb }) => {
  // de longues feuilles pointues qui partent du pot
  for (const [x, y, wide, c] of [[3, 30, 6, '#55693f'], [45, 26, 6, '#55693f'], [13, 6, 6, '#55693f'], [37, 8, 6, '#55693f'], [2, 52, 5, '#7f9c62'], [46, 50, 5, '#7f9c62'], [24, 2, 7, '#7f9c62'], [10, 24, 6, '#7f9c62'], [40, 34, 6, '#7f9c62']]) {
    const dx = x - 24, dy = y - 72, n = Math.hypot(dx, dy)
    const mx = 24 + dx * 0.55, my = 72 + dy * 0.62, px = (-dy / n) * wide, py = (dx / n) * wide
    poly(c, [[24, 72], [mx + px, my + py], [x, y], [mx - px, my - py]])
    limb('#a7c285', [[24, 72], [mx, my], [x + (24 - x) * 0.12, y + (72 - y) * 0.12]], 0.5)
  }
  poly('#c4735a', [[10, 74], [38, 74], [34, 98], [14, 98]]); r('#d98a6a', 8, 70, 32, 7); r('#f0a888', 8, 70, 32, 2); r('#a85f48', 30, 78, 4, 18)
})

export const clock = () => hd('clock', 14, 14, ({ r, ell }) => { ell('#6b4a32', 14, 14, 13, 13); ell('#fdf8f2', 14, 14, 10, 10); for (const [x, y] of [[13, 5], [13, 21], [5, 13], [21, 13]]) r('#24151c', x, y, 2, 2) })

export const lampshade = (c) => hd(`lamp${c}`, 18, 16, ({ r, ell, poly }) => { r('#24151c', 17, 0, 2, 14); poly(c, [[12, 12], [24, 12], [34, 26], [2, 26]]); r('rgba(255,255,255,.35)', 12, 12, 12, 2); r('rgba(0,0,0,.25)', 2, 24, 32, 2); ell('#fff3cc', 18, 28, 7, 3) })

/* ───────── Meubles d'un seul lieu ───────── */
export const worldMap = () => hd('map', 32, 24, ({ r, poly, ell }) => {
  r('#8a564a', 0, 2, 64, 4); r('#c4e0ea', 2, 6, 60, 36); r('#8a564a', 0, 42, 64, 4)
  poly('#9caf88', [[24, 14], [38, 13], [40, 20], [46, 21], [40, 28], [36, 38], [32, 30], [30, 25], [22, 22]])
  ell('#e8c372', 14, 18, 8, 6); ell('#d4a5a5', 16, 30, 4, 7); ell('#e8c372', 50, 14, 10, 6); ell('#d4a5a5', 54, 32, 5, 4); r('#c4646a', 33, 24, 3, 3)
})

export const pc = (screen) => hd(`pc${screen}`, 30, 40, ({ r, ell }) => {
  r('#3a2a30', 8, 6, 44, 32); r(screen, 11, 9, 38, 26); r('rgba(255,255,255,.2)', 11, 9, 38, 4)
  for (const [x, y, w] of [[15, 16, 16], [19, 21, 22], [19, 26, 12], [15, 31, 20]]) r('#fdf8f2', x, y, w, 2)
  r('#8b7b86', 26, 38, 8, 6); r('#8b7b86', 18, 43, 24, 3); r('#d8ccc4', 12, 47, 34, 4); r('#c4b8c2', 49, 47, 6, 4)
  r('#a67c5b', 2, 52, 56, 7); r('#caa07a', 2, 52, 56, 2); r('#6b4a32', 6, 59, 5, 20); r('#6b4a32', 49, 59, 5, 20); r('#8a6248', 8, 64, 44, 3)
  ell('#f4ece2', 8, 49, 3, 3)
})

export const coffee = () => hd('coffee', 24, 46, ({ r, ell }) => {
  r('#a67c5b', 2, 52, 44, 6); r('#6b4a32', 5, 58, 38, 32); r('#8a6248', 8, 62, 15, 24); r('#8a6248', 25, 62, 15, 24)
  r('#545c74', 12, 18, 26, 34); r('#7b849c', 12, 18, 26, 4); r('#24151c', 17, 30, 16, 14); r('#c4646a', 16, 24, 4, 3); r('#9cf0b8', 23, 24, 4, 3)
  r('#f4ece2', 21, 40, 8, 8); r('#c4646a', 21, 43, 8, 2); ell('#f4ece2', 8, 48, 3, 4)
})

export const flag = () => hd('flag', 22, 56, ({ r, ell, poly }) => {
  r('#c9a15a', 4, 4, 3, 104); ell('#eec76a', 5, 4, 3, 3); r('#6b4a32', 0, 106, 14, 5)
  r('#2f7a4f', 7, 8, 11, 34); r('#c4444a', 18, 10, 11, 34); r('#eec04a', 29, 12, 11, 34)
  poly('#eec04a', [[23.5, 20], [25, 25], [30, 25], [26, 28], [28, 33], [23.5, 30], [19, 33], [21, 28], [17, 25], [22, 25]])
  for (const x of [13, 26, 36]) r('rgba(0,0,0,.14)', x, 14, 3, 28)
})

export const cabinet = () => hd('cabinet', 24, 44, ({ r }) => {
  r('#8b8496', 2, 2, 44, 82); r('#a9a3b4', 2, 2, 44, 4); r('#6f6a7a', 40, 6, 6, 78)
  for (let y = 10; y < 76; y += 23) { r('#a9a3b4', 6, y, 32, 20); r('#c4b8c2', 6, y, 32, 2); r('#4f4a62', 17, y + 9, 10, 3); r('#fdf8f2', 16, y + 3, 12, 4) }
  r('#e8c372', 8, 84, 6, 4); r('#24151c', 6, 84, 6, 4); r('#24151c', 34, 84, 6, 4)
})

export const cork = () => hd('cork', 32, 30, ({ r, ell, limb }) => {
  r('#6b4a32', 0, 0, 64, 60); r('#c99a68', 3, 3, 58, 54)
  for (let i = 0; i < 80; i++) r('#b08050', 4 + rnd(i, 54), 4 + rnd(i + 90, 50), 2, 1)
  limb('#c4646a', [[18, 18], [44, 32], [24, 44]], 0.4)
  for (const [x, y, c] of [[8, 8, '#f5dfa6'], [36, 7, '#c4d5b2'], [40, 26, '#f0c2c2'], [12, 30, '#a9c8d8'], [34, 42, '#fdf8f2']]) { r(c, x, y, 16, 13); r('rgba(0,0,0,.35)', x + 3, y + 5, 10, 1); r('rgba(0,0,0,.35)', x + 3, y + 8, 7, 1); ell('#8b4b52', x + 8, y + 1, 2, 2) }
})

export const cabinetGame = (c, screen) => hd(`game${c}`, 26, 62, ({ r, ell, poly }) => {
  poly(c, [[6, 2], [46, 2], [46, 40], [42, 52], [46, 60], [46, 122], [6, 122]]); r('rgba(255,255,255,.18)', 6, 2, 5, 120); r('rgba(0,0,0,.3)', 39, 62, 7, 60)
  r('#141228', 10, 5, 32, 12); r(screen, 14, 9, 24, 3); r('#141228', 10, 22, 32, 28); r(screen, 13, 25, 26, 22)
  r('#141228', 18, 32, 4, 4); r('#141228', 30, 32, 4, 4); r('#141228', 20, 40, 12, 3); r('#fdf8f2', 14, 26, 5, 3)
  poly('#24151c', [[6, 56], [46, 56], [50, 68], [2, 68]]); r('#c4b8c2', 14, 56, 2, 6); ell('#c4646a', 15, 55, 4, 4); ell('#8fd8ff', 30, 62, 3, 2); ell('#ffd27a', 40, 62, 3, 2)
  r('#2a1e48', 16, 80, 20, 26); r('#ffd27a', 20, 86, 3, 8); r('#ffd27a', 29, 86, 3, 8)
})

export const rack = (seed) => hd(`rack${seed}`, 24, 70, ({ r, ell, limb }) => {
  r('#161a28', 2, 2, 44, 136); r('#545c74', 2, 2, 44, 4); r('#2a2f42', 40, 6, 6, 132)
  for (let y = 10, i = 0; y < 128; y += 13, i++) { r('#3a4054', 6, y, 32, 11); r('#545c74', 6, y, 32, 2); for (let x = 9; x < 22; x += 3) r('#161a28', x, y + 4, 2, 5); r('#8b8fa4', 34, y + 4, 2, 4); ell(rnd(seed + i, 3) ? '#4a5a50' : '#5a5040', 28, y + 6, 1.6, 1.6) }
  limb('#d4a5a5', [[40, 20], [45, 60], [40, 110]], 0.8); limb('#8fd8ff', [[38, 40], [44, 90], [36, 134]], 0.8)
})

/* ───────── Premier plan : la table de chaque lieu ───────── */
export const table = (room) => hd(`table-${room}`, 66, 34, ({ r, ell, poly, limb }) => {
  const metal = room === 'arcade' || room === 'servers' || room === 'cyber'
  const [wood, light, dark] = metal ? ['#545c74', '#7b849c', '#2a2f42'] : ['#a67c5b', '#caa07a', '#6b4a32']
  r(dark, 14, 32, 7, 34); r(dark, 111, 32, 7, 34); r(dark, 20, 50, 92, 4)
  r(wood, 4, 22, 124, 9); r(light, 4, 22, 124, 3); r(dark, 4, 29, 124, 3)
  for (let x = 14; x < 118; x += 23) r('rgba(0,0,0,.18)', x, 26, 11, 1)
  if (room === 'townhall') {
    // guichet : tampon, dossiers et sonnette
    for (const [x, y, c] of [[14, 16, '#e8c372'], [16, 11, '#c4d5b2'], [13, 6, '#f0c2c2']]) { r(c, x, y, 26, 6); r('#fdf8f2', x + 3, y - 1, 18, 2) }
    r('#6b4a32', 62, 8, 8, 8); r('#8b4b52', 58, 15, 16, 7); ell('#eec76a', 100, 19, 9, 7); r('#c9a15a', 90, 20, 20, 3); ell('#eec76a', 100, 11, 2.5, 2.5)
  } else if (room === 'school') {
    r('#c4646a', 16, 15, 30, 7); r('#fdf8f2', 18, 17, 26, 3); r('#5d8aa8', 20, 8, 26, 7); r('#fdf8f2', 22, 10, 22, 3)
    poly('#fdf8f2', [[60, 21], [74, 17], [76, 21]]); poly('#fdf8f2', [[76, 21], [78, 17], [92, 21]]); limb('#e8a33c', [[98, 20], [116, 15]], 1.2); ell('#c4646a', 116, 15, 2, 2)
  } else {
    // ordinateur portable, tasse et carnet
    poly('#9aa3b8', [[44, 2], [86, 2], [88, 20], [42, 20]]); r('#c9d0e0', 46, 4, 38, 2); ell('#fdf8f2', 65, 11, 3, 3); r('#c9d0e0', 36, 19, 58, 4)
    r('#f4ece2', 104, 9, 12, 13); r('#c4646a', 104, 13, 12, 4); r('#f4ece2', 116, 12, 4, 2); r('#f4ece2', 118, 14, 2, 4); r('#f4ece2', 116, 17, 4, 2)
    r(room === 'servers' || room === 'cyber' ? '#9cf0b8' : '#e8c372', 12, 17, 24, 5); r('#fdf8f2', 14, 15, 20, 2)
  }
})
