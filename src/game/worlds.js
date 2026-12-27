// Un monde par étape : son sol, ses objets et ses lumières. Zone i = STEP de large, centrée sur le bâtiment.
import { STEP } from './draw'
import { sprite } from './sprites'
import { drawText } from './font'
import { glow } from './light'

const centre = (i) => i * STEP + 46
const INK = '#24151c'

/* ───────── Objets (dessinés une fois puis réutilisés) ───────── */
const tree = (leaf, light, fruit) => sprite(`tree-${leaf}`, 76, 96, (r) => {
  r('#6b4a32', 34, 50, 9, 46); r('#8a6248', 34, 50, 3, 46); r('#6b4a32', 26, 58, 9, 4); r('#6b4a32', 43, 54, 9, 4)
  for (const [x, y, w, h] of [[8, 24, 60, 30], [16, 12, 44, 16], [26, 4, 26, 10], [4, 34, 18, 16], [54, 32, 18, 18], [18, 50, 40, 8]]) r(leaf, x, y, w, h)
  for (let i = 0; i < 46; i++) r(light, 10 + ((i * 23) % 56), 8 + ((i * 17) % 42), 4, 2)
  if (fruit) for (let i = 0; i < 9; i++) r(fruit, 12 + ((i * 29) % 52), 24 + ((i * 13) % 28), 3, 4)
})

const banana = () => sprite('banana', 46, 56, (r) => {
  r('#7f9c62', 21, 24, 4, 32)
  for (const [dir, rise, len] of [[-1, 18, 20], [1, 18, 20], [-1, 6, 18], [1, 4, 19], [-1, 24, 10], [1, 24, 11]]) for (let i = 0; i < len; i++) {
    const y = Math.round(28 - Math.sin((i / len) * 2.2) * rise)
    r('#55693f', 22 + dir * i, y, 1, 7); r('#7f9c62', 22 + dir * i, y, 1, 3); r('#a7c285', 22 + dir * i, y + 3, 1, 1)
  }
})

const house = (wall, roof) => sprite(`house${wall}`, 70, 60, (r) => {
  r(wall, 6, 24, 58, 36); r('rgba(0,0,0,.14)', 54, 24, 10, 36)
  for (let k = 0; k < 5; k++) r(roof, 2 + k * 4, 22 - k * 3, 66 - k * 8, 3)
  for (let x = 6; x < 64; x += 5) r('rgba(0,0,0,.2)', x, 12, 1, 12)
  r('#6b3f38', 14, 36, 12, 24); r('#8a564a', 16, 38, 8, 22); r('#f7ede0', 36, 36, 16, 12); r('#6f8fa8', 38, 38, 12, 8); r('#f7ede0', 43, 38, 2, 8)
})

const laundry = () => sprite('laundry', 56, 46, (r) => {
  r('#8a6248', 2, 4, 3, 42); r('#8a6248', 51, 4, 3, 42); r('#e8ddd2', 4, 8, 48, 1)
  for (const [x, c, w, h] of [[8, '#e0a6aa', 10, 16], [20, '#e8c372', 8, 12], [31, '#9caf88', 9, 19], [42, '#f4ece2', 7, 13]]) { r(c, x, 9, w, h); r('rgba(0,0,0,.18)', x + w - 2, 9, 2, h) }
})

const wall = (w, color, cap) => sprite(`wall${w}${color}`, w, 36, (r) => {
  r(color, 1, 8, w - 2, 28); r(cap, 1, 5, w - 2, 4)
  for (let x = 1; x < w - 1; x += 18) { r(cap, x, 2, 5, 34); r('rgba(255,255,255,.25)', x, 2, 1, 34) }
})

const bench = () => sprite('bench', 34, 20, (r) => {
  r('#a67c5b', 2, 2, 30, 4); r('#8a6248', 2, 9, 30, 4); r('#3a2a30', 5, 6, 3, 14); r('#3a2a30', 26, 6, 3, 14)
})

