// Les objets du décor, dessinés deux fois plus finement. Tailles données en pixels du jeu, peintes au double.
import { sprite } from './sprites'
import { tools } from './paint'

const INK = '#24151c'
const hd = (key, w, h, paint) => sprite(key, w * 2, h * 2, (raw) => paint(tools(raw)))
const rnd = (i, n) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return Math.floor((v - Math.floor(v)) * n) }

/* ───────── Végétation ───────── */
export const tree = (leaf, light, fruit) => hd(`tree-${leaf}`, 76, 96, ({ r, ell, limb }) => {
  // tronc, racines, écorce et branches
  limb('#6b4a32', [[77, 188], [76, 130], [78, 100]], 8); limb('#6b4a32', [[76, 140], [58, 118], [40, 100]], 4); limb('#6b4a32', [[78, 128], [98, 110], [114, 96]], 4)
  limb('#6b4a32', [[72, 176], [60, 190]], 4); limb('#6b4a32', [[82, 176], [96, 190]], 4)
  r('#8a6248', 70, 100, 5, 86); for (let y = 108; y < 184; y += 7) r('#4a3020', 72 + rnd(y, 9), y, 2, 5)
  // feuillage en trois épaisseurs : ombre, masse, lumière
  const blobs = [[40, 74, 30, 24], [112, 70, 32, 26], [76, 46, 42, 34], [50, 46, 30, 26], [104, 42, 30, 24], [76, 24, 28, 19], [28, 88, 18, 15], [124, 88, 19, 15], [76, 84, 40, 24]]
  for (const [x, y, rx, ry] of blobs) ell('#33452f', x + 2, y + 4, rx, ry)
  for (const [x, y, rx, ry] of blobs) ell(leaf, x, y, rx - 1, ry - 2)
  for (const [x, y, rx, ry] of blobs) ell(light, x - rx * 0.22, y - ry * 0.34, rx * 0.5, ry * 0.36)
  for (let i = 0; i < 230; i++) {
    const [x, y, rx, ry] = blobs[i % blobs.length]
    const lx = x - rx + 6 + rnd(i * 17, rx * 2 - 12), ly = y - ry + 6 + rnd(i * 31 + 7, ry * 2 - 12)
    if (((lx - x) / rx) ** 2 + ((ly - y) / ry) ** 2 > 0.8) continue
    const c = i % 3 === 0 ? '#33452f' : ly < y ? light : leaf
    r(c, lx, ly, 4, 2); r(c, lx + 1, ly - 1, 2, 4)
  }
  // des centaines de petites feuilles, plus claires vers le haut
  for (let i = 0; i < 520; i++) {
    const [x, y, rx, ry] = blobs[i % blobs.length]
    const a = rnd(i * 13, 628) / 100, d = Math.sqrt(rnd(i * 7 + 3, 100) / 100) * 1.04
    const lx = x + Math.cos(a) * d * rx, ly = y + Math.sin(a) * d * ry
    ell(ly < y - ry * 0.35 ? light : ly > y + ry * 0.3 ? '#33452f' : leaf, lx, ly, 3.4, 2.2)
  }
  if (fruit) for (let i = 0; i < 11; i++) { const x = 30 + rnd(i * 47, 94), y = 44 + rnd(i * 23 + 3, 52); limb('#33452f', [[x + 3, y - 3], [x + 3, y + 1]], 0.5); ell(fruit, x + 3, y + 4, 3.5, 5); ell('#ffe6ae', x + 2, y + 2, 1.2, 1.8) }
})

export const banana = () => hd('banana', 46, 56, ({ r, limb, poly }) => {
  limb('#7f9c62', [[46, 110], [45, 60], [47, 48]], 4); r('#a7c285', 43, 56, 2, 52); for (let y = 66; y < 108; y += 12) r('#55693f', 43, y, 8, 2)
  for (const [dir, rise, len, wide] of [[-1, 36, 40, 9], [1, 36, 40, 9], [-1, 12, 38, 10], [1, 8, 40, 10], [-1, 48, 20, 7], [1, 48, 22, 7]]) {
    const spine = []
    for (let i = 0; i <= 10; i++) { const t = i / 10; spine.push([46 + dir * len * t, 56 - Math.sin(t * 2.2) * rise]) }
    const up = spine.map(([x, y], i) => [x, y - wide * Math.sin((i / 10) * Math.PI)])
    const down = spine.map(([x, y], i) => [x, y + wide * Math.sin((i / 10) * Math.PI)]).reverse()
    poly('#55693f', [...spine, ...down]); poly('#7f9c62', [...up, ...[...spine].reverse()])
    limb('#a7c285', spine.slice(0, 9), 0.8)
    for (let i = 2; i < 9; i += 2) { const [x, y] = spine[i]; limb('#55693f', [[x, y], [x + dir * 6, y - wide * 0.7]], 0.6) }
  }
})

