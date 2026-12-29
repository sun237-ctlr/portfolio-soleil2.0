// Les personnages « réalistes » : dessinés en courbes lisses avec ombres et dégradés, puis animés image par image.
// Repère : pieds en (0, 0), tête vers les y négatifs, regard vers la droite. Taille adulte : environ 66 unités.
import { shadeAt } from './light'

const TAU = Math.PI * 2
const lerp = (a, b, k) => a + (b - a) * k
// éclaircit (> 0) ou assombrit (< 0) une couleur « #rrggbb »
export const tone = (c, k) => `#${[1, 3, 5].map((i) => {
  const v = parseInt(c.slice(i, i + 2), 16)
  return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0')
}).join('')}`

/* ───────── Formes ───────── */
const CURVE = { 2: 'lineTo', 4: 'quadraticCurveTo', 6: 'bezierCurveTo' }
const oval = (g, c, x, y, rx, ry, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill() }
// forme fermée lisse : [x, y] ou courbe [cx, cy, x, y]
const shape = (g, c, start, ...parts) => {
  g.fillStyle = c; g.beginPath(); g.moveTo(...start)
  for (const p of parts) g[CURVE[p.length]](...p)
  g.closePath(); g.fill()
}
const line = (g, c, w, start, ...parts) => {
  g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...start)
  for (const p of parts) g[CURVE[p.length]](...p)
  g.stroke()
}
// un segment de membre qui s'affine, avec ses bouts ronds
const bone = (g, c, [x1, y1], [x2, y2], r1, r2) => {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, co = Math.cos(a), si = Math.sin(a)
  g.fillStyle = c; g.beginPath()
  g.moveTo(x1 + co * r1, y1 + si * r1); g.lineTo(x2 + co * r2, y2 + si * r2)
  g.arc(x2, y2, r2, a, a - Math.PI, true)
  g.lineTo(x1 - co * r1, y1 - si * r1)
  g.arc(x1, y1, r1, a + Math.PI, a, true)
  g.fill()
}
// membre en deux segments : ombre dessous, lumière dessus
const member = (g, c, a, b, d, r1, r2, r3) => {
  bone(g, tone(c, -0.34), a, b, r1 + 0.45, r2 + 0.45); bone(g, tone(c, -0.34), b, d, r2 + 0.45, r3 + 0.45)
  bone(g, c, a, b, r1, r2); bone(g, c, b, d, r2, r3)
  g.globalAlpha = 0.55
  line(g, tone(c, 0.3), r2 * 0.55, [a[0] + r1 * 0.4, a[1] + 1], [b[0] + r2 * 0.4, b[1]], [d[0] + r3 * 0.3, d[1] - 1])
  g.globalAlpha = 1
}
// articulation du genou ou du coude : côté `bend` (+1 vers l'avant)
const joint = (a, d, l1, l2, bend) => {
  const dx = d[0] - a[0], dy = d[1] - a[1]
  const len = Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy)) || 0.01
  const base = Math.atan2(dy, dx)
  const open = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + len * len - l2 * l2) / (2 * l1 * len))))
  const ang = base - open * bend
  return [a[0] + Math.cos(ang) * l1, a[1] + Math.sin(ang) * l1]
}

/* ───────── La marche ───────── */
// position d'un pied dans le cycle : au sol il recule à vitesse constante, en l'air il revient en arc
const footAt = (phase, stride, lift, duty) => {
  const p = ((phase % 1) + 1) % 1
  if (p < duty) { const k = p / duty; return [stride / 2 - stride * k, 0, k > 0.8 ? (k - 0.8) * 2.2 : k < 0.12 ? (k - 0.12) * 2.4 : 0] }
  const k = (p - duty) / (1 - duty), ease = k * k * (3 - 2 * k)
  return [-stride / 2 + stride * ease, -Math.sin(k * Math.PI) * lift, lerp(0.55, -0.3, ease)]
}

const shoe = (g, [x, y], pitch, c) => {
  g.save(); g.translate(x, y - 2.2); g.rotate(pitch)
  shape(g, tone(c, -0.45), [-3.6, 0], [-3.6, 2.6, -1, 2.6], [6, 2.6], [8.2, 2.4, 7.2, 0.4], [2, -1])
  shape(g, c, [-3.4, -0.4], [-2.8, -2.8, 0.6, -2.6], [2, -0.8, 5.4, -0.2], [7.4, 0.3, 7, 1.3], [-3.4, 1.3])
  line(g, tone(c, -0.3), 0.6, [0.6, -1.6], [2.8, -0.2])
  g.restore()
}