const pupil = (shirt, hop) => sprite(`pupil${shirt}${hop}`, 16, 30, (r) => {
  r('#94603f', 4, 2, 8, 9); r(INK, 4, 1, 8, 4); r(shirt, 3, 11, 10, 10); r('#94603f', 1, 12 - hop * 4, 2, 7); r('#94603f', 13, 12, 2, 7)
  r('#453d5e', 4, 21, 3, 8 - hop); r('#453d5e', 9, 21, 3, 8 - hop); r('#f4ece2', 3, 28 - hop, 5, 2); r('#f4ece2', 8, 28 - hop, 5, 2)
})

const block = (w, h, face, side, name) => sprite(`bloc${name}`, w, h, (r) => {
  r(face, 1, 6, w - 10, h - 6); r(side, w - 9, 8, 8, h - 8); r(side, 1, 2, w - 2, 5)
  for (let y = 16; y < h - 12; y += 14) for (let x = 7; x < w - 18; x += 12) { r('#f7ede0', x - 1, y - 1, 9, 10); r('#6f8fa8', x, y, 7, 8); r('#a9c8d8', x, y, 2, 6) }
})

const tower = (h, face, light) => sprite(`tower${h}`, 42, h, (r) => {
  r(face, 2, 8, 38, h - 8); r(light, 2, 8, 3, h - 8); r(light, 8, 3, 26, 5)
  for (let y = 14; y < h - 4; y += 9) { r('#a9c8d8', 7, y, 29, 5); r('#d7ebf2', 7, y, 9, 2); for (let x = 15; x < 34; x += 8) r(face, x, y, 1, 5) }
})

const car = (body) => sprite(`car${body}`, 56, 28, (r) => {
  r(body, 2, 11, 52, 10); r(body, 12, 3, 28, 9); r('#bfe0ea', 15, 5, 10, 7); r('#bfe0ea', 28, 5, 9, 7); r('#fff0c4', 51, 13, 3, 3)
  for (const x of [8, 38]) { r('#1b141c', x, 17, 10, 10); r('#9a8a94', x + 3, 20, 4, 4) }
})

const planter = () => sprite('planter', 24, 28, (r) => {
  r('#8b7b86', 3, 18, 18, 10); r('#a99aa4', 2, 16, 20, 3); r('#55693f', 5, 4, 14, 13); r('#7f9c62', 8, 1, 8, 8); r('#a7c285', 7, 6, 3, 2); r('#a7c285', 13, 3, 3, 2)
})

const crates = () => sprite('crates', 34, 30, (r) => {
  for (const [x, y] of [[1, 16], [17, 16], [9, 2]]) { r('#a67c5b', x, y + 4, 15, 10); r('#6b4a32', x, y + 8, 15, 2) }
  for (let i = 0; i < 5; i++) { r(['#c4646a', '#e8c372', '#7f9c62'][i % 3], 10 + i * 3, 3, 3, 3); r(['#e8c372', '#d98a45'][i % 2], 2 + i * 3, 17, 3, 3) }
})

const parasol = (c) => sprite(`parasol${c}`, 46, 52, (r) => {
  r('#8a6248', 22, 12, 2, 40)
  for (let k = 0; k < 6; k++) r(c, 23 - (k * 4 + 3), 2 + k * 2, (k * 4 + 3) * 2, 2)
  for (let i = 0; i < 6; i++) r(i % 2 ? '#fdf1e4' : c, 1 + i * 8, 14, 7, 4)
  r('#94603f', 27, 24, 8, 8); r('#c4646a', 26, 20, 10, 5); r('#e8c372', 25, 32, 12, 10); r('#a67c5b', 2, 40, 40, 4); for (let i = 0; i < 6; i++) r(i % 2 ? '#e8c372' : '#c4646a', 3 + i * 6, 35, 5, 5)
})

const desk = (screen) => sprite(`desk${screen}`, 36, 34, (r) => {
  r('#3a2a30', 8, 6, 18, 13); r(screen, 10, 8, 14, 9); r('#fdf8f2', 12, 10, 8, 1); r('#fdf8f2', 12, 13, 10, 1); r('#8b7b86', 6, 19, 22, 3)
  r('#a67c5b', 1, 22, 34, 4); r('#6b4a32', 4, 26, 3, 8); r('#6b4a32', 29, 26, 3, 8); r('#f4ece2', 29, 17, 4, 5)
})

