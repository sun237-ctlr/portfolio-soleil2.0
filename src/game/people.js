// Les habitants et les passants, dessinés aussi finement que Soleil : toile de 48 × 88, pieds à y = 86.
import { tools } from './paint'

// [clair, base, ombre]
const SKIN = [['#b07a52', '#8f5a39', '#6e402a'], ['#966246', '#7a4a32', '#5a3222'], ['#bd8660', '#9c6642', '#784830'], ['#855338', '#6c3f2a', '#4e2a1c']]
const HAIR = ['#21130f', '#3d2620']
const EYE = '#1c0f0c', WHITE = '#fffaf4', LIP = '#8a3c44'

// éclaircit (> 0) ou assombrit (< 0) une couleur « #rrggbb »
const tone = (c, k) => `#${[1, 3, 5].map((i) => {
  const v = parseInt(c.slice(i, i + 2), 16)
  return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0')
}).join('')}`

/*
 o : skin, top, bottom (couleurs), hair ('short' | 'puff' | 'braids' | 'gele' | 'cap' | 'bald'), hat (couleur),
     skirt, build (largeur), kid, step (-1, 0, 1), armR / armL ('down' | 'wave0' | 'wave1' | 'hold' | 'up' | 'head'),
     glasses, beard, mouth ('smile'), + accessoires ajoutés par l'appelant
*/
export function paintPerson(raw, o, dx = 0, dy = 0) {
  const t = tools((c, x, y, w, h) => raw(c, x + dx, y + dy, w, h))
  const { r, ell, poly, limb } = t
  const [sl, sk, sd] = SKIN[o.skin]
  const top = o.top, bottom = o.bottom || '#38324f'
  const k = o.kid ? 14 : 0 // un enfant : tête plus basse, jambes plus courtes
  const half = o.build || 10
  const step = o.step || 0

  // jambes et chaussures
  for (const [side, x] of [[-1, 19], [1, 29]]) {
    const foot = x + side * step * 4
    const lift = step && side === step ? 2 : 0
    if (o.skirt) { limb(side < 0 ? sd : sk, [[x, 66], [foot, 81 - lift]], 2.4) }
    else {
      limb(side < 0 ? tone(bottom, -0.25) : bottom, [[x + (side < 0 ? 1 : -1), 56 + k / 2], [foot, 81 - lift]], 3.8)
      limb(tone(bottom, 0.18), [[x + 2, 60 + k / 2], [foot + 2, 77 - lift]], 0.6)
    }
    poly('#f4ece2', [[foot - 4, 80 - lift], [foot + 3, 80 - lift], [foot + 7, 83 - lift], [foot + 7, 85 - lift], [foot - 4, 85 - lift]])
    r('#8f5656', foot - 4, 85 - lift, 11, 2)
  }
  if (o.skirt) {
    poly(o.skirt, [[24 - half + 1, 50 + k], [24 + half - 1, 50 + k], [24 + half + 4, 72], [24 - half - 4, 72]])
    poly(tone(o.skirt, -0.22), [[24 - half + 1, 52 + k], [21, 52 + k], [18, 72], [24 - half - 4, 72]])
    for (let y = 56 + k; y < 70; y += 6) for (let x = 24 - half; x < 24 + half; x += 7) { r(o.print || '#eec76a', x + ((y / 6) % 2) * 3, y, 2, 2); r(tone(o.skirt, 0.3), x + 3, y + 2, 1, 1) }
  }

  // bras arrière (côté gauche), torse, puis bras avant
  const arm = (side, pose) => {
    const s = [24 + side * (half - 1), 37 + k]
    const [e, h] = {
      down: [[24 + side * (half + 3), 46 + k], [24 + side * (half + 3), 55 + k]],
      wave0: [[24 + side * (half + 8), 38 + k], [24 + side * (half + 8), 25 + k]],
      wave1: [[24 + side * (half + 8), 38 + k], [24 + side * (half + 11), 27 + k]],
      hold: [[24 + side * (half + 2), 48 + k], [24 + side * 4, 49 + k]],
      up: [[24 + side * (half + 4), 39 + k], [24 + side * (half + 1), 27 + k]],
      head: [[24 + side * (half + 9), 30 + k], [24 + side * (half + 3), 10 + k]],
    }[pose || 'down']
    const shade = side < 0 ? tone(top, -0.2) : top
    if (side > 0) limb(tone(top, -0.4), [s, e, h], 3.4)
    limb(shade, [s, e], 2.8)
    limb(o.bare ? sk : shade, [e, h], o.bare ? 2.1 : 2.3)
    ell(side < 0 ? sd : sk, h[0], h[1] + (h[1] >= e[1] ? 1 : -1), 2.6, 2.9)
    return h
  }
  const handL = arm(-1, o.armL)
  poly(top, [[24 - half + 2, 32 + k], [24 + half - 2, 32 + k], [24 + half + 1, 38 + k], [24 + half - 1, 58 + k / 2], [24 - half + 1, 58 + k / 2], [24 - half - 1, 38 + k]])
  poly(tone(top, -0.2), [[24 - half - 1, 38 + k], [24 - half + 4, 36 + k], [24 - half + 4, 58 + k / 2], [24 - half + 1, 58 + k / 2]])
  poly(tone(top, 0.22), [[24 + half - 5, 37 + k], [24 + half - 2, 38 + k], [24 + half - 3, 54 + k / 2], [24 + half - 6, 54 + k / 2]])
  r(tone(top, -0.3), 24 - half + 1, 56 + k / 2, half * 2 - 2, 2)

  // cou et tête
  r(sd, 21, 27 + k, 6, 6); r(sk, 22, 28 + k, 5, 5)
  const cy = 19 + k
  ell(sk, 24, cy, 9.6, 11)
  ell(sl, 25.5, cy - 0.5, 7, 9)
  ell(sd, 14.8, cy + 1, 2, 2.6); ell(sk, 33.4, cy + 1, 2, 2.6)
  poly(sd, [[15, cy - 2], [17, cy - 4], [18, cy + 5], [22, cy + 10], [18, cy + 8]])
  for (const x of [18, 26]) {
    r(HAIR[0], x, cy - 4, 5, 1)
    r(WHITE, x, cy - 1, 5, 3); r(EYE, x + 2, cy - 1, 2, 3); r(WHITE, x + 2, cy - 1, 1, 1); r(EYE, x, cy - 2, 5, 1)
  }
  r(sd, 24, cy + 2, 1, 3); r(sd, 23, cy + 5, 3, 1)
  if (o.mouth === 'smile') { r(LIP, 20, cy + 7, 9, 1); r(WHITE, 21, cy + 8, 7, 1); r(LIP, 22, cy + 9, 5, 1) }
  else { r(LIP, 21, cy + 7, 7, 1); r('#b06058', 22, cy + 8, 5, 1) }
  if (o.beard) { poly(HAIR[0], [[15, cy + 3], [18, cy + 6], [21, cy + 6], [27, cy + 6], [30, cy + 6], [33, cy + 3], [30, cy + 10], [24, cy + 13], [18, cy + 10]]); r(LIP, 21, cy + 7, 7, 1) }

  // coiffures
  const hc = o.hairColor || HAIR[0]
  if (o.hair === 'short') { poly(hc, [[14, cy - 3], [15, cy - 9], [20, cy - 12], [29, cy - 12], [33, cy - 9], [34, cy - 3], [31, cy - 7], [17, cy - 7]]); limb(tone(hc, 0.25), [[19, cy - 10], [27, cy - 10]], 0.6) }
  if (o.hair === 'puff') { ell(hc, 24, cy - 9, 13, 8); ell(hc, 14, cy - 3, 4, 6); ell(hc, 34, cy - 3, 4, 6); for (let i = 0; i < 16; i++) r(tone(hc, 0.22), 14 + ((i * 7) % 20), cy - 15 + ((i * 5) % 9), 2, 1) }
  if (o.hair === 'braids') { ell(hc, 24, cy - 8, 11, 6); ell(hc, 24, cy - 15, 5, 4); for (const x of [14, 34]) { limb(hc, [[x, cy - 6], [x, cy + 14]], 1.8); for (let y = cy - 2; y < cy + 14; y += 4) r('#eec76a', x - 1, y, 3, 1) } }
  if (o.hair === 'gele') {
    poly(o.hat, [[13, cy - 4], [10, cy - 13], [17, cy - 19], [26, cy - 17], [33, cy - 21], [39, cy - 14], [35, cy - 4], [29, cy - 8], [19, cy - 8]])
    poly(tone(o.hat, -0.2), [[10, cy - 13], [18, cy - 11], [30, cy - 10], [39, cy - 14], [35, cy - 4], [29, cy - 8], [19, cy - 8], [13, cy - 4]])
    limb(tone(o.hat, 0.35), [[17, cy - 17], [23, cy - 12]], 0.8); limb(tone(o.hat, 0.35), [[33, cy - 19], [28, cy - 12]], 0.8)
  }
  if (o.hair === 'cap') {
    ell(hc, 14.5, cy - 3, 2, 4); ell(hc, 33.5, cy - 3, 2, 4)
    poly(o.hat, [[14, cy - 5], [16, cy - 11], [21, cy - 14], [29, cy - 13], [33, cy - 9], [34, cy - 5]])
    r(tone(o.hat, -0.35), 14, cy - 6, 26, 2); r(tone(o.hat, 0.35), 19, cy - 12, 8, 1); ell('#fdf8f2', 24, cy - 9, 2, 2)
  }
  if (o.glasses) { for (const x of [16, 25]) { r('#c9a15a', x, cy - 3, 8, 1); r('#c9a15a', x, cy + 3, 8, 1); r('#c9a15a', x, cy - 3, 1, 6); r('#c9a15a', x + 7, cy - 3, 1, 6) } r('#c9a15a', 24, cy - 1, 1, 1) }
  if (o.earrings) { ell('#eec76a', 14.5, cy + 5, 1.6, 2); ell('#eec76a', 33.5, cy + 5, 1.6, 2) }

  o.behindArm?.(t, k)
  const handR = arm(1, o.armR)
  o.after?.(t, { k, handL, handR })
}