/* ───────── Le visage ───────── */
// centre de la tête en (0, 0), de trois quarts vers la droite
function face(g, L, P) {
  const [light, skin, dark] = L.skin
  // oreille
  if (!L.scarf) { oval(g, skin, -6.6, 1, 1.9, 2.7); oval(g, dark, -6.5, 1.2, 0.8, 1.5) }
  const grad = g.createRadialGradient(3, -3, 1.5, 0.5, 0, 11.5)
  grad.addColorStop(0, light); grad.addColorStop(0.55, skin); grad.addColorStop(1, dark)
  shape(g, grad, [-6.8, -2], [-6.6, -10.2, 1, -10], [7.6, -10, 7.6, -2], [7.8, 3, 6.4, 5.2], [4.6, 8.8, 1.8, 9.2], [-2.6, 9, -4.8, 6], [-6.8, 3, -6.8, -2])
  // pommettes
  g.globalAlpha = 0.3
  oval(g, '#c2524a', -2.6, 2.8, 2.2, 1.5); oval(g, '#c2524a', 5.8, 2.6, 1.3, 1.4)
  g.globalAlpha = 1
  // yeux : blanc, iris, pupille, reflet, paupière et cils
  for (const [x, w] of [[-0.7, 2.25], [5, 1.7]]) {
    if (P.blink) { line(g, '#1c0f0c', 0.75, [x - w, -0.6], [x, 0.4, x + w, -0.6]); continue }
    shape(g, '#fbf4ee', [x - w, -0.5], [x - 0.3, -2.7, x + w, -0.9], [x + 0.2, 1.2, x - w, -0.5])
    g.save(); g.clip()
    oval(g, '#4a281a', x + 0.55, -0.6, 1.35, 1.45); oval(g, '#150a08', x + 0.55, -0.6, 0.75, 0.8)
    g.restore()
    oval(g, '#ffffff', x + 1, -1.15, 0.42, 0.42)
    line(g, '#1c0f0c', 0.8, [x - w - 0.2, -0.45], [x - 0.3, -2.85, x + w + 0.25, -1.05])
    line(g, dark, 0.35, [x - w + 0.3, 0.35], [x, 1.25, x + w - 0.3, 0.2])
  }
  // sourcils
  const raise = P.smile ? -0.3 : 0
  line(g, L.brow || '#2a1610', 0.9, [-3.2, -3.6 + raise], [-0.8, -5 + raise, 1.8, -3.9 + raise])
  line(g, L.brow || '#2a1610', 0.9, [3.8, -4 + raise], [5.4, -4.9 + raise, 6.8, -3.8 + raise])
  // nez
  line(g, dark, 0.6, [3.5, -1], [4.7, 2, 4.5, 2.7])
  line(g, tone(skin, -0.34), 0.75, [2.4, 3.2], [3.6, 4.1, 5.1, 3.2])
  oval(g, light, 3.9, 2, 0.8, 0.9)
  // bouche
  const lip = L.lip || '#8a3b44'
  if (P.smile) {
    shape(g, '#4a1c20', [0, 5.3], [3, 5.9, 5.8, 5], [3.3, 8.6, 0, 5.3])
    shape(g, '#fffaf4', [0.6, 5.5], [3, 6, 5.2, 5.3], [3, 6.9, 0.6, 5.5])
    line(g, lip, 0.8, [-0.2, 5.2], [3, 5.6, 6, 4.9]); line(g, tone(lip, 0.2), 0.9, [1.3, 7.2], [3.2, 8.1, 4.6, 6.8])
  } else {
    // un léger sourire au repos
    shape(g, lip, [0.2, 5.2], [1.8, 4.7, 3, 5.4], [4.2, 4.7, 5.7, 5], [3.2, 6.8, 0.2, 5.2])
    shape(g, tone(lip, 0.22), [0.7, 5.6], [3.1, 6.6, 5.2, 5.4], [3.3, 8, 0.7, 5.6])
    line(g, tone(skin, -0.3), 0.45, [-0.3, 4.9], [0.3, 5.3])
  }
  if (L.beard) { shape(g, L.beard, [-6.4, 1.5], [-4.8, 9.4, 2, 10], [6, 9.4, 7.2, 2.6], [5.8, 7, 3, 7.6], [0, 7.4, -2.8, 4.8]); line(g, L.beard, 0.9, [0.4, 4.5], [2.8, 3.9, 5.6, 4.4]) }
  if (L.glasses) {
    g.strokeStyle = '#3a2a20'; g.lineWidth = 0.6
    for (const [x, rx] of [[-0.6, 3.1], [5.2, 2.2]]) { g.beginPath(); g.ellipse(x, -0.6, rx, 2.5, 0, 0, TAU); g.stroke(); oval(g, 'rgba(190,230,245,.18)', x, -0.6, rx, 2.5) }
    line(g, '#3a2a20', 0.6, [2.5, -1], [3, -1]); line(g, '#3a2a20', 0.6, [-3.7, -0.9], [-6.6, -0.4])
  }
}