export const palm = () => hd('palm', 72, 110, ({ r, ell, limb }) => {
  const trunk = (y) => 68 + Math.sin((y - 60) / 68) * 10
  for (let y = 60; y < 219; y++) {
    const x = Math.round(trunk(y)), wide = 10 + (y > 200 ? (y - 200) / 3 : 0)
    r('#8a6248', x, y, wide, 1); r('#a67c5b', x, y, 3, 1); r('#5e3f36', x + wide - 3, y, 3, 1)
    if (y % 9 < 2) r('#5e3f36', x, y, wide, 1)
  }
  for (const [dir, rise, len] of [[-1, -4, 60], [1, -4, 60], [-1, 24, 66], [1, 24, 66], [-1, 46, 38], [1, 46, 38], [-1, 8, 52], [1, 12, 50]]) {
    const spine = []
    for (let i = 0; i <= 16; i++) { const t = i / 16; spine.push([73 + dir * len * t, 64 - Math.sin(t * Math.PI * 0.75) * rise + t * t * 28]) }
    for (let i = 1; i < 16; i++) {
      const [x, y] = spine[i], drop = 13 * (1 - i / 17) + 3
      limb('#55693f', [[x, y], [x + dir * 5, y + drop]], 1.3); limb('#7f9c62', [[x, y], [x + dir * 7, y - drop * 0.35 + 3]], 1.1)
    }
    limb('#a7c285', spine, 0.9)
  }
  for (const [x, y] of [[67, 70], [79, 72], [73, 77]]) { ell('#4a3020', x, y, 6.5, 6.5); ell('#8a6248', x - 1, y - 1, 4, 4); r('#c9a15a', x - 3, y - 3, 2, 2) }
})

export const planter = () => hd('planter', 24, 28, ({ r, ell, poly, limb }) => {
  for (const [x, y] of [[14, 14], [26, 4], [36, 12], [10, 24], [38, 24]]) { limb('#55693f', [[24, 34], [x, y]], 2); ell('#55693f', x, y + 4, 7, 9); ell('#7f9c62', x - 1, y + 3, 5, 7); r('#a7c285', x - 1, y - 2, 2, 12) }
  poly('#8b7b86', [[6, 36], [42, 36], [38, 56], [10, 56]]); r('#a99aa4', 4, 31, 40, 6); r('#c4b8c2', 4, 31, 40, 2); r('#6f606c', 34, 38, 5, 17); r('#a99aa4', 11, 39, 3, 14); r('#6f606c', 8, 46, 32, 2)
})

/* ───────── Maisons et immeubles ───────── */
const pane = (r, x, y, w, h) => {
  r('#f7ede0', x - 2, y - 2, w + 4, h + 4); r('#6f8fa8', x, y, w, h); r('#8fb0c4', x, y, w, h * 0.4)
  r('#d7ebf2', x + 2, y + 2, 2, h * 0.45); r('#d7ebf2', x + 5, y + 2, 1, h * 0.25)
  r('#f7ede0', x + Math.floor(w / 2) - 1, y, 2, h); r('#b59a88', x - 3, y + h + 2, w + 6, 2)
}

