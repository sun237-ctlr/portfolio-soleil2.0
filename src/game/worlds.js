// Un monde par étape : son sol, ses objets et ses lumières. Zone i = STEP de large, centrée sur le bâtiment.
import { STEP } from './draw'
import { antenna, banana, bench, block, boat, car, cooler, crates, desk, house, lantern, laundry, notes, parasol, planter, shop, solar, tower, tree, wall } from './props'
import { drawText } from './font'
import { butterflies, flutter, grill, hens, leaves, sleepyCat, smoke, strayDog, sway } from './ambiance'
import { rim } from './tint'
import { floorTile } from './backdrop'
import { place, still } from './human'
import { PUPILS, VENDORS } from './cast'
import { glow } from './light'

const centre = (i) => i * STEP + 46
const INK = '#24151c'

/* ───────── Placement ───────── */
// les objets sont peints au double, puis posés à leur taille de jeu avec une petite ombre
const put = (ctx, img, x, ground, lift = 0) => {
  const w = img.width / 2, h = img.height / 2
  if (!lift) { ctx.fillStyle = 'rgba(20,10,20,.22)'; ctx.fillRect(Math.round(x - w * 0.4), ground - 1, Math.round(w * 0.8), 2) }
  ctx.drawImage(rim(img), Math.round(x - w / 2), ground - h - lift + 1, w, h)
}
const shadow = (ctx, x, ground, rx) => { ctx.fillStyle = 'rgba(20,10,20,.22)'; ctx.beginPath(); ctx.ellipse(x, ground, rx, 1.6, 0, 0, Math.PI * 2); ctx.fill() }
// un élève ; quand il saute, les bras montent
const pupil = (ctx, shirt, hop, x, ground) => {
  shadow(ctx, x, ground, 6)
  place(ctx, still(`pupil${shirt}${hop}`, PUPILS[shirt], { t: 0, smile: true, ...(hop ? { armL: 'up', armR: 'up' } : {}) }), x, ground + 0.5 - hop * 4, { size: 0.58, flip: hop === 0 && shirt === '#e0a6aa' })
}
// la vendeuse se tient derrière son étal
const stall = (ctx, color, k, x, ground) => {
  place(ctx, still(`vendor${k}`, VENDORS[k], { t: 0, smile: true, armR: k % 2 ? 'hold' : 'wave' }), x + 9, ground, { size: 0.6, flip: k > 1 })
  put(ctx, parasol(color), x, ground)
}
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
  (ctx, c, g, tick) => {
    put(ctx, house('#d9a58a', '#8b4b52'), c - 112, g); put(ctx, house('#9fb4a0', '#7a6a72'), c - 52, g); put(ctx, house('#e6cf9a', '#a85f5c'), c + 112, g)
    sway(ctx, banana(), c - 146, g, tick, 2.5); flutter(ctx, laundry(), c + 60, g, tick); sway(ctx, banana(), c + 146, g, tick, 2.5, 2)
    smoke(ctx, c - 92, g - 56, tick, 34)
    hens(ctx, c - 30, g, tick); strayDog(ctx, c + 92, g, tick)
  },
  // 1 · la cour du lycée
  (ctx, c, g, tick) => {
    put(ctx, wall(150, '#e8cdb4', '#a85f5c'), c - 75, g); put(ctx, wall(150, '#e8cdb4', '#a85f5c'), c + 75, g)
    sway(ctx, tree('#55693f', '#7f9c62', '#e8a33c'), c - 104, g, tick, 2.5); put(ctx, bench(), c - 104, g)
    sleepyCat(ctx, c + 116, g - 33, tick); leaves(ctx, c - 104, g, tick); butterflies(ctx, c - 60, g, tick)
    const jump = Math.abs(Math.sin(tick / 16))
    pupil(ctx, '#f4ece2', 0, c + 84, g); pupil(ctx, '#a9c8d8', Math.floor(tick / 32) % 2, c + 128, g)
    const bx = c + 106 + Math.sin(tick / 32) * 15, by = g - 16 - jump * 26
    rect(ctx, INK, bx - 4, by - 3, 8, 6); rect(ctx, '#f4ece2', bx - 3, by - 2, 6, 4); rect(ctx, '#c4646a', bx - 1, by - 1, 2, 2)
  },
  // 2 · le campus
  (ctx, c, g, tick) => {
    put(ctx, block(92, 84, '#d8c8b4', '#a89684', 'amphi'), c - 100, g); label(ctx, 'AMPHI', c - 104, g - 96, '#fdf1e4', INK)
    sway(ctx, tree('#4f7a52', '#80a873'), c + 112, g, tick, 2.5, 1); sway(ctx, tree('#55693f', '#8fae6c'), c - 140, g, tick, 2.5, 3);
    leaves(ctx, c + 112, g, tick, '#80a873'); butterflies(ctx, c + 90, g, tick)
    put(ctx, bench(), c + 108, g); pupil(ctx, '#e8c372', 0, c - 96, g); pupil(ctx, '#e0a6aa', 0, c - 78, g)
  },
  // 3 · le quartier d'affaires
  (ctx, c, g) => {
    put(ctx, tower(150, '#546a8c', '#8aa0c0'), c - 120, g); put(ctx, tower(112, '#6b5a7e', '#9b8aae'), c - 76, g); put(ctx, tower(128, '#4a7282', '#80a8b6'), c + 68, g); put(ctx, tower(96, '#7a6472', '#a892a0'), c + 112, g)
    put(ctx, car('#c4646a'), c - 100, g); put(ctx, planter(), c - 58, g); put(ctx, planter(), c + 60, g); put(ctx, car('#e8ddd2'), c + 118, g)
  },
  // 4 · le marché devant la mairie
  (ctx, c, g, tick) => {
    stall(ctx, '#c4646a', 0, c - 126, g); stall(ctx, '#e8c372', 1, c - 84, g); stall(ctx, '#7f9c62', 2, c + 90, g); stall(ctx, '#a9668a', 3, c + 132, g)
    put(ctx, crates(), c - 58, g); put(ctx, crates(), c + 60, g); grill(ctx, c + 111, g, tick)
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
  // 8 · le jardin d'AYA
  (ctx, c, g, tick) => {
    sway(ctx, tree('#5a7a58', '#8fb088', '#f0a0b8'), c - 112, g, tick, 2.5, 1); sway(ctx, tree('#5a7a58', '#8fb088', '#f0a0b8'), c + 120, g, tick, 2.5, 3)
    put(ctx, bench(), c - 72, g); put(ctx, planter(), c + 62, g); put(ctx, planter(), c - 142, g); put(ctx, lantern(), c + 82, g)
    butterflies(ctx, c - 90, g, tick); butterflies(ctx, c + 80, g, tick + 70); leaves(ctx, c - 112, g, tick, '#f0a0b8')
    bunting(ctx, c - 148, g - 108, 76, tick); bunting(ctx, c + 72, g - 108, 76, tick)
    label(ctx, 'BIEN-ÊTRE', c - 108, g - 40, '#fdf8f2', INK)
  },
  // 9 · la terrasse des langues
  (ctx, c, g, tick) => {
    put(ctx, house('#c9b0d4', '#5d6b8a'), c - 116, g); stall(ctx, '#5d8aa8', 0, c + 92, g); stall(ctx, '#e8c372', 1, c + 134, g); put(ctx, bench(), c - 66, g); pupil(ctx, '#a9c8d8', 0, c - 72, g); pupil(ctx, '#e0a6aa', Math.floor(tick / 30) % 2, c + 104, g)
    for (const [k, [word, dx, up, bg]] of [['HALLO', -108, 92, '#fdf8f2'], ['DANKE', 110, 84, '#f5dfa6'], ['A1', -142, 66, '#c4d5b2'], ['A2', 74, 106, '#f0c2c2']].entries()) label(ctx, word, c + dx, g - up + Math.round(Math.sin(tick / 26 + k * 2) * 3), bg, INK)
    for (let i = 0; i < 4; i++) { const t = ((tick * 0.4 + i * 27) % 108) / 108, x = c + 62 + i * 9 + Math.sin(t * 7) * 5, y = g - 40 - t * 70; rect(ctx, INK, x, y, 3, 3); rect(ctx, INK, x + 2, y - 7, 1, 8); rect(ctx, INK, x + 2, y - 7, 3, 2) }
  },
  // 10 · le campus cyber
  (ctx, c, g, tick) => {
    put(ctx, block(70, 74, '#8fa4ac', '#5f767e', 'cyber'), c - 112, g); put(ctx, antenna(), c + 130, g); put(ctx, desk('#9cf0b8'), c + 76, g); put(ctx, cooler(), c + 104, g); put(ctx, planter(), c - 64, g)
    for (let x = c - 150; x < c + 150; x += 12) rect(ctx, '#4a5a68', x, g - 18, 1, 18)
    rect(ctx, '#4a5a68', c - 150, g - 18, 300, 1); rect(ctx, '#4a5a68', c - 150, g - 10, 300, 1)
    for (const dx of [-138, -90, 66, 126]) { rect(ctx, INK, c + dx - 1, g - 17, 8, 7); rect(ctx, '#eec76a', c + dx, g - 16, 6, 5); rect(ctx, '#c9d0e0', c + dx + 1, g - 20, 1, 4); rect(ctx, '#c9d0e0', c + dx + 4, g - 20, 1, 4); rect(ctx, '#c9d0e0', c + dx + 1, g - 20, 4, 1) }
    label(ctx, 'LICENCE', c - 112, g - 88, '#9cf0b8', INK)
    for (let i = 0; i < 8; i++) rect(ctx, 'rgba(156,240,184,.6)', c + 70 + i * 11, g - 112 + ((tick * 0.7 + i * 23) % 60), 2, 4)
  },
  // 11 · le quai du Wouri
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
  ['#e0a6aa', '#f4c8cc', '#8a5560', '#a87078', 'stones'], // jardin
  ['#e8c372', '#f7dfa0', '#6a5a48', '#8a765c', 'tiles'], // terrasse
  ['#6fd0a8', '#a8ecd0', '#1f3036', '#35505a', 'grid'], // campus cyber
  ['#a67c5b', '#caa07a', '#6b4a32', '#4a3020', 'planks'], // ponton
]

export function drawFloor(ctx, w, h, ground, cam) {
  for (let i = -1; i <= PROPS.length; i++) {
    const left = Math.round(centre(i) - STEP / 2 - cam)
    if (left > w || left + STEP < 0) continue
    const zone = Math.min(FLOORS.length - 1, Math.max(0, i))
    const tall = Math.min(56, h - ground)
    ctx.drawImage(floorTile(zone, STEP, FLOORS[zone]), 0, 0, STEP * 2, tall * 2, left, ground, STEP, tall)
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
    if (i === 8) for (const dx of [-142, 82]) at(dx, 37, 24, 24, '255,170,180', 0.7 * night)
    if (i === 9) for (const dx of [-107, 92, 134]) at(dx, 26, 24, 20, '255,200,110', 0.55 * night)
    if (i === 10) for (const dx of [-112, 76]) at(dx, 30, 30, 26, '110,240,180', 0.4 * night)
    if (i === 11) for (const dx of [-134, -56, 60, 140]) { at(dx, 37, 24, 24, '255,200,110', 0.8 * night); at(dx, -3, 26, 6, '255,190,100', 0.5 * night) }
  })
}