/* ───────── Coiffures ───────── */
function hairBack(g, L, P) {
  const c = L.hairColor || '#1d100c'
  if (L.scarf) {
    const s = L.scarf, f = P.flow
    shape(g, tone(s, -0.3), [-6, 2], [-13 - f * 5, 9, -10 - f * 9, 21 - f * 7], [-6 - f * 5, 18 - f * 4, -2 - f * 4, 23 - f * 6], [0, 12, 1, 7])
  }
  if (L.hair === 'puff') { oval(g, c, -1, -5.5, 11.4, 10.6); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; oval(g, i % 3 ? c : tone(c, 0.12), -1 + Math.cos(a) * 10.6, -5.5 + Math.sin(a) * 9.8, 2.1, 2.1) } }
  if (L.hair === 'braids') { oval(g, c, -1, -3, 9.4, 10); for (const [x, len] of [[-7.6, 17], [-5, 19], [-2.4, 15]]) { line(g, c, 2.4, [x, 0], [x - 1.5 - P.flow * 4, len * 0.6, x - P.flow * 6, len]); oval(g, '#eec76a', x - P.flow * 5.6, len - 1.5, 1.4, 0.8) } }
}

function hairFront(g, L) {
  const c = L.hairColor || '#1d100c'
  if (L.scarf) {
    const s = L.scarf
    const grad = g.createLinearGradient(6, -12, -10, 12)
    grad.addColorStop(0, tone(s, 0.45)); grad.addColorStop(0.45, s); grad.addColorStop(1, tone(s, -0.32))
    // le foulard enveloppe la tête, le cou et les épaules, en laissant le visage libre
    g.fillStyle = grad; g.beginPath()
    g.moveTo(8, -3); g.bezierCurveTo(8.6, -13.6, -9.8, -14.8, -9.2, -1); g.bezierCurveTo(-9, 5, -10.5, 9, -10, 13)
    g.quadraticCurveTo(-3, 17, 6.5, 13.5); g.quadraticCurveTo(5.5, 10.5, 4.6, 9)
    g.bezierCurveTo(1, 11.4, -4.4, 8.4, -5.5, 2); g.bezierCurveTo(-6.6, -6.4, -1, -8.6, 2.6, -8.2); g.quadraticCurveTo(6.8, -7.6, 8, -3)
    g.fill()
    line(g, tone(s, -0.3), 0.7, [-5.9, 4], [-4, 10.5, 2, 12.6]); line(g, tone(s, -0.25), 0.6, [-8, 3], [-7.5, 10, -3, 14])
    line(g, tone(s, 0.5), 0.8, [7, -4.4], [4.8, -8.6, -0.6, -8.6])
    // lunettes relevées sur le foulard
    g.strokeStyle = '#2a1e28'; g.lineWidth = 0.9
    for (const [x, rx] of [[-0.6, 3], [5.6, 2.3]]) { oval(g, 'rgba(190,228,244,.75)', x, -10.4, rx, 2.2, -0.12); g.beginPath(); g.ellipse(x, -10.4, rx, 2.2, -0.12, 0, TAU); g.stroke(); line(g, '#fff', 0.6, [x - rx * 0.5, -11.2], [x, -11.6]) }
    line(g, '#2a1e28', 0.8, [2.4, -10.6], [3.4, -10.7]); line(g, '#2a1e28', 0.7, [-3.6, -10], [-7.6, -7.4])
    return
  }
  if (L.hair === 'short') { shape(g, c, [-6.8, 1.5], [-9, -12, 1, -11.6], [8.6, -11.4, 7.8, -3.6], [6, -7.4, 1, -7.2], [-3.4, -7, -4.6, -3], [-5, 0, -6.8, 1.5]); line(g, tone(c, 0.2), 0.8, [-4, -8.8], [0, -10.6, 4.4, -9.4]) }
  if (L.hair === 'puff' || L.hair === 'braids') shape(g, c, [-7, 0], [-8, -11, 1, -10.8], [8, -10.6, 7.8, -3.4], [5, -7.8, 0, -7.2], [-4.6, -6.4, -5.4, -1])
  if (L.hair === 'gele') {
    const h = L.hat
    shape(g, h, [-8, -3], [-13, -12, -7, -16], [-2, -19.5, 2, -15.5], [8, -21, 11.5, -15], [13.5, -9, 7.8, -4.6], [3, -9, -3, -7.4], [-8, -3])
    line(g, tone(h, 0.35), 1, [-6, -13.5], [-1, -11, 2.6, -15]); line(g, tone(h, 0.35), 1, [9, -16.5], [6, -11, 2, -9.5]); line(g, tone(h, -0.3), 1.2, [-7.4, -5], [0, -10.6, 8, -6])
  }
  if (L.hair === 'cap') {
    shape(g, c, [-7, 1], [-7.6, -4], [-4, -5], [-5, -1])
    shape(g, L.hat, [-7.4, -3.6], [-7.6, -12.6, 1, -12.4], [7.6, -12, 8, -5.4], [0, -7, -7.4, -3.6])
    shape(g, tone(L.hat, -0.3), [3.4, -6.4], [10, -7.2, 13, -4.6], [8, -4.4, 4, -4.8]); oval(g, '#fdf8f2', 1.6, -9, 1.2, 1.2)
  }
  if (L.earrings) { oval(g, '#eec76a', -6.6, 5.2, 1.2, 1.8); oval(g, '#fff3cc', -6.9, 4.6, 0.4, 0.5) }
}