export const house = (wall, roof) => hd(`house${wall}`, 70, 60, ({ r, ell, poly }) => {
  r(wall, 12, 48, 116, 72); for (let i = 0; i < 50; i++) r('rgba(255,255,255,.22)', 14 + rnd(i * 13, 90), 52 + rnd(i * 29, 62), 3, 1)
  r('rgba(0,0,0,.16)', 108, 48, 20, 72); r('#8b7b86', 12, 112, 116, 8); r('#a99aa4', 12, 112, 116, 2)
  // toit en tôle ondulée, avec un peu de rouille
  poly(roof, [[3, 50], [137, 50], [110, 16], [30, 16]])
  for (let x = 8; x < 134; x += 6) { const top = x < 30 ? 50 - ((x - 3) * 34) / 27 : x > 110 ? 16 + ((x - 110) * 34) / 27 : 16; r('rgba(0,0,0,.2)', x, top, 2, 50 - top); r('rgba(255,255,255,.16)', x + 2, top, 1, 50 - top) }
  for (let i = 0; i < 8; i++) r('rgba(150,80,40,.5)', 34 + rnd(i * 41, 70), 22 + rnd(i * 17, 24), 3, 6)
  r('rgba(255,255,255,.3)', 30, 16, 80, 3); r('rgba(0,0,0,.25)', 12, 51, 116, 5)
  // porte
  r('#f7ede0', 26, 70, 28, 50); r('#6b3f38', 28, 72, 24, 48); r('#8a564a', 32, 76, 16, 18); r('#8a564a', 32, 98, 16, 18); ell('#e8c372', 47, 97, 2.5, 2.5); r('#a99aa4', 22, 117, 36, 3)
  // fenêtre à volets
  pane(r, 76, 74, 22, 22)
  for (const x of [66, 100]) { r('#7f9c62', x, 72, 8, 26); for (let y = 75; y < 96; y += 4) r('#55693f', x + 1, y, 6, 1) }
  r('#8a564a', 74, 100, 26, 6); for (let x = 76; x < 98; x += 6) { ell('#55693f', x + 1, 99, 4, 3); r('#f0c2c2', x, 95, 3, 3) }
})

export const wall = (w, color, cap) => hd(`wall${w}${color}`, w, 36, ({ r }) => {
  const W = w * 2
  r(color, 2, 16, W - 4, 56)
  for (let y = 24, row = 0; y < 68; y += 9, row++) { r('rgba(0,0,0,.14)', 2, y, W - 4, 1); for (let x = (row % 2) * 10 + 8; x < W - 6; x += 20) r('rgba(0,0,0,.14)', x, y - 8, 1, 8) }
  r(cap, 2, 10, W - 4, 8); r('rgba(255,255,255,.3)', 2, 10, W - 4, 2); r('rgba(0,0,0,.22)', 2, 18, W - 4, 3)
  for (let x = 2; x < W - 8; x += 36) {
    r(cap, x, 6, 10, 66); r('rgba(255,255,255,.3)', x, 6, 2, 66); r('rgba(0,0,0,.2)', x + 8, 6, 2, 66)
    r(cap, x - 1, 2, 12, 5); r('rgba(255,255,255,.35)', x - 1, 2, 12, 2)
  }
  r('rgba(0,0,0,.2)', 2, 66, W - 4, 6)
})

export const block = (w, h, face, side, name) => hd(`bloc${name}`, w, h, ({ r }) => {
  const W = w * 2, H = h * 2
  r(face, 2, 12, W - 20, H - 12); r(side, W - 18, 16, 16, H - 16); r(side, 2, 4, W - 4, 10); r('rgba(255,255,255,.3)', 2, 4, W - 4, 2); r('rgba(0,0,0,.2)', 2, 14, W - 20, 4)
  for (let y = 32; y < H - 24; y += 28) {
    r('rgba(0,0,0,.1)', 2, y + 21, W - 20, 3)
    for (let x = 14; x < W - 36; x += 24) pane(r, x, y, 14, 16)
    for (let k = y - 4; k < y + 20; k += 8) r('rgba(0,0,0,.18)', W - 14, k, 8, 5)
  }
  r(side, 2, H - 14, W - 20, 14); r('rgba(255,255,255,.25)', 2, H - 14, W - 20, 2)
})

export const tower = (h, face, light) => hd(`tower${h}`, 42, h, ({ r, poly }) => {
  const H = h * 2
  r(face, 4, 16, 76, H - 16); r(light, 4, 16, 6, H - 16); r('rgba(0,0,0,.18)', 66, 16, 14, H - 16)
  r(light, 16, 6, 52, 11); r('rgba(255,255,255,.35)', 16, 6, 52, 2); r(face, 40, 0, 3, 7)
  for (let y = 28; y < H - 26; y += 18) {
    r('#8fb4cc', 14, y, 58, 11); r('#c4dfe8', 14, y, 58, 3); r('#6f94b0', 14, y + 8, 58, 3)
    poly('#d7ebf2', [[20 + rnd(y, 30), y], [28 + rnd(y, 30), y], [22 + rnd(y, 30), y + 11], [16 + rnd(y, 30), y + 11]])
    for (let x = 28; x < 70; x += 14) r(face, x, y, 2, 11)
    r('rgba(255,255,255,.18)', 10, y + 12, 66, 1)
  }
  r('#2b2038', 24, H - 22, 36, 22); r('#8fb4cc', 27, H - 19, 14, 19); r('#8fb4cc', 43, H - 19, 14, 19); r('#d7ebf2', 29, H - 17, 3, 12); r(light, 18, H - 26, 48, 4)
})