/* ───────── Les douze habitants, dans l'ordre du parcours ───────── */
export function paintResident(r, i, pose) {
  const act = pose === 'act'
  const wave = pose.startsWith('wave')
  const mouth = wave ? 'smile' : undefined
  const armR = (other = 'down') => (wave ? pose : other)
  if (i === 7) return paintRobot(r, pose)
  const list = [
    { // la voisine et son panier
      skin: 2, top: '#e8c372', skirt: '#a9668a', hair: 'gele', hat: '#e8a33c', earrings: true, bare: true, armR: armR(act ? 'up' : 'down'),
      after: ({ ell, poly, r: p, limb }, { handL }) => { const [x, y] = handL; limb('#6b4a32', [[x - 4, y + 4], [x, y], [x + 4, y + 4]], 0.7); poly('#a67c5b', [[x - 7, y + 4], [x + 7, y + 4], [x + 5, y + 12], [x - 5, y + 12]]); for (let k = -5; k < 6; k += 3) p('#6b4a32', x + k, y + 6, 1, 5); ell('#c4646a', x - 3, y + 3, 2.4, 2.4); ell('#7f9c62', x + 2, y + 3, 2.4, 2.4); ell('#e8d26a', x + 5, y + 4, 2, 2) },
    },
    { // le professeur
      skin: 1, top: '#5d6b8a', hair: 'short', hairColor: '#8d8288', glasses: true, armL: act ? 'hold' : 'down', armR: armR(act ? 'up' : 'down'),
      after: ({ r: p }, { k, handL }) => { p('#fdf8f2', 21, 32 + k, 6, 3); p('#8b4b52', 23, 34 + k, 2, 14); const [x, y] = handL; p('#c4646a', x - 4, y - 5, 10, 13); p('#fdf8f2', x - 2, y - 3, 7, 9); p('#8a7a74', x - 1, y - 1, 5, 1); p('#8a7a74', x - 1, y + 2, 4, 1) },
    },
    { // la camarade, sac au dos et téléphone
      skin: 0, top: '#7f9c62', hair: 'puff', armR: armR(act ? 'hold' : 'down'), mouth: act ? 'smile' : mouth,
      behindArm: ({ limb, r: p }) => { for (const x of [17, 31]) limb('#8b4b52', [[x, 33], [x, 50]], 1.4); p('#eec76a', 16, 44, 3, 2) },
      after: ({ r: p }, { handR }) => { if (!act) return; const [x, y] = handR; p('#2a1e28', x - 4, y - 7, 8, 12); p('#8fd8ff', x - 3, y - 6, 6, 9) },
    },
    { // l'encadreur : cravate, barbe, ordinateur
      skin: 3, top: '#35384a', hair: 'short', beard: true, build: 11, armL: act ? 'hold' : 'down', armR: armR(act ? 'hold' : 'down'),
      behindArm: ({ poly, r: p }) => { poly('#fdf8f2', [[20, 32], [28, 32], [24, 45]]); poly('#c4646a', [[23, 34], [25, 34], [26, 48], [24, 51], [22, 48]]); p('#4d5166', 17, 36, 2, 12); p('#4d5166', 29, 36, 2, 12) },
      after: ({ r: p, ell }) => { if (!act) return; p('#9aa3b8', 13, 40, 22, 14); p('#c9d0e0', 14, 41, 20, 12); ell('#8b8fa4', 24, 47, 2.5, 2.5) },
    },
    { // le citoyen et son dossier
      skin: 1, top: '#c4646a', hair: 'cap', hat: '#c4646a', armL: 'down', armR: armR(act ? 'hold' : 'down'),
      behindArm: ({ r: p }) => { p('#1c0f0c', 21, 25, 7, 1); for (let y = 36; y < 52; y += 5) p('#fdf8f2', 23, y, 2, 2) },
      after: ({ r: p }, { handR }) => { const [x, y] = act ? [24, 46] : handR; p('#e8c372', x - 6, y - 6, 12, 15); p('#f7dfa0', x - 6, y - 6, 12, 2); p('#fdf8f2', x - 4, y - 8, 9, 3); p('#8a6a4a', x - 3, y - 2, 6, 1); p('#8a6a4a', x - 3, y + 1, 6, 1) },
    },
    { // la collègue, tresses et casque
      skin: 0, top: '#d98a45', skirt: '#453d5e', print: '#d98a45', hair: 'braids', bare: true, earrings: false, armR: armR(act ? 'up' : 'down'),
      behindArm: ({ limb, ell }) => { limb('#2a1e28', [[14, 13], [19, 5], [29, 5], [34, 13]], 1); for (const x of [13, 35]) { ell('#2a1e28', x, 19, 3.4, 5); ell('#e0a6aa', x, 19, 2, 3.4) } },
    },
    { // le joueur et sa console
      skin: 2, top: '#8a6fb0', hair: 'cap', hat: '#453d5e', armL: act ? 'hold' : 'down', armR: armR(act ? 'hold' : 'down'), mouth: act ? 'smile' : mouth,
      behindArm: ({ limb, r: p }) => { limb('#5e4a82', [[17, 33], [21, 40]], 0.8); limb('#5e4a82', [[31, 33], [27, 40]], 0.8); p('#fdf8f2', 20, 40, 2, 3); p('#fdf8f2', 27, 40, 2, 3); p('#5e4a82', 18, 49, 12, 6) },
      after: ({ r: p }, { handL }) => { const [x, y] = act ? [24, 49] : handL; p('#2a1e28', x - 9, y - 5, 18, 10); p('#9cf0b8', x - 4, y - 3, 8, 6); p('#ff9ac2', x - 8, y - 1, 2, 2); p('#8fd8ff', x + 6, y - 1, 2, 2) },
    },
    null,
    { // l'amie, son téléphone avec le calendrier
      skin: 1, top: '#2f9a5e', skirt: '#c97c5d', hair: 'gele', hat: '#e8a33c', earrings: true, bare: true, armR: armR(act ? 'hold' : 'down'), mouth: 'smile',
      after: ({ r: p }, { handR }) => { const [x, y] = handR; p('#2a1e28', x - 5, y - 8, 10, 14); p('#fdf8f2', x - 4, y - 7, 8, 12); for (let k = 0; k < 9; k++) p(k === 4 ? '#c4546e' : '#9caf88', x - 3 + (k % 3) * 2, y - 5 + Math.floor(k / 3) * 3, 1, 2) },
    },
    { // l'élève, casque sur les oreilles et cahier
      skin: 2, top: '#e8a33c', hair: 'puff', armL: act ? 'hold' : 'down', armR: armR(act ? 'up' : 'down'), mouth: act ? 'smile' : mouth,
      behindArm: ({ limb, ell }) => { limb('#453d5e', [[14, 13], [19, 3], [29, 3], [34, 13]], 1.2); for (const x of [13, 35]) { ell('#453d5e', x, 19, 3.6, 5.2); ell('#8fd8ff', x, 19, 2, 3.4) } },
      after: ({ r: p }, { handL }) => { const [x, y] = handL; p('#5d8aa8', x - 5, y - 5, 11, 13); p('#fdf8f2', x - 3, y - 3, 8, 9); p('#8b4b52', x - 2, y - 1, 6, 1); p('#8a7a74', x - 2, y + 2, 4, 1) },
    },
    { // l'analyste : lunettes, badge et bouclier
      skin: 1, top: '#2f4a55', hair: 'short', glasses: true, armL: 'down', armR: armR(act ? 'hold' : 'down'),
      behindArm: ({ limb, r: p }) => { limb('#9cf0b8', [[20, 32], [24, 44], [28, 32]], 0.6); p('#fdf8f2', 21, 43, 7, 8); p('#2f4a55', 23, 45, 3, 3) },
      after: ({ r: p, poly }, { handR }) => { const [x, y] = act ? [30, 46] : handR; poly('#9cf0b8', [[x - 6, y - 7], [x + 6, y - 7], [x + 5, y + 2], [x, y + 8], [x - 5, y + 2]]); poly('#2f4a55', [[x - 4, y - 5], [x + 4, y - 5], [x + 3, y + 1], [x, y + 5], [x - 3, y + 1]]); p('#9cf0b8', x - 2, y - 1, 4, 4); p('#9cf0b8', x - 1, y - 3, 2, 2) },
    },
    { // le facteur et sa sacoche
      skin: 3, top: '#55693f', bottom: '#3d4a30', hair: 'cap', hat: '#55693f', armL: 'down', armR: armR(act ? 'hold' : 'down'),
      behindArm: ({ limb, r: p }) => { limb('#6b4a32', [[32, 33], [13, 56]], 1.2); p('#eec76a', 29, 38, 4, 3) },
      after: ({ r: p, poly }, { handR }) => { p('#8a6248', 3, 52, 15, 15); p('#a67c5b', 3, 52, 15, 5); p('#eec76a', 9, 56, 3, 3); p('#fdf8f2', 6, 48, 9, 4); if (!act) return; const [x, y] = handR; p('#fdf8f2', x - 8, y - 6, 16, 11); poly('#d8ccc4', [[x - 8, y - 6], [x + 8, y - 6], [x, y]]); p('#c4646a', x - 1, y - 1, 3, 3) },
    },
  ]
  paintPerson(r, { mouth, ...list[i] })
}