const notes = () => sprite('notes', 44, 62, (r) => {
  r('#6b4a40', 6, 36, 3, 26); r('#6b4a40', 35, 36, 3, 26); r('#f7ede0', 2, 4, 40, 34)
  for (let i = 0; i < 8; i++) r(['#e8c372', '#e0a6aa', '#9caf88', '#a9c8d8'][i % 4], 6 + (i % 4) * 9, 8 + Math.floor(i / 4) * 12 + (i % 3), 7, 8)
})

const shop = (face, awning, name) => sprite(`shop${name}`, 66, 92, (r) => {
  r(face, 2, 6, 62, 86); r('rgba(255,255,255,.12)', 2, 6, 3, 86); r(INK, 10, 16, 46, 16); r('#141228', 10, 50, 46, 42)
  for (let i = 0; i < 8; i++) r(i % 2 ? awning : '#2b2038', 6 + i * 7, 40, 7, 9)
  r('#4d3a70', 16, 58, 14, 28); r('#4d3a70', 36, 58, 14, 28); r('#8fd8ff', 19, 62, 8, 7); r('#ff9ac2', 39, 62, 8, 7)
})

const antenna = () => sprite('antenna', 38, 170, (r) => {
  for (let y = 10; y < 170; y++) { const half = 3 + Math.floor((y - 10) / 14); r('#8b8fa4', 19 - half, y); r('#8b8fa4', 19 + half, y); if (y % 14 === 0) r('#8b8fa4', 19 - half, y, half * 2, 1); else r('#6b6f86', 19 - half + ((y * 2 * half) / 14 % (half * 2) | 0), y) }
  r('#8b8fa4', 18, 2, 2, 10); r('#e8ddd2', 4, 34, 6, 12); r('#e8ddd2', 28, 48, 6, 12)
})

const cooler = () => sprite('cooler', 32, 32, (r) => {
  r('#5b637d', 1, 2, 30, 30); r('#7b849c', 1, 2, 30, 3); r('#1c1f2c', 5, 8, 22, 20)
})

const solar = () => sprite('solar', 44, 30, (r) => {
  r('#8b8fa4', 20, 16, 3, 14); for (let k = 0; k < 8; k++) { r('#2f4a7a', 2 + k, 2 + k * 2, 34, 2); for (let x = 8; x < 34; x += 9) r('#8fb0e0', x + k, 2 + k * 2, 1, 2) }
})

const lantern = () => sprite('lantern', 14, 46, (r) => {
  r('#3a2a30', 6, 12, 2, 34); r('#3a2a30', 3, 2, 8, 3); r('#ffd9a0', 4, 5, 6, 8); r('#3a2a30', 3, 13, 8, 2)
})

const boat = () => sprite('boat', 58, 24, (r) => {
  r('#4a2f2a', 2, 12, 54, 5); r('#4a2f2a', 8, 17, 42, 4); r('#c4646a', 8, 14, 42, 2); r('#e8c372', 2, 10, 6, 3); r('#e8c372', 50, 10, 6, 3); r('#9caf88', 20, 7, 16, 5)
})

/* ───────── Placement ───────── */
const put = (ctx, img, x, ground, lift = 0) => ctx.drawImage(img, Math.round(x - img.width / 2), ground - img.height - lift + 1)
const label = (ctx, text, x, y, bg, fg) => {
  const half = text.length * 3 + 3
  ctx.fillStyle = INK; ctx.fillRect(Math.round(x) - half - 1, y - 3, half * 2 + 2, 13)
  ctx.fillStyle = bg; ctx.fillRect(Math.round(x) - half, y - 2, half * 2, 11)
  drawText(ctx, text, x, y, fg)
}
const rect = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
const bunting = (ctx, x, y, width, tick) => {
  for (let i = 0; i <= width; i += 2) rect(ctx, INK, x + i, y + Math.sin((i / width) * Math.PI) * 9, 2, 1)
  for (let i = 6, k = 0; i < width - 4; i += 11, k++) {
    const top = y + Math.sin((i / width) * Math.PI) * 9 + 1
    const color = ['#c4646a', '#e8c372', '#9caf88', '#fdf1e4'][k % 4]
    for (let j = 0; j < 4; j++) rect(ctx, color, x + i + j + Math.round(Math.sin((tick + k * 9) / 20)) * (j > 1), top + j * 2, 7 - j * 2, 2)
  }
}