export const shop = (face, awning, name) => hd(`shop${name}`, 66, 92, ({ r, ell }) => {
  r(face, 4, 12, 124, 172); r('rgba(255,255,255,.14)', 4, 12, 5, 172); r('rgba(0,0,0,.22)', 116, 12, 12, 172); r('rgba(255,255,255,.2)', 2, 10, 128, 4)
  for (let y = 22; y < 184; y += 9) for (let x = 10 + ((y / 9) % 2) * 9; x < 112; x += 18) r('rgba(0,0,0,.16)', x, y, 12, 1)
  r(INK, 20, 32, 92, 32); r(awning, 22, 34, 88, 1); r(awning, 22, 61, 88, 1)
  // vitrine et bornes d'arcade
  r('#141228', 18, 98, 96, 86); r('rgba(255,255,255,.07)', 22, 102, 14, 78)
  for (const [x, screen] of [[32, '#8fd8ff'], [72, '#ff9ac2']]) {
    r('#4d3a70', x, 116, 28, 58); r('#6a52a0', x, 116, 4, 58); r(awning, x + 2, 118, 24, 5)
    r(INK, x + 4, 126, 20, 18); r(screen, x + 6, 128, 16, 14); r('#fdf8f2', x + 8, 130, 4, 3); r('#141228', x + 12, 136, 8, 2)
    r('#2b2038', x + 2, 148, 24, 7); ell('#c4646a', x + 9, 150, 3, 3); ell('#e8c372', x + 18, 151, 2, 2)
  }
  for (let i = 0; i < 8; i++) { const c = i % 2 ? awning : '#2b2038'; r(c, 12 + i * 14, 80, 14, 16); ell(c, 19 + i * 14, 96, 7, 5) }
  r('rgba(0,0,0,.3)', 18, 102, 96, 4)
})

/* ───────── Rue ───────── */
export const laundry = () => hd('laundry', 56, 46, ({ r, poly, limb }) => {
  for (const x of [4, 102]) { r('#8a6248', x, 8, 6, 84); r('#a67c5b', x, 8, 2, 84) }
  limb('#e8ddd2', [[8, 17], [56, 21], [106, 17]], 0.6)
  for (const [x, c, w, h, kind] of [[16, '#e0a6aa', 20, 34, 'shirt'], [42, '#e8c372', 14, 24], [62, '#9caf88', 18, 38, 'dress'], [86, '#f4ece2', 13, 28]]) {
    if (kind === 'shirt') poly(c, [[x - 4, 22], [x + w + 4, 22], [x + w + 6, 32], [x + w, 33], [x + w - 1, 20 + h], [x + 1, 20 + h], [x, 33], [x - 6, 32]])
    else if (kind === 'dress') poly(c, [[x + 3, 21], [x + w - 3, 21], [x + w + 3, 20 + h], [x - 3, 20 + h]])
    else r(c, x, 20, w, h)
    r('rgba(0,0,0,.16)', x + w - 5, 24, 3, h - 6); r('rgba(255,255,255,.35)', x + 2, 24, 2, h - 10)
    r('#8a564a', x + 1, 16, 3, 7); r('#8a564a', x + w - 4, 16, 3, 7)
  }
})

export const bench = () => hd('bench', 34, 20, ({ r }) => {
  for (const x of [9, 53]) { r('#3a2a30', x, 8, 6, 32); r('#6b5a66', x, 8, 2, 32); r('#3a2a30', x - 3, 37, 12, 3) }
  for (const [y, h] of [[3, 5], [10, 5], [20, 7]]) { r('#a67c5b', 3, y, 62, h); r('#caa07a', 3, y, 62, 2); r('#8a6248', 3, y + h - 1, 62, 1); for (let x = 12; x < 60; x += 17) r('#8a6248', x + y, y + 3, 7, 1) }
  r('#8a6248', 3, 27, 62, 3)
})

const wheel = (t, cx, cy, radius) => {
  const g = t.r.ctx
  t.ell('#1b141c', cx, cy, radius, radius); t.ell('#3b323c', cx, cy, radius * 0.74, radius * 0.74); t.ell('#d6d0dc', cx, cy, radius * 0.62, radius * 0.62); t.ell('#8d8494', cx, cy, radius * 0.5, radius * 0.5)
  g.strokeStyle = '#e8e4ee'; g.lineWidth = radius * 0.13; g.lineCap = 'round'
  for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - 1.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * radius * 0.55, cy + Math.sin(a) * radius * 0.55); g.stroke() }
  t.ell('#f4f1f8', cx, cy, radius * 0.16, radius * 0.16)
}
const path = (g, fill, d) => { g.fillStyle = fill; g.fill(new Path2D(d)) }
const gloss = (g, y, h, top, bottom) => { const grad = g.createLinearGradient(0, y, 0, y + h); grad.addColorStop(0, top); grad.addColorStop(1, bottom); return grad }