function paintRobot(raw, pose) {
  const { r, ell, limb } = tools(raw)
  const act = pose === 'act', wave = pose.startsWith('wave')
  for (const x of [19, 29]) { limb('#545c74', [[x, 62], [x, 81]], 3); ell('#7b849c', x, 72, 4, 3); r('#9aa3b8', x - 5, 80, 11, 6); r('#c9d0e0', x - 5, 80, 11, 2) }
  limb('#7b849c', [[13, 42], [8, 54], [9, 64]], 3); ell('#c9d0e0', 9, 66, 3.6, 3.6)
  r('#7b849c', 13, 37, 22, 28); r('#9aa3b8', 15, 39, 18, 24); r('#c9d0e0', 15, 39, 18, 2); r('#545c74', 13, 62, 22, 3)
  r('#2a2e40', 18, 45, 12, 9); r(act ? '#9cf0b8' : '#8fd8ff', 20, 47, 8, 2); r('#d4a5a5', 20, 50, 5, 2); ell('#e8c372', 20, 59, 2, 2); ell('#c4646a', 27, 59, 2, 2)
  const hand = wave ? [42 + (pose === 'wave1' ? 3 : 0), 24] : [39, 64]
  limb('#9aa3b8', [[35, 42], wave ? [42, 39] : [40, 54], hand], 3); ell('#c9d0e0', hand[0], hand[1], 3.6, 3.6)
  r('#545c74', 21, 32, 6, 5)
  r('#7b849c', 11, 11, 26, 22); r('#9aa3b8', 12, 10, 24, 22); r('#c9d0e0', 12, 10, 24, 4)
  r('#1c1f2c', 15, 17, 18, 10); for (const x of [18, 27]) { r('#9cf0b8', x, act ? 20 : 19, 3, act ? 3 : 5); r('#e6fff0', x, act ? 20 : 19, 1, 1) }
  r('#9a8a94', 23, 3, 2, 8); ell(act ? '#ff6a5a' : '#eec76a', 24, 3, 3, 3)
  r('#545c74', 8, 17, 4, 8); r('#545c74', 36, 17, 4, 8)
}