/* ───────── Le corps ───────── */
export function drawBody(g, L, P) {
  const gait = P.gait || 0, run = P.run || 0, phase = P.phase || 0
  const stride = lerp(17, 27, run) * gait, lift = lerp(4.2, 10, run) * gait, duty = lerp(0.58, 0.42, run)
  const bob = -Math.abs(Math.sin(phase * TAU)) * lerp(1.3, 2.6, run) * gait + (1 - gait) * (P.breath || 0) * 0.5 + gait * 0.9
  const lean = run * gait * 0.16 + gait * 0.03
  const hip = [0, -29.6 + gait * 1.5 + bob]
  const kid = L.kid ? 0.76 : 1
  g.save()
  if (L.kid) g.scale(kid, kid)

  const legs = [0.5, 0].map((offset, i) => {
    let [x, y, pitch] = footAt(phase + offset, stride, lift, duty)
    x += (1 - gait) * (i ? 3 : -3)
    if (P.air) [x, y, pitch] = i ? [5, -8 + P.rise * -2, -0.1] : [-6, -4, 0.45]
    const foot = [x, y]
    const at = [hip[0] + (i ? 1.6 : -1.6), hip[1]]
    const ankle = [foot[0], foot[1] - 3.2]
    return { at, ankle, foot, pitch: pitch * Math.min(1, gait + Number(P.air || 0)), knee: joint(at, ankle, 13.4, 13.2, 1) }
  })
  const drawLeg = ({ at, ankle, foot, pitch, knee }, far) => {
    const cloth = far ? tone(L.bottom, -0.22) : L.bottom
    if (L.skirt) member(g, far ? L.skin[2] : L.skin[1], at, knee, ankle, 3, 2.3, 1.6)
    else member(g, cloth, at, knee, ankle, 4.1, 2.9, 2.2)
    shoe(g, foot, pitch, far ? tone(L.shoe, -0.18) : L.shoe)
  }

  // épaules et bras
  g.save()
  const sh = [hip[0] + Math.sin(lean) * 20, hip[1] - 19.5]
  const arm = (i) => {
    const s = [sh[0] + (i ? 4.2 : -4.6), sh[1] + 1.8]
    const swing = Math.sin((phase + (i ? 0.5 : 0)) * TAU + 1.2) * gait
    const pose = i ? P.armR : P.armL
    let h = [s[0] + swing * lerp(8, 10, run) + (i ? 1 : -1) * (1 - gait), s[1] + lerp(19, 11, run * gait) - Math.abs(swing) * lerp(1.5, 4, run)]
    let bend = -1
    if (pose === 'wave') { h = [s[0] + 14 + Math.sin(P.t * 0.22) * 2.6, s[1] - 6]; bend = -1 }
    if (pose === 'hold') h = [s[0] + (i ? 7 : 11), s[1] + 9]
    if (pose === 'up') { h = [s[0] + (i ? 10 : -10), s[1] - 15]; bend = i ? -1 : 1 }
    if (pose === 'head') { h = [s[0] + (i ? 7 : -7), s[1] - 17]; bend = i ? -1 : 1 }
    if (P.air && !pose) h = [s[0] + (i ? 10 : -10), s[1] + 2]
    return { s, h, e: joint(s, h, 9.8, 9.6, bend) }
  }
  const drawArm = ({ s, e, h }, far) => {
    const cloth = far ? tone(L.top, -0.22) : L.top, hand = far ? L.skin[2] : L.skin[1]
    if (L.bare) { member(g, hand, s, e, h, 2.3, 1.8, 1.25); bone(g, cloth, s, [lerp(s[0], e[0], 0.6), lerp(s[1], e[1], 0.6)], 3, 2.6) }
    else member(g, cloth, s, e, h, 3, 2.3, 1.8)
    const a = Math.atan2(h[1] - e[1], h[0] - e[0])
    oval(g, tone(hand, -0.3), h[0] + Math.cos(a) * 1.5, h[1] + Math.sin(a) * 1.5, 2.7, 1.95, a)
    oval(g, hand, h[0] + Math.cos(a) * 1.3, h[1] + Math.sin(a) * 1.3, 2.3, 1.6, a)
    line(g, far ? L.skin[1] : L.skin[0], 0.7, [h[0], h[1] - 0.6], [h[0] + Math.cos(a) * 2, h[1] + Math.sin(a) * 2 - 0.6])
    if (L.cuff) line(g, L.cuff, 1.1, [h[0] - Math.cos(a) * 2 + Math.sin(a) * 1.8, h[1] - Math.sin(a) * 2 - Math.cos(a) * 1.8], [h[0] - Math.cos(a) * 2 - Math.sin(a) * 1.8, h[1] - Math.sin(a) * 2 + Math.cos(a) * 1.8])
  }
  const back = arm(0), front = arm(1)
  L.behind?.(g, { sh, hip, P })
  drawArm(back, true)
  drawLeg(legs[0], true)
  drawLeg(legs[1], false)

  // bassin, jupe et torse
  const [cx, cy] = sh, [hx, hy] = hip
  if (!L.skirt) shape(g, L.bottom, [hx - 5.6, hy - 4], [hx + 5.6, hy - 4], [hx + 5.8, hy + 1], [hx, hy + 5, hx - 5.8, hy + 1])
  if (L.skirt) {
    const sway = Math.sin(phase * TAU) * 2.4 * gait
    const grad = g.createLinearGradient(hx - 10, 0, hx + 10, 0)
    grad.addColorStop(0, tone(L.skirt, -0.3)); grad.addColorStop(0.6, L.skirt); grad.addColorStop(1, tone(L.skirt, 0.15))
    shape(g, grad, [hx - 6, hy - 4], [hx + 6, hy - 4], [hx + 8, hy + 6, hx + 10 + sway, hy + 18], [hx + sway * 0.5, hy + 21, hx - 10 + sway, hy + 18], [hx - 8, hy + 6, hx - 6, hy - 4])
    for (let k = -1; k <= 1; k++) line(g, tone(L.skirt, -0.25), 0.7, [hx + k * 2.6, hy + 1], [hx + k * 5.2 + sway, hy + 18])
    for (let k = 0; k < 12; k++) oval(g, L.print || '#eec76a', hx - 6 + (k % 4) * 4 + ((k * 7) % 3) + sway * 0.4, hy + 2 + Math.floor(k / 4) * 5.4, 0.75, 0.75)
  }
  const long = L.tunic ? 8 : 0
  const w = L.build || 1
  const grad = g.createLinearGradient(cx - 8, cy, cx + 9, cy + 6)
  grad.addColorStop(0, tone(L.top, -0.3)); grad.addColorStop(0.55, L.top); grad.addColorStop(1, tone(L.top, 0.22))
  shape(g, grad, [cx - 3, cy - 2.6], [cx + 3, cy - 2.6], [cx + 7.8 * w, cy - 1.4, cx + 7.2 * w, cy + 5],
    [cx + 5.6 * w, cy + 9, hx + 6 * w, hy - 4], [hx + (6.6 + long * 0.45) * w, hy + long],
    [hx, hy + long + 2.4, hx - (6.6 + long * 0.45) * w, hy + long],
    [hx - 6 * w, hy - 4], [cx - 6 * w, cy + 9, cx - 7.6 * w, cy + 5], [cx - 8 * w, cy - 1.4, cx - 3, cy - 2.6])
  line(g, tone(L.top, -0.24), 0.7, [cx - 3.4, cy + 6], [cx - 1, cy + 9, cx - 2.2, hy - 2])
  line(g, tone(L.top, 0.28), 0.7, [cx + 4.6, cy + 3], [cx + 3, cy + 8, hx + 4, hy - 1])
  if (L.trim) { line(g, L.trim, 1.1, [hx - (6.2 + long * 0.45), hy + long - 0.6], [hx, hy + long + 2, hx + 6.2 + long * 0.45, hy + long - 0.6]); oval(g, L.trim, cx + 2, cy + 7.6, 1.1, 1.4); line(g, L.trim, 0.45, [cx, cy + 1], [cx + 2, cy + 6.4]) }
  L.over?.(g, { sh, hip, P })

  // cou et tête
  const head = [cx + 1 + Math.sin(lean) * 7, cy - 10.6 + (P.breath || 0) * 0.15 * (1 - gait)]
  bone(g, L.skin[2], [cx + 0.4, cy - 1], [head[0] - 0.4, head[1] + 4], 2.9, 2.7)
  bone(g, L.skin[1], [cx + 1.2, cy - 1.6], [head[0] + 0.6, head[1] + 4], 2, 2)
  g.save(); g.translate(...head)
  if (L.robot) L.robot(g, P)
  else { hairBack(g, L, P); face(g, L, P); hairFront(g, L) }
  g.restore()

  drawArm(front, false)
  L.hands?.(g, { handL: back.h, handR: front.h, sh, P })
  g.restore()
  g.restore()
}