export const car = (body) => hd(`car${body}`, 56, 28, (t) => {
  const g = t.r.ctx
  const shell = 'M5 27 Q8 22 20 21 L31 9 Q34 6 40 6 L66 6 Q73 6 77 10 L89 21 Q104 22 108 27 Q110 31 109 41 Q108 45 103 45 L8 45 Q3 44 3 39 Z'
  path(g, body, shell)
  path(g, gloss(g, 6, 40, 'rgba(255,255,255,.34)', 'rgba(20,8,30,.34)'), shell)
  const glass = gloss(g, 9, 13, '#e4f4fa', '#6f96b0')
  path(g, glass, 'M25 21 L34 11 Q36 9 39 9 L51 9 L51 21 Z'); path(g, glass, 'M55 9 L66 9 Q70 9 73 12 L83 21 L55 21 Z')
  path(g, 'rgba(255,255,255,.5)', 'M38 10 L44 10 L36 21 L31 21 Z'); path(g, 'rgba(255,255,255,.4)', 'M62 10 L66 10 L60 21 L57 21 Z')
  path(g, 'rgba(0,0,0,.25)', 'M52.5 23 h1.2 v18 h-1.2 Z'); path(g, 'rgba(255,255,255,.55)', 'M41 26 h8 v2 h-8 Z M68 26 h8 v2 h-8 Z'); path(g, 'rgba(255,255,255,.3)', 'M7 30 Q56 27 107 30 L107 31.4 Q56 28.6 7 31.4 Z')
  path(g, '#fff0c4', 'M103 26 Q108 27 108.5 33 L104 33 Z'); path(g, '#c4464f', 'M5 27 Q3 30 3.5 34 L8 34 L8 27 Z'); path(g, '#4a3f4a', 'M2 39 h12 v5 h-12 Z M99 39 h11 v5 h-11 Z')
  for (const x of [27, 85]) { t.ell('#241a26', x, 44, 13.5, 12.5); wheel(t, x, 44, 11) }
})

export const taxi = () => hd('taxi', 76, 36, (t) => {
  const { r, ell } = t
  const g = r.ctx
  const shell = 'M7 38 Q10 31 26 30 L40 13 Q43 9 50 9 L92 9 Q100 9 105 14 L122 30 Q141 31 145 37 Q148 42 147 53 Q146 58 140 58 L12 58 Q5 57 5 50 Z'
  path(g, '#eab83e', shell)
  path(g, gloss(g, 9, 50, 'rgba(255,250,210,.55)', 'rgba(110,50,0,.42)'), shell)
  const glass = gloss(g, 13, 18, '#e4f4fa', '#6f96b0')
  path(g, glass, 'M32 30 L43 16 Q45 13 49 13 L71 13 L71 30 Z'); path(g, glass, 'M75 13 L92 13 Q97 13 100 17 L113 30 L75 30 Z')
  ell('#76482f', 60, 23, 5.5, 6.5); ell(INK, 59, 18, 6.5, 4); path(g, '#453d5e', 'M50 30 Q52 26 60 27 Q68 26 68 30 Z')
  path(g, 'rgba(255,255,255,.45)', 'M47 14 L55 14 L42 30 L36 30 Z'); path(g, 'rgba(255,255,255,.35)', 'M84 14 L89 14 L81 30 L77 30 Z')
  r('rgba(0,0,0,.28)', 72, 33, 1.2, 21); r('rgba(0,0,0,.24)', 112, 34, 1.2, 14); r(INK, 62, 37, 8, 2); r(INK, 100, 37, 8, 2)
  for (let x = 10; x < 140; x += 10) { r(INK, x, 43, 5, 3.4); r('#fdf8f2', x + 5, 43, 5, 3.4) }
  path(g, '#fdf8f2', 'M63 9 Q63 2 68 2 L83 2 Q88 2 88 9 Z'); r(INK, 67, 4, 4, 4); r(INK, 73, 4, 4, 4); r(INK, 79, 4, 4, 4)
  path(g, '#fff0c4', 'M140 36 Q146 38 146.5 46 L140 45 Z'); path(g, '#c4464f', 'M7 38 Q5 42 5.5 47 L11 47 L11 38 Z'); path(g, '#4a3f4a', 'M4 52 h15 v5.5 h-15 Z M134 52 h14 v5.5 h-14 Z')
  for (const x of [33, 117]) { ell('#241a26', x, 57, 16.5, 15); wheel(t, x, 57, 14) }
})