const PROPS = [
  // 0 · le quartier
  (ctx, c, g) => {
    put(ctx, house('#d9a58a', '#8b4b52'), c - 112, g); put(ctx, house('#9fb4a0', '#7a6a72'), c - 52, g); put(ctx, house('#e6cf9a', '#a85f5c'), c + 112, g)
    put(ctx, banana(), c - 146, g); put(ctx, laundry(), c + 60, g); put(ctx, banana(), c + 146, g)
  },
  // 1 · la cour du lycée
  (ctx, c, g, tick) => {
    put(ctx, wall(150, '#e8cdb4', '#a85f5c'), c - 75, g); put(ctx, wall(150, '#e8cdb4', '#a85f5c'), c + 75, g)
    put(ctx, tree('#55693f', '#7f9c62', '#e8a33c'), c - 104, g); put(ctx, bench(), c - 104, g)
    const jump = Math.abs(Math.sin(tick / 16))
    put(ctx, pupil('#f4ece2', 0), c + 84, g); put(ctx, pupil('#a9c8d8', Math.floor(tick / 32) % 2), c + 128, g)
    const bx = c + 106 + Math.sin(tick / 32) * 15, by = g - 16 - jump * 26
    rect(ctx, INK, bx - 4, by - 3, 8, 6); rect(ctx, '#f4ece2', bx - 3, by - 2, 6, 4); rect(ctx, '#c4646a', bx - 1, by - 1, 2, 2)
  },
  // 2 · le campus
  (ctx, c, g) => {
    put(ctx, block(92, 84, '#d8c8b4', '#a89684', 'amphi'), c - 100, g); label(ctx, 'AMPHI', c - 104, g - 96, '#fdf1e4', INK)
    put(ctx, tree('#4f7a52', '#80a873'), c + 112, g); put(ctx, tree('#55693f', '#8fae6c'), c - 140, g); put(ctx, bench(), c + 108, g); put(ctx, pupil('#e8c372', 0), c - 96, g); put(ctx, pupil('#e0a6aa', 0), c - 78, g)
  },
  // 3 · le quartier d'affaires
  (ctx, c, g) => {
    put(ctx, tower(150, '#546a8c', '#8aa0c0'), c - 120, g); put(ctx, tower(112, '#6b5a7e', '#9b8aae'), c - 76, g); put(ctx, tower(128, '#4a7282', '#80a8b6'), c + 68, g); put(ctx, tower(96, '#7a6472', '#a892a0'), c + 112, g)
    put(ctx, car('#c4646a'), c - 100, g); put(ctx, planter(), c - 58, g); put(ctx, planter(), c + 60, g); put(ctx, car('#e8ddd2'), c + 118, g)
  },
  // 4 · le marché devant la mairie
  (ctx, c, g, tick) => {
    put(ctx, parasol('#c4646a'), c - 126, g); put(ctx, parasol('#e8c372'), c - 84, g); put(ctx, parasol('#7f9c62'), c + 90, g); put(ctx, parasol('#a9668a'), c + 132, g)
    put(ctx, crates(), c - 58, g); put(ctx, crates(), c + 60, g)
    bunting(ctx, c - 148, g - 92, 76, tick); bunting(ctx, c + 72, g - 92, 76, tick); label(ctx, 'MARCHÉ', c + 112, g - 70, '#e8c372', INK)
  },
  // 5 · l'espace de travail
  (ctx, c, g) => {
    put(ctx, wall(146, '#b98d74', '#8a564a'), c - 76, g); put(ctx, wall(146, '#b98d74', '#8a564a'), c + 76, g)
    put(ctx, notes(), c - 122, g); put(ctx, planter(), c - 92, g); put(ctx, desk('#6fa8c8'), c - 66, g); put(ctx, desk('#7f9c62'), c + 88, g); put(ctx, desk('#a9668a'), c + 128, g); put(ctx, planter(), c + 62, g)
    for (const x of [c - 148, c + 146]) rect(ctx, '#3a2a30', x, g - 102, 3, 102)
    for (let i = 0; i <= 294; i += 3) rect(ctx, '#3a2a30', c - 148 + i, g - 102 + Math.abs(Math.sin((i / 294) * Math.PI * 3)) * 9, 3, 1)
  },
  // 6 · la rue des néons
  (ctx, c, g) => {
    put(ctx, shop('#3d2a56', '#ff9ac2', 'a'), c - 112, g); put(ctx, shop('#2a3656', '#8fd8ff', 'b'), c - 56, g); put(ctx, shop('#4a2a48', '#ffd27a', 'c'), c + 72, g); put(ctx, shop('#2a4650', '#9cf0b8', 'd'), c + 128, g)
  },
  // 7 · la salle des machines
  (ctx, c, g, tick) => {
    put(ctx, antenna(), c - 116, g); put(ctx, solar(), c - 74, g); put(ctx, solar(), c + 134, g)
    for (const dx of [72, 102]) {
      put(ctx, cooler(), c + dx, g)
      const a = tick / 4 + dx
      for (let k = 0; k < 4; k++) for (let d = 2; d < 9; d++) rect(ctx, '#9aa3b8', c + dx + Math.cos(a + (k * Math.PI) / 2) * d - 1, g - 14 + Math.sin(a + (k * Math.PI) / 2) * d, 2, 2)
    }
    put(ctx, cooler(), c - 140, g)
    for (let x = c - 150; x < c + 150; x += 10) rect(ctx, '#6b6f86', x, g - 22, 1, 22)
    for (const y of [g - 22, g - 12]) rect(ctx, '#6b6f86', c - 150, y, 300, 1)
    rect(ctx, '#1c1f2c', c - 150, g - 3, 300, 2)
  },
  // 8 · le quai du Wouri
  (ctx, c, g, tick) => {
    put(ctx, boat(), c - 100, g, 8 + Math.round(Math.sin(tick / 28))); put(ctx, boat(), c + 112, g, 9 + Math.round(Math.sin(tick / 33 + 2)))
    for (let x = c - 150; x <= c + 148; x += 27) rect(ctx, '#8a6248', x, g - 16, 3, 16)
    rect(ctx, '#a67c5b', c - 150, g - 17, 301, 3)
    put(ctx, lantern(), c - 134, g); put(ctx, lantern(), c - 56, g); put(ctx, lantern(), c + 60, g); put(ctx, lantern(), c + 140, g); put(ctx, bench(), c + 92, g)
    label(ctx, 'WOURI', c - 96, g - 44, '#fdf1e4', INK)
  },
]