/* ───────── Les passants : toile de 56 × 112, pieds à y = 110 ───────── */
export function paintWalker(r, kind, frame) {
  // quatre temps : pied droit, passage, pied gauche, passage (le corps monte d'un cran)
  const step = [1, 0, -1, 0][frame]
  const base = (o) => paintPerson(r, { step, ...o }, 4, 24 - (frame % 2) * 2)
  if (kind === 0) base({ // porteuse d'eau : la cuvette sur la tête
    skin: 1, top: '#c4646a', skirt: '#7a5a9a', hair: 'gele', hat: '#8fc0dc', bare: true, earrings: true, armR: 'head',
    after: ({ ell, poly, r: p }) => { poly('#8fc0dc', [[7, -5], [41, -5], [36, 4], [12, 4]]); ell('#b8dcef', 24, -5, 17, 3); ell('#5f98bc', 24, -5, 13, 1.8); p('#e6f4fb', 12, -2, 8, 1) },
  })
  if (kind === 1) base({ // vendeur de fruits au plateau
    skin: 3, top: '#7f9c62', hair: 'short', armR: 'head',
    after: ({ ell, r: p }) => { p('#a67c5b', 3, 3, 42, 5); p('#6b4a32', 3, 7, 42, 1); for (let i = 0; i < 8; i++) { const c = ['#e8a33c', '#7f9c62', '#e8d26a'][i % 3]; ell(c, 7 + i * 5, 1 - (i % 2) * 2, 3.4, 3.4); p('#fdf8f2', 6 + i * 5, -1 - (i % 2) * 2, 1, 1) } },
  })
  if (kind === 2) base({ // employé pressé
    skin: 0, top: '#a9c8d8', bottom: '#35384a', hair: 'short', glasses: true,
    behindArm: ({ poly }) => { poly('#c4646a', [[23, 33], [25, 33], [26, 48], [24, 51], [22, 48]]) },
    after: ({ r: p }, { handL }) => { const [x, y] = handL; p('#6b4a32', x - 7, y + 1, 14, 11); p('#8a6248', x - 7, y + 1, 14, 3); p('#eec76a', x - 1, y + 4, 3, 2); p('#3a2a20', x - 3, y - 1, 6, 2) },
  })
  if (kind === 3) base({ // enfant au ballon
    skin: 2, top: '#e8c372', kid: true, hair: 'puff', mouth: 'smile', bare: true, armR: 'up',
    after: ({ ell, limb, r: p }, { handR }) => { const [x, y] = handR; limb('#8b8b9a', [[x, y], [x + 3, y - 24], [x, y - 38]], 0.5); ell('#c4646a', x, y - 48, 9, 11); ell('#e88a8a', x - 3, y - 52, 3, 4); p('#c4646a', x - 1, y - 38, 3, 3) },
  })
}