export const moto = () => hd('moto', 46, 44, (t) => {
  const { r, ell, poly, limb } = t
  wheel(t, 18, 75, 12); wheel(t, 74, 75, 12)
  limb('#9a8a94', [[74, 75], [66, 48], [62, 42]], 2); limb('#6f606c', [[18, 75], [42, 70]], 2.5); r('#c4b8c2', 14, 68, 28, 4)
  poly('#c4646a', [[20, 58], [46, 56], [52, 46], [68, 46], [66, 68], [28, 70]]); r('#e0a6aa', 54, 48, 12, 2); r('#8b4b52', 28, 63, 36, 5); ell('#6f606c', 44, 68, 9, 7)
  r('#2b2028', 22, 53, 30, 6); r('#2b2028', 60, 40, 16, 4); ell('#fff0c4', 76, 51, 4, 5); poly('#c4646a', [[6, 62], [30, 58], [30, 62], [8, 68]])
  // le conducteur : casque, chemise et jean
  limb('#453d5e', [[40, 50], [56, 52], [58, 66]], 5); r('#2b2028', 55, 66, 12, 5)
  poly('#e8c372', [[34, 24], [48, 21], [54, 46], [34, 50]]); r('#c9a15a', 34, 30, 4, 19)
  limb('#e8c372', [[44, 28], [52, 38]], 4); limb('#76482f', [[52, 38], [64, 41]], 3)
  ell('#94603f', 47, 15, 7, 8); ell('#55693f', 45, 10, 11, 8); r('#7f9c62', 39, 5, 9, 2); r('#bfe0ea', 52, 9, 5, 6); r(INK, 50, 15, 2, 3)
})

export const crates = () => hd('crates', 34, 30, ({ r, ell }) => {
  for (const [x, y, kind] of [[2, 34, 0], [34, 34, 1], [18, 6, 2]]) {
    for (let i = 0; i < 9; i++) {
      const fx = x + 4 + (i % 5) * 5.4 + (i > 4 ? 3 : 0), fy = y + 7 - (i > 4 ? 6 : 0)
      const [c, l] = [['#c4646a', '#f0c2c2'], ['#d98a45', '#f5c17a'], ['#7f9c62', '#a7c285']][kind]
      ell(c, fx, fy, 3.6, 3.6); r(l, fx - 2, fy - 2, 2, 2)
    }
    r('#a67c5b', x, y + 9, 30, 17); r('#caa07a', x, y + 9, 30, 2); r('#6b4a32', x, y + 16, 30, 3)
    for (const dx of [0, 27]) { r('#8a6248', x + dx, y + 9, 3, 17); r('#3a2a30', x + dx + 1, y + 12, 1, 1); r('#3a2a30', x + dx + 1, y + 22, 1, 1) }
  }
})

export const parasol = (c) => hd(`parasol${c}`, 46, 52, ({ r, ell, poly, limb }) => {
  r('#8a6248', 44, 24, 4, 80)
  // l'étal : fruits en tas, régime de plantains et nappe
  r('#a67c5b', 4, 78, 80, 8); r('#caa07a', 4, 78, 80, 2); r('#8a6248', 8, 86, 5, 18); r('#8a6248', 75, 86, 5, 18)
  for (let k = 0; k < 6; k++) for (let i = 0; i < 2 + (k % 2); i++) {
    const [f, l] = [['#c4646a', '#f0c2c2'], ['#e8c372', '#f5dfa6'], ['#7f9c62', '#a7c285']][k % 3]
    ell(f, 10 + k * 12 + i * 3 - (i === 2 ? 6 : 0), 74 - (i === 2 ? 5 : 0), 4, 4); r(l, 8 + k * 12 + i * 3 - (i === 2 ? 6 : 0), 72 - (i === 2 ? 5 : 0), 2, 2)
  }
  for (let i = 0; i < 80; i += 10) { r(i % 20 ? c : '#fdf1e4', 4 + i, 86, 10, 6); ell(i % 20 ? c : '#fdf1e4', 9 + i, 92, 5, 3) }
  // la toile du parasol, en quartiers
  const rim = [2, 18, 34, 46, 58, 74, 90]
  for (let i = 0; i < 6; i++) { const col = i % 2 ? '#fdf1e4' : c; poly(col, [[46, 2], [rim[i + 1], 30], [rim[i], 30]]); ell(col, (rim[i] + rim[i + 1]) / 2, 30, (rim[i + 1] - rim[i]) / 2, 5) }
  for (let i = 1; i < 6; i++) limb('rgba(0,0,0,.2)', [[46, 4], [rim[i], 30]], 0.5)
  r('rgba(0,0,0,.14)', 62, 26, 22, 5); ell('#8a6248', 46, 3, 3, 3)
})