const visible = (w, cam, fn) => {
  for (let i = 0; i < PROPS.length; i++) {
    const c = centre(i) - cam
    if (c > -200 && c < w + 200) fn(i, c)
  }
}

export function drawWorlds(ctx, w, ground, cam, tick) {
  visible(w, cam, (i, c) => PROPS[i](ctx, Math.round(c), ground, tick))
}

/* ───────── Sols : [bordure, reflet, terre, détail, motif] ───────── */
const FLOORS = [
  ['#9caf88', '#c2d3a8', '#4b2f33', '#6a4448', 'stones'], // quartier
  ['#c07a52', '#dd9a6c', '#8a4a38', '#a86048', 'stones'], // latérite de la cour
  ['#9caf88', '#c2d3a8', '#cdbba6', '#a8968a', 'tiles'], // allée du campus
  ['#a9a3b4', '#cfcad8', '#5d586c', '#777288', 'tiles'], // trottoir des affaires
  ['#d09a62', '#e8bd84', '#9a623e', '#b87c50', 'stones'], // marché
  ['#b98458', '#d8a878', '#80543a', '#5e3c2c', 'planks'], // terrasse en bois
  ['#ff7ab0', '#ffb3d2', '#231c36', '#372b52', 'tiles'], // rue des néons
  ['#7b849c', '#aab3cc', '#2a2e40', '#454b64', 'grid'], // caillebotis
  ['#a67c5b', '#caa07a', '#6b4a32', '#4a3020', 'planks'], // ponton
]

