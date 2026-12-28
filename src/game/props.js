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
  if (fruit) for (let i = 0; i < 11; i++) { const x = 30 + rnd(i * 47, 94), y = 44 + rnd(i * 23 + 3, 52); r('#33452f', x + 3, y - 3, 1, 4); ell(fruit, x + 3, y + 4, 3.5, 5); r('#ffe6ae', x + 1, y + 1, 2, 3) }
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

export const pupil = (shirt, hop) => hd(`pupil${shirt}${hop}`, 16, 30, ({ r, ell, limb }) => {
  const up = hop * 4
  for (const [x, lift] of [[12, up], [20, 0]]) { limb('#453d5e', [[x + 1, 42], [x + 1, 54 - up - lift / 2]], 2.6); r('#f4ece2', x - 2, 54 - up * 2 + (lift ? 0 : up), 8, 5); r('#c4646a', x - 2, 58 - up * 2 + (lift ? 0 : up), 8, 2) }
  r('#8a564a', 4, 24, 6, 15)
  limb('#94603f', [[8, 25], [5, hop ? 18 : 34], [4, hop ? 12 : 40]], 2); limb('#94603f', [[24, 25], [27, 33], [27, 39]], 2)
  r(shirt, 8, 21, 16, 21); r(shirt, 6, 22, 20, 7); r('rgba(0,0,0,.14)', 20, 24, 4, 18); r('#fdf8f2', 13, 21, 6, 3); r('#453d5e', 15, 24, 2, 9); r('#453d5e', 8, 39, 16, 5)
  ell(INK, 16, 9, 10, 9); ell('#94603f', 16, 12, 8, 8); r(INK, 7, 4, 18, 5); r(INK, 12, 12, 2, 3); r(INK, 19, 12, 2, 3); r('#fdf8f2', 14, 17, 5, 1); r('#b77a55', 11, 15, 2, 2); r('#b77a55', 21, 15, 2, 2)
})

const wheel = (t, cx, cy, radius) => {
  t.ell('#1b141c', cx, cy, radius, radius); t.ell('#4a3f4a', cx, cy, radius - 2.5, radius - 2.5); t.ell('#c4b8c2', cx, cy, radius - 4, radius - 4)
  t.r('#4a3f4a', cx - radius + 4, cy, (radius - 4) * 2, 1); t.r('#4a3f4a', cx, cy - radius + 4, 1, (radius - 4) * 2); t.ell('#6f606c', cx, cy, 2, 2)
}

export const car = (body) => hd(`car${body}`, 56, 28, (t) => {
  const { r, poly } = t
  poly(body, [[4, 24], [20, 20], [30, 7], [72, 7], [90, 20], [106, 24], [108, 30], [108, 43], [4, 43]])
  r('rgba(255,255,255,.35)', 32, 8, 38, 2); r('rgba(255,255,255,.22)', 6, 25, 100, 2); r('rgba(0,0,0,.2)', 4, 36, 104, 7)
  poly('#bfe0ea', [[24, 22], [33, 10], [50, 10], [50, 22]]); poly('#bfe0ea', [[54, 10], [70, 10], [82, 22], [54, 22]])
  r('#e8f6fa', 34, 12, 4, 8); r('#e8f6fa', 58, 12, 3, 8); r('rgba(0,0,0,.25)', 52, 24, 1, 16); r('#fdf8f2', 40, 26, 7, 2); r('#fdf8f2', 66, 26, 7, 2)
  r('#fff0c4', 103, 26, 5, 7); r('#c4646a', 4, 26, 4, 7); r('#8b7b86', 2, 39, 8, 4); r('#8b7b86', 102, 39, 8, 4)
  for (const x of [26, 86]) { t.ell('rgba(0,0,0,.45)', x, 43, 13, 12); wheel(t, x, 44, 11) }
})

export const taxi = () => hd('taxi', 76, 36, (t) => {
  const { r, ell, poly } = t
  poly('#eab83e', [[6, 36], [24, 30], [38, 10], [100, 10], [122, 30], [142, 34], [146, 42], [146, 57], [6, 57]])
  r('#f7d46a', 40, 11, 58, 3); r('#f7d46a', 8, 36, 134, 3); r('#c4922c', 6, 49, 140, 8)
  poly('#bfe0ea', [[30, 31], [42, 14], [70, 14], [70, 31]]); poly('#bfe0ea', [[75, 14], [97, 14], [113, 31], [75, 31]])
  r('#e8f6fa', 44, 16, 4, 12); r('#e8f6fa', 80, 16, 3, 12)
  ell('#76482f', 59, 24, 5.5, 6); r(INK, 53, 17, 12, 4); r('#453d5e', 51, 28, 16, 4)
  r('rgba(0,0,0,.3)', 72, 33, 1, 21); r('rgba(0,0,0,.3)', 112, 34, 1, 14); r(INK, 62, 37, 7, 2); r(INK, 100, 37, 7, 2)
  for (let x = 12; x < 140; x += 10) { r(INK, x, 43, 5, 3); r('#fdf8f2', x + 5, 43, 5, 3) }
  r('#fdf8f2', 62, 2, 26, 9); r('#c4922c', 62, 9, 26, 2); r(INK, 67, 4, 4, 5); r(INK, 73, 4, 4, 5); r(INK, 79, 4, 4, 5)
  r('#fff0c4', 139, 37, 7, 9); r('#c4646a', 6, 39, 5, 9); r('#8b7b86', 4, 52, 12, 5); r('#8b7b86', 136, 52, 12, 5)
  for (const x of [32, 118]) { ell('rgba(0,0,0,.45)', x, 57, 17, 15); wheel(t, x, 57, 14) }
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
  // la vendeuse, foulard noué
  poly('#c4646a', [[52, 58], [70, 58], [74, 82], [50, 82]]); r('#f5dfa6', 56, 60, 3, 20); r('#f5dfa6', 66, 62, 3, 18)
  limb('#94603f', [[54, 62], [49, 74], [55, 80]], 2.4); limb('#94603f', [[68, 62], [74, 74], [68, 80]], 2.4)
  ell('#94603f', 61, 49, 8, 9); ell('#e8c372', 61, 41, 10, 6); ell('#e8c372', 70, 38, 4, 3); r(INK, 57, 49, 2, 3); r(INK, 64, 49, 2, 3); r('#fdf8f2', 59, 54, 5, 1)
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