/* ───────── Bureau ───────── */
export const desk = (screen) => hd(`desk${screen}`, 36, 34, ({ r, ell, poly }) => {
  r('#3a2a30', 16, 10, 36, 28); r('#6b5a66', 16, 10, 36, 2); r(screen, 19, 14, 30, 20); r('rgba(255,255,255,.2)', 19, 14, 30, 3)
  for (const [x, y, w] of [[22, 19, 14], [26, 23, 18], [26, 27, 10], [22, 31, 16]]) r('#fdf8f2', x, y, w, 1)
  r('#8b7b86', 31, 38, 6, 4); r('#8b7b86', 25, 41, 18, 3); r('#c4b8c2', 14, 40, 8, 3); r('#c4b8c2', 46, 41, 6, 2)
  r('#a67c5b', 2, 44, 68, 8); r('#caa07a', 2, 44, 68, 2); r('#8a6248', 2, 50, 68, 2)
  r('#6b4a32', 8, 52, 5, 16); r('#6b4a32', 59, 52, 5, 16); r('#8a6248', 40, 52, 18, 10); r('#e8c372', 47, 56, 4, 2)
  r('#f4ece2', 57, 33, 9, 11); r('#c4646a', 57, 37, 9, 3); r('#f4ece2', 66, 35, 3, 2); r('#f4ece2', 68, 36, 2, 5); r('rgba(255,255,255,.7)', 60, 26, 1, 4); r('rgba(255,255,255,.7)', 62, 23, 1, 4)
  ell('#55693f', 9, 36, 5, 7); ell('#7f9c62', 7, 33, 3, 5); poly('#c4646a', [[4, 39], [15, 39], [13, 44], [6, 44]])
})

export const notes = () => hd('notes', 44, 62, ({ r, ell, limb }) => {
  limb('#6b4a40', [[16, 74], [12, 121]], 2.5); limb('#6b4a40', [[72, 74], [76, 121]], 2.5); r('#6b4a40', 14, 100, 60, 3)
  r('#6b4a40', 3, 6, 82, 72); r('#f7ede0', 7, 10, 74, 64); r('#fdf8f2', 7, 10, 74, 2)
  for (let i = 0; i < 8; i++) {
    const c = ['#e8c372', '#e0a6aa', '#9caf88', '#a9c8d8'][i % 4], x = 11 + (i % 4) * 18, y = 17 + Math.floor(i / 4) * 24 + (i % 3) * 2
    r(c, x, y, 14, 16); r('rgba(0,0,0,.14)', x, y + 13, 14, 3); r('rgba(0,0,0,.4)', x + 2, y + 4, 9, 1); r('rgba(0,0,0,.4)', x + 2, y + 7, 7, 1); r('rgba(0,0,0,.4)', x + 2, y + 10, 8, 1); ell('#8b4b52', x + 7, y, 2, 2)
  }
})

/* ───────── Salle des machines ───────── */
export const antenna = () => hd('antenna', 38, 170, ({ r, ell, limb }) => {
  const half = (y) => 6 + (y - 20) / 14
  limb('#8b8fa4', [[38 - 6, 20], [38 - half(338), 338]], 1.4); limb('#8b8fa4', [[38 + 6, 20], [38 + half(338), 338]], 1.4)
  for (let y = 20; y < 320; y += 28) {
    const a = half(y), b = half(y + 28)
    r('#8b8fa4', 38 - a, y, a * 2, 2); limb('#6b6f86', [[38 - a, y], [38 + b, y + 28]], 0.7); limb('#6b6f86', [[38 + a, y], [38 - b, y + 28]], 0.7)
  }
  r('#8b8fa4', 36, 4, 4, 18); ell('#c4646a', 38, 5, 3, 3)
  for (const [x, y] of [[8, 68], [56, 96]]) { r('#e8ddd2', x, y, 12, 26); r('#fdf8f2', x, y, 3, 26); r('#b59a88', x + 9, y, 3, 26); r('#8b8fa4', x < 38 ? x + 12 : 38, y + 10, x < 38 ? 38 - x - 12 : x - 38, 3) }
  r('#5b637d', 14, 330, 48, 10)
})