/* ───────── Mise en image ───────── */
const W = 72, H = 96, FOOT = 88
export const BODY = 0.86 // taille à l'écran, pour rester à l'échelle des portes
const cache = new Map()
const sprites = new Map()
// la toile du jeu a deux points par unité : inutile d'en peindre davantage (téléphones modestes)
const RES = 2

function canvas(key) {
  let c = sprites.get(key)
  if (!c) { c = document.createElement('canvas'); c.width = W * RES; c.height = H * RES; sprites.set(key, c) }
  return c
}

// renvoie l'image d'un personnage, avec la lumière du moment (`progress`)
// l'image n'est repeinte que si la pose ou la lumière a visiblement changé
export function figure(key, look, pose, progress) {
  const c = canvas(key)
  const seen = JSON.stringify([pose, progress === undefined ? -1 : Math.round(progress * 40)], (_, v) => (typeof v === 'number' ? Math.round(v * 16) / 16 : v))
  if (c.seen === seen) return c
  c.seen = seen
  const g = c.getContext('2d')
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = 'source-over'
  g.clearRect(0, 0, c.width, c.height)
  g.setTransform(RES, 0, 0, RES, (W / 2) * RES, FOOT * RES)
  drawBody(g, look, pose)
  if (progress === undefined) return c
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = 'source-atop'
  g.fillStyle = shadeAt(progress)
  g.fillRect(0, 0, c.width, c.height)
  // lumière rasante : dorée le jour, rose au couchant, bleue la nuit
  const sun = progress > 0.76 ? '150,170,255' : progress > 0.45 ? '255,160,100' : '255,230,190'
  const from = progress > 0.45 ? 0 : c.width
  const beam = g.createLinearGradient(from, 0, c.width / 2, 0)
  beam.addColorStop(0.45, `rgba(${sun},.34)`); beam.addColorStop(1, `rgba(${sun},0)`)
  g.fillStyle = beam
  g.fillRect(0, 0, c.width, c.height)
  g.globalCompositeOperation = 'source-over'
  return c
}

// pose l'image : `x` au milieu, `ground` sous les pieds
export function place(ctx, img, x, ground, { flip = false, size = BODY, sx = 1, sy = 1 } = {}) {
  ctx.save()
  ctx.translate(x, ground)
  ctx.scale((flip ? -1 : 1) * size * sx, size * sy)
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(img, -W / 2, -FOOT, W, H)
  ctx.restore()
}

// image fixe (portraits, salles, fin de page)
export function still(key, look, pose) {
  let c = cache.get(key)
  if (!c) { c = figure(`still-${key}`, look, pose); cache.set(key, c) }
  return c
}
export const SIZE = { W, H, FOOT, RES }