export function drawFloor(ctx, w, h, ground, cam) {
  for (let i = -1; i <= PROPS.length; i++) {
    const left = Math.round(centre(i) - STEP / 2 - cam)
    if (left > w || left + STEP < 0) continue
    const [edge, shine, soil, detail, kind] = FLOORS[Math.min(FLOORS.length - 1, Math.max(0, i))]
    rect(ctx, soil, left, ground, STEP, h - ground)
    rect(ctx, edge, left, ground, STEP, 5); rect(ctx, shine, left, ground, STEP, 1); rect(ctx, 'rgba(0,0,0,.3)', left, ground + 5, STEP, 2)
    for (let y = ground + 11, row = 0; y < h; y += 9, row++) {
      if (kind === 'planks') { rect(ctx, detail, left, y, STEP, 1); for (let x = (row % 2) * 17; x < STEP; x += 34) rect(ctx, detail, left + x, y - 8, 1, 8) }
      else if (kind === 'tiles') { rect(ctx, detail, left, y, STEP, 1); for (let x = (row % 2) * 10; x < STEP; x += 20) rect(ctx, detail, left + x, y - 8, 1, 8) }
      else if (kind === 'grid') { for (let x = 0; x < STEP; x += 6) rect(ctx, detail, left + x, y - 6, 3, 5) }
      else for (let x = (row * 13) % 23; x < STEP - 6; x += 23) { rect(ctx, detail, left + x, y - 4 + ((x * 7) % 3), 5, 3) }
    }
    if (i === 0) for (let x = 6; x < STEP; x += 24) { rect(ctx, '#9caf88', left + x, ground - 3, 1, 3); rect(ctx, '#9caf88', left + x + 2, ground - 2, 1, 2); if (x % 72 === 6) { rect(ctx, INK, left + x + 9, ground - 6, 1, 6); rect(ctx, '#f0c2c2', left + x + 8, ground - 8, 3, 3) } }
  }
}

/* ───────── Lumières des mondes, ajoutées après le voile du soir ───────── */
const NEON = [[-112, 'GAMES', '#ff9ac2', '255,110,170'], [-56, 'SNAKE', '#8fd8ff', '110,190,255'], [72, 'PONG', '#ffd27a', '255,190,90'], [128, 'PLAY', '#9cf0b8', '110,240,160']]

export function lightWorlds(ctx, w, ground, cam, night, tick) {
  visible(w, cam, (i, c) => {
    const at = (dx, up, rx, ry, rgb, a) => glow(ctx, c + dx, ground - up, rx, ry, rgb, a)
    if (i === 6) for (const [dx, text, color, rgb] of NEON) {
      const flicker = (Math.floor(tick / 7) + dx) % 41 === 0 ? 0.35 : 1
      at(dx, 68, 34, 20, rgb, 0.55 * flicker); at(dx, -3, 30, 7, rgb, 0.5 * flicker)
      drawText(ctx, text, c + dx, ground - 71, flicker < 1 ? '#8a7a94' : color)
    }
    if (i === 7) { if (Math.floor(tick / 40) % 2) { rect(ctx, '#ff5a50', c - 118, ground - 171, 4, 4); at(-116, 169, 16, 16, '255,90,80', 0.8) } for (const dx of [72, 102]) at(dx, 14, 22, 18, '110,190,255', 0.3 * night) }
    if (!night) return
    if (i === 0) for (const dx of [-112, -52, 112]) at(dx + 9, 18, 16, 14, '255,200,110', 0.7 * night)
    if (i === 3) for (const dx of [-120, -76, 68, 112]) for (let k = 0; k < 4; k++) rect(ctx, `rgba(255,214,130,${(0.85 * night).toFixed(2)})`, c + dx - 14 + ((k * 11) % 24), ground - 80 + k * 18, 6, 4)
    if (i === 4) for (const dx of [-126, -84, 90, 132]) at(dx, 34, 22, 20, '255,190,100', 0.55 * night)
    if (i === 5) for (let k = 0; k <= 12; k++) { const x = -148 + k * 24.5, up = 100 - Math.abs(Math.sin((k / 12) * Math.PI * 3)) * 9; rect(ctx, '#fff0c4', c + x, ground - up, 2, 3); at(x, up - 1, 7, 7, '255,210,130', 0.85 * night) }
    if (i === 8) for (const dx of [-134, -56, 60, 140]) { at(dx, 37, 24, 24, '255,200,110', 0.8 * night); at(dx, -3, 26, 6, '255,190,100', 0.5 * night) }
  })
}