export const cooler = () => hd('cooler', 32, 32, ({ r, ell }) => {
  r('#5b637d', 2, 4, 60, 60); r('#7b849c', 2, 4, 60, 6); r('#aab3cc', 2, 4, 60, 2); r('#474d63', 54, 10, 8, 54)
  ell('#474d63', 32, 36, 23, 22); ell('#1c1f2c', 32, 36, 21, 20)
  for (const [x, y] of [[7, 13], [54, 13], [7, 57], [54, 57]]) { ell('#c4cbe0', x, y, 2, 2) }
  for (let x = 8; x < 24; x += 4) r('#474d63', x, 60, 2, 3)
  r('#9cf0b8', 46, 60, 3, 2)
})

export const solar = () => hd('solar', 44, 30, ({ r, poly, limb }) => {
  limb('#8b8fa4', [[43, 30], [43, 58]], 3); r('#5b637d', 32, 55, 22, 5)
  poly('#c4cbe0', [[2, 4], [72, 4], [88, 38], [18, 38]]); poly('#2f4a7a', [[6, 7], [70, 7], [83, 35], [19, 35]])
  for (let k = 1; k < 4; k++) r('#8fb0e0', 6 + k * 3.25, 7 + k * 7, 64, 1)
  for (let i = 1; i < 6; i++) limb('#8fb0e0', [[6 + i * 10.6, 7], [19 + i * 10.6, 35]], 0.5)
  poly('rgba(190,215,255,.35)', [[30, 7], [44, 7], [56, 35], [42, 35]])
})

/* ───────── Le quai ───────── */
export const lantern = () => hd('lantern', 14, 46, ({ r, ell, poly }) => {
  r('#3a2a30', 12, 30, 4, 62); r('#6b5a66', 12, 30, 1, 62); r('#3a2a30', 8, 84, 12, 8); r('#3a2a30', 10, 48, 8, 3)
  ell('#3a2a30', 14, 3, 2.5, 2.5); poly('#3a2a30', [[11, 4], [17, 4], [25, 11], [3, 11]])
  r('#ffd9a0', 7, 11, 14, 17); r('#fff3cc', 10, 13, 4, 12); r('#3a2a30', 13, 11, 2, 17); r('#3a2a30', 5, 11, 2, 17); r('#3a2a30', 21, 11, 2, 17); r('#3a2a30', 5, 27, 18, 4)
})

export const boat = () => hd('boat', 58, 24, ({ r, ell, poly, limb }) => {
  poly('#4a2f2a', [[2, 20], [14, 26], [102, 26], [114, 20], [96, 44], [20, 44]])
  poly('#c4646a', [[12, 28], [104, 28], [101, 33], [15, 33]]); r('#e8c372', 17, 35, 82, 2)
  for (let x = 24; x < 96; x += 12) r('rgba(0,0,0,.3)', x, 37, 1, 7)
  poly('#e8c372', [[2, 20], [14, 26], [6, 26]]); poly('#e8c372', [[114, 20], [102, 26], [110, 26]])
  // le filet replié, un panier et la pagaie
  ell('#9caf88', 52, 23, 18, 7); for (let x = 36; x < 68; x += 5) limb('#55693f', [[x, 18], [x + 6, 27]], 0.5)
  r('#a67c5b', 74, 15, 14, 11); r('#6b4a32', 74, 19, 14, 2); limb('#caa07a', [[22, 6], [40, 25]], 1.4); ell('#caa07a', 21, 5, 4, 6)
})

/* ───────── Réverbère ───────── */
export const lamp = () => hd('lamp', 24, 90, ({ r, ell, poly, limb }) => {
  r('#3a2a30', 6, 14, 7, 160); r('#6b5a66', 7, 14, 2, 160); r('#3a2a30', 3, 150, 13, 6); r('#3a2a30', 1, 170, 17, 10); r('#6b5a66', 1, 170, 17, 2)
  limb('#3a2a30', [[9, 18], [16, 8], [34, 9]], 2.6); limb('#3a2a30', [[10, 34], [20, 14]], 1.2)
  poly('#3a2a30', [[28, 8], [42, 8], [47, 18], [23, 18]]); r('#efe4da', 27, 18, 16, 5); r('#fdf8f2', 30, 18, 6, 2); ell('#3a2a30', 9, 12, 4, 4)
})
