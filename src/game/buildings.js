// Les bâtiments « réalistes » : matières, profondeur, ombres portées et vitrines où l'on voit à l'intérieur.
// Repère de dessin : 164 × 180 unités de jeu, le sol est à y = 180, peint deux fois plus finement.
// Deux images par bâtiment : le décor, et la lumière des fenêtres qu'on superpose la nuit.
import { tone } from './human'

const TAU = Math.PI * 2
const rnd = (i, n = 1) => { const v = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return (v - Math.floor(v)) * n }

function kit(g, e) {
  const box = (c, x, y, w, h, on = g) => { on.fillStyle = c; on.fillRect(x, y, w, h) }
  const poly = (c, points, on = g) => { on.fillStyle = c; on.beginPath(); points.forEach(([x, y], i) => (i ? on.lineTo(x, y) : on.moveTo(x, y))); on.closePath(); on.fill() }
  const oval = (c, x, y, rx, ry = rx, on = g) => { on.fillStyle = c; on.beginPath(); on.ellipse(x, y, rx, ry, 0, 0, TAU); on.fill() }
  const line = (c, w, points, on = g) => { on.strokeStyle = c; on.lineWidth = w; on.lineCap = 'round'; on.lineJoin = 'round'; on.beginPath(); points.forEach(([x, y], i) => (i ? on.lineTo(x, y) : on.moveTo(x, y))); on.stroke() }
  const grad = (x1, y1, x2, y2, stops, on = g) => { const f = on.createLinearGradient(x1, y1, x2, y2); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f }
  const fill = (x, y, w, h, top, bottom) => box(grad(x, y, x, y + h, [top, bottom]), x, y, w, h)
  const shadow = (x, y, w, h, a = 0.3) => box(grad(x, y, x, y + h, [`rgba(30,12,36,${a})`, 'rgba(30,12,36,0)']), x, y, w, h)

  // grain de l'enduit ou du bois
  const grain = (x, y, w, h, n = (w * h) / 22) => { for (let i = 0; i < n; i++) box(i % 2 ? 'rgba(255,245,225,.16)' : 'rgba(60,30,30,.1)', x + rnd(i + x * 3, w - 1.6), y + rnd(i * 7 + y, h - 1), 0.6 + rnd(i * 3, 1), 0.5) }

  // façade avec son épaisseur à droite
  const wall = (x, y, w, h, color, { brick, side = 9, plinth = true } = {}) => {
    poly(grad(x + w, y, x + w + side, y, [tone(color, -0.32), tone(color, -0.46)]), [[x + w, y], [x + w + side, y + side * 0.6], [x + w + side, y + h], [x + w, y + h]])
    box(grad(x, y, x + w * 0.6, y + h, [tone(color, 0.2), color, tone(color, -0.14)]), x, y, w, h)
    if (brick) for (let row = 0, yy = y; yy < y + h - 1; row++, yy += 4) {
      for (let bx = x - (row % 2) * 4; bx < x + w; bx += 8) {
        const a = Math.max(x, bx), b = Math.min(x + w, bx + 7.4)
        if (b <= a) continue
        const k = rnd(row * 37 + bx)
        box(k > 0.5 ? `rgba(255,220,190,${(k - 0.5) * 0.34})` : `rgba(80,30,20,${(0.5 - k) * 0.3})`, a, yy, b - a, Math.min(3.4, y + h - yy))
      }
      box('rgba(250,228,205,.28)', x, yy + 3.4, w, 0.6)
    }
    else grain(x, y, w, h)
    box('rgba(255,250,235,.35)', x, y, 0.8, h); box('rgba(40,15,35,.25)', x + w - 0.6, y, 0.6, h)
    if (!plinth) return
    fill(x - 1, y + h - 9, w + 2, 9, '#a89a94', '#7b6c6c'); box('#c9bdb4', x - 1, y + h - 9, w + 2, 1)
    for (let bx = x + 5; bx < x + w; bx += 12) box('rgba(50,30,40,.3)', bx, y + h - 8, 0.7, 8)
  }

  // bandeau saillant et son ombre portée
  const cornice = (x, y, w, color = '#f4eadc') => {
    shadow(x + 1, y + 4, w, 6, 0.34)
    fill(x - 2, y, w + 4, 3, tone(color, 0.4), color); fill(x, y + 3, w, 2.4, tone(color, -0.14), tone(color, -0.3))
    for (let bx = x + 3; bx < x + w - 2; bx += 6) box(tone(color, -0.34), bx, y + 3, 2.6, 1.8)
  }

  // toit de tuiles en trapèze
  const roof = (x, y, w, h, inset, color) => {
    const cut = (yy) => (inset * (y - yy)) / h
    poly(grad(0, y - h, 0, y, [tone(color, 0.18), tone(color, -0.16)]), [[x, y], [x + w, y], [x + w - inset, y - h], [x + inset, y - h]])
    for (let row = 0, yy = y; yy > y - h + 2; row++, yy -= 4.6) {
      for (let tx = x + cut(yy) + (row % 2) * 2.6; tx < x + w - cut(yy) - 3; tx += 5.2) {
        oval(tone(color, -0.28), tx + 2.5, yy - 0.7, 2.6, 1.8); oval(tone(color, rnd(row * 29 + tx) * 0.22 - 0.06), tx + 2.4, yy - 1.7, 2.4, 1.8)
      }
    }
    fill(x + inset - 3, y - h - 3, w - inset * 2 + 6, 4, tone(color, 0.3), tone(color, -0.2))
    fill(x - 3, y, w + 6, 3.4, '#f1e4d2', '#bda590'); shadow(x, y + 3.4, w, 8, 0.4)
  }

  // ce qu'on voit derrière une vitre
  const inside = (on, x, y, w, h, scene, lit, seed) => {
    on.save(); on.beginPath(); on.rect(x, y, w, h); on.clip()
    box(grad(x, y, x, y + h, lit ? ['#ffe7ae', '#f2b061'] : ['#6d8aa4', '#34455f'], on), x, y, w, h, on)
    const dark = lit ? 'rgba(96,48,30,.8)' : 'rgba(16,20,38,.62)', soft = lit ? 'rgba(130,70,40,.42)' : 'rgba(16,20,38,.3)'
    scene?.({ x, y, w, h, on, dark, soft, box: (c, bx, by, bw, bh) => box(c, bx, by, bw, bh, on), oval: (c, cx, cy, rx, ry) => oval(c, cx, cy, rx, ry, on), seed })
    on.restore()
  }

  // fenêtre : embrasure, vitre, intérieur, reflet, croisillons, appui
  const win = (x, y, w, h, { scene, arch, shutters, flowers, curtain, frame = '#f7efe4', cross = true } = {}) => {
    const seed = x * 7 + y
    const path = (on, grow = 0) => {
      on.beginPath()
      if (arch) { const r = w / 2 + grow; on.moveTo(x - grow, y + h + grow); on.lineTo(x - grow, y + w / 2); on.arc(x + w / 2, y + w / 2, r, Math.PI, 0); on.lineTo(x + w + grow, y + h + grow) }
      else on.rect(x - grow, y - grow, w + grow * 2, h + grow * 2)
      on.closePath()
    }
    if (shutters) for (const sx of [x - 6.4, x + w + 1.4]) { fill(sx, y - 0.6, 5, h + 1.2, tone(shutters, 0.16), tone(shutters, -0.2)); for (let yy = y + 1.4; yy < y + h - 1; yy += 2.2) { box(tone(shutters, -0.34), sx + 0.8, yy, 3.4, 0.7); box(tone(shutters, 0.3), sx + 0.8, yy + 0.7, 3.4, 0.4) } }
    g.fillStyle = tone(frame, -0.28); path(g, 2.4); g.fill()
    g.fillStyle = frame; path(g, 1.6); g.fill()
    for (const [on, lit] of [[g, false], [e, true]]) {
      on.save(); path(on); on.clip()
      inside(on, x, y, w, h, scene, lit, seed)
      if (curtain) { const c = lit ? tone(curtain, 0.1) : tone(curtain, -0.12); for (const [a, dir] of [[x, 1], [x + w, -1]]) { poly(c, [[a, y], [a + dir * w * 0.34, y], [a + dir * w * 0.1, y + h * 0.56], [a + dir * w * 0.16, y + h], [a, y + h]], on); line(tone(curtain, -0.35), 0.5, [[a + dir * w * 0.12, y], [a + dir * w * 0.06, y + h * 0.6]], on) } }
      box('rgba(20,8,30,.3)', x, y, w, 1.8, on); box('rgba(20,8,30,.18)', x, y, 1.4, h, on)
      if (!lit) { poly('rgba(215,238,255,.2)', [[x, y + h * 0.62], [x + w * 0.62, y], [x + w * 0.88, y], [x, y + h * 0.88]], on); poly('rgba(215,238,255,.12)', [[x + w * 0.34, y + h], [x + w, y + h * 0.36], [x + w, y + h * 0.5], [x + w * 0.5, y + h]], on) }
      if (cross) { box(frame, x + w / 2 - 0.6, y, 1.2, h, on); box(frame, x, y + h * 0.36, w, 1.1, on) }
      on.restore()
    }
    // appui
    fill(x - 3, y + h + 1.4, w + 6, 2.4, '#fbf4ea', '#c5b2a2'); shadow(x - 2, y + h + 3.8, w + 4, 3.4, 0.36)
    if (flowers) { fill(x - 1, y + h - 1, w + 2, 4.6, '#a86b52', '#74453a'); for (let i = 0; i < w * 1.5; i++) { const fx = x + rnd(seed + i, w), fy = y + h - 1.4 - rnd(seed * 2 + i, 3.6); oval(i % 2 ? '#4f7244' : '#7fa05c', fx, fy + 0.8, 1.5, 1.1); if (i % 3 === 0) oval(i % 2 ? '#e8707c' : '#f5c65a', fx, fy - 0.4, 0.9) } }
  }

  // porte vitrée à deux battants, encadrement et marches
  const door = (color = '#7a4c42', { x = 67, w = 26, h = 44, frame = '#f4eadc', arch } = {}) => {
    const y = 180 - h
    if (arch) oval(frame, x + w / 2, y, w / 2 + 3.4, 11)
    fill(x - 3.4, y - 3.4, w + 6.8, h + 3.4, tone(frame, 0.2), tone(frame, -0.24))
    if (arch) { oval('#6d8aa4', x + w / 2, y, w / 2, 8); oval(frame, x + w / 2, y + 1, 1.2, 8); oval('#ffd78e', x + w / 2, y, w / 2 - 0.6, 7.4, e) }
    box('#1d0f18', x, y, w, h)
    for (const lx of [x + 0.6, x + w / 2 + 0.4]) {
      const lw = w / 2 - 1
      box(grad(lx, y, lx + lw, y + h, [tone(color, 0.18), color, tone(color, -0.24)]), lx, y + 0.8, lw, h - 1)
      for (const [on, lit] of [[g, false], [e, true]]) { inside(on, lx + 2, y + 4, lw - 4, h * 0.46, null, lit, lx); if (!lit) poly('rgba(215,238,255,.22)', [[lx + 2, y + 16], [lx + lw - 3, y + 4], [lx + lw - 2, y + 4], [lx + 2, y + 21]], on) }
      box(tone(color, -0.3), lx + 2, y + h * 0.66, lw - 4, h * 0.22); box(tone(color, 0.22), lx + 2, y + h * 0.88 - 0.6, lw - 4, 0.6)
    }
    for (const hx of [x + w / 2 - 2.4, x + w / 2 + 2.4]) { line('#c99a3c', 1.4, [[hx, y + h * 0.5], [hx, y + h * 0.62]]); line('#ffe9a8', 0.5, [[hx - 0.3, y + h * 0.5], [hx - 0.3, y + h * 0.6]]) }
    fill(x - 6, 175.6, w + 12, 2.2, '#d8cbc0', '#a8968c'); fill(x - 9, 177.8, w + 18, 2.2, '#c4b4aa', '#8c7a74')
  }

  // store à rayures, avec son ombre
  const awning = (x, y, w, a, b = '#fbf4ea') => {
    shadow(x, y + 9, w, 9, 0.4)
    const n = Math.round(w / 8), s = w / n
    for (let i = 0; i < n; i++) { const c = i % 2 ? b : a; poly(grad(0, y, 0, y + 10, [tone(c, -0.2), c]), [[x + 3 + i * (w - 6) / n, y], [x + 3 + (i + 1) * (w - 6) / n, y], [x + (i + 1) * s, y + 9], [x + i * s, y + 9]]); oval(c, x + (i + 0.5) * s, y + 9, s / 2, 3) }
    box('rgba(255,255,255,.35)', x + 3, y, w - 6, 0.8)
  }

  const bush = (x, y, rx, flower) => {
    oval('rgba(30,12,36,.25)', x + 2, 179, rx + 1, 2.4)
    for (let i = 0; i < rx * 7; i++) { const a = rnd(i + x, TAU), d = Math.sqrt(rnd(i * 3 + x)), lx = x + Math.cos(a) * d * rx, ly = y + Math.sin(a) * d * rx * 0.78; oval(ly < y - rx * 0.2 ? '#8db06a' : ly > y + rx * 0.3 ? '#3c5a3a' : '#5f8450', lx, ly, 2.3, 1.7) }
    if (flower) for (let i = 0; i < rx; i++) oval(flower, x - rx * 0.7 + rnd(i * 11 + x, rx * 1.4), y - rx * 0.6 + rnd(i * 17, rx), 1.1)
  }
  const pot = (x, y = 180, s = 1) => { poly('#b9644a', [[x - 5 * s, y - 9 * s], [x + 5 * s, y - 9 * s], [x + 3.6 * s, y], [x - 3.6 * s, y]]); box('#d9825f', x - 5.6 * s, y - 10 * s, 11.2 * s, 2 * s); for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.08 + i * 0.084); line(i % 2 ? '#4f7a46' : '#7ca45c', 1.6 * s, [[x, y - 9 * s], [x + Math.cos(a) * 6 * s, y - 9 * s + Math.sin(a) * 9 * s], [x + Math.cos(a) * 9 * s, y - 9 * s + Math.sin(a) * 12 * s]]) } }
  const sconce = (x, y) => { line('#3a2a34', 1.2, [[x, y - 5], [x, y - 2]]); poly('#3a2a34', [[x - 3.4, y - 2], [x + 3.4, y - 2], [x + 2.4, y + 4], [x - 2.4, y + 4]]); box('#f8e2a8', x - 1.8, y - 1, 3.6, 4); oval('#ffe9a8', x, y + 1, 3, 3.4, e) }
  const aircon = (x, y) => { fill(x, y, 13, 9, '#e8e6ea', '#aaa4b4'); oval('#6c6678', x + 4.6, y + 4.6, 3.2); oval('#c9c4d2', x + 4.6, y + 4.6, 1); for (let k = 1; k < 8; k += 1.8) box('#8a8498', x + 9, y + k, 3, 0.7); shadow(x, y + 9, 13, 5, 0.4) }
  const railing = (x, y, w, color = '#3a2a34') => { box(color, x, y, w, 1.6); box(color, x, y + 11, w, 1.4); for (let bx = x + 1; bx < x + w; bx += 4) box(color, bx, y, 0.8, 12) }

  return { box, poly, oval, line, grad, fill, shadow, grain, wall, cornice, roof, win, door, awning, bush, pot, sconce, aircon, railing }
}

/* ───────── Petites scènes vues à travers les vitres ───────── */
const person = ({ oval, box, dark }, x, y, s = 1) => { oval(dark, x, y, 2.6 * s, 3 * s); box(dark, x - 4 * s, y + 3 * s, 8 * s, 14 * s) }
const desks = (a) => { const { x, y, w, h, box, dark, soft, seed } = a; box(soft, x, y + h * 0.16, w, 1.4); person(a, x + w * (seed % 2 ? 0.3 : 0.68), y + h * 0.48, 0.8); box(dark, x, y + h * 0.76, w, 2.4); box(dark, x + w * (seed % 2 ? 0.55 : 0.12), y + h * 0.56, w * 0.28, h * 0.16) }
const shelves = ({ x, y, w, h, box, soft, seed }) => { for (let r = 0; r < 3; r++) { const by = y + h * (0.34 + r * 0.28); box(soft, x, by, w, 1.2); for (let i = 0, bx = x + 1; bx < x + w - 2; i++, bx += 2.6) box(['#a8505c', '#5d8a6a', '#c9a15a', '#4f6e98'][(i + seed + r) % 4], bx, by - 4 - ((i * 3 + seed) % 3), 2, 4 + ((i * 3 + seed) % 3)) } }
const hanging = (a) => { const { x, y, w, box, dark } = a; box(dark, x + w / 2 - 0.3, y, 0.6, 5); a.oval(dark, x + w / 2, y + 6, 3, 1.8); if (a.seed % 3 === 0) person(a, x + w * 0.3, y + a.h * 0.55, 0.8) }
const classroom = (a) => { const { x, y, w, h, box, oval, dark, seed } = a; if (seed % 2) { box('#2f5a46', x + 2, y + 4, w - 4, h * 0.34); box('rgba(255,255,255,.7)', x + 4, y + 8, w * 0.5, 0.7); box('rgba(255,255,255,.7)', x + 4, y + 11, w * 0.34, 0.7) } for (const k of [0.28, 0.72]) { oval(dark, x + w * k, y + h * 0.7, 2.2, 2.6); box(dark, x + w * k - 3, y + h * 0.78, 6, h) } }
const racks = ({ x, y, w, h, box, seed }) => { box('#121624', x, y, w, h); for (let bx = x + 1.6, k = 0; bx < x + w - 6; bx += 10, k++) { box('#2b3148', bx, y + 2, 8, h); for (let yy = y + 4; yy < y + h - 2; yy += 4) { box('#454d6a', bx + 1, yy, 6, 2.6); box((yy + k + seed) % 3 < 1 ? '#ffc76a' : '#7df0b0', bx + 1.6, yy + 0.8, 1, 1) } } }
const cabinets = ({ x, y, w, h, box, oval }) => { box('#1b1030', x, y, w, h); for (let bx = x + 2, k = 0; bx < x + w - 8; bx += 12, k++) { const c = ['#b0508c', '#3f7fb4', '#c08a3c'][k % 3]; box(c, bx, y + h * 0.2, 9, h); box('#0c0818', bx + 1, y + h * 0.32, 7, 8); box(['#ff9ac2', '#8fd8ff', '#9cf0b8'][k % 3], bx + 2, y + h * 0.36, 5, 4); box('#ffe9a8', bx + 1, y + h * 0.23, 7, 2); oval('#fdf8f2', bx + 3, y + h * 0.56, 1); oval('#e8606c', bx + 6, y + h * 0.56, 1) } }
const kanban = ({ x, y, w, h, box, dark }) => { box('#f7f1e8', x + 3, y + 3, w - 6, h * 0.62); for (let c = 0; c < 3; c++) { const cw = (w - 12) / 3, cx = x + 5 + c * (cw + 1); box(['#d4a5a5', '#e8c372', '#9caf88'][c], cx, y + 5, cw, 2.4); for (let r = 0; r < 3 - c % 2; r++) box(['#f4cdcd', '#f7e2ac', '#cfe0bd'][c], cx, y + 9 + r * 5, cw, 3.8) } box(dark, x, y + h * 0.82, w, h) }
const letters = ({ x, y, w, h, box, soft, dark }) => { for (let r = 0; r < 2; r++) for (let c = 0; c * 7 < w - 4; c++) { box(soft, x + 2 + c * 7, y + 3 + r * 7, 6, 6); if ((c + r) % 2) box('#fbf4ea', x + 3 + c * 7, y + 5 + r * 7, 4, 2.6) } box(dark, x, y + h * 0.78, w, h) }

/* ───────── Les bâtiments ───────── */
const PAINT = {
  // lycée : brique et enduit, toit de tuiles, horloge et drapeau
  school(k) {
    const { wall, roof, win, door, cornice, bush, sconce, oval, line, poly, box } = k
    wall(18, 58, 124, 122, '#efd6bb')
    roof(12, 58, 136, 26, 26, '#a9524c')
    poly('#efd6bb', [[62, 34], [98, 34], [80, 14]]); roof(60, 36, 40, 16, 20, '#a9524c')
    oval('#8a5a4a', 80, 47, 8.4); oval('#fdf8f2', 80, 47, 6.8); line('#24151c', 0.9, [[80, 42.6], [80, 47], [83.4, 48]])
    for (const x of [26, 52, 98, 124]) win(x, 72, 13, 24, { scene: classroom, shutters: '#5f8a5c' })
    win(73, 72, 14, 24, { scene: shelves, arch: true })
    cornice(18, 100, 124)
    wall(18, 122, 124, 58, '#c4775a', { brick: true })
    for (const x of [27, 111]) win(x, 134, 20, 26, { scene: classroom, flowers: true })
    door('#4f7a5c', { arch: true }); sconce(58, 142); sconce(102, 142)
    bush(20, 172, 10, '#f0a0b0'); bush(143, 172, 11, '#f5c65a')
    box('#8a5a4a', 140, 40, 1.4, 20)
  },
  // campus : bâtiment d'enseignement, galerie à colonnes et toit-terrasse planté
  campus({ wall, win, door, cornice, bush, aircon, fill, shadow, oval, box, railing }) {
    wall(12, 30, 136, 150, '#e9d6bf')
    fill(8, 22, 148, 9, '#8aa06c', '#56703f'); for (let x = 14; x < 154; x += 7) oval(x % 2 ? '#7d9a5e' : '#96b074', x, 22, 5, 4)
    aircon(24, 8); aircon(116, 8)
    for (let i = 0; i < 6; i++) { win(19 + i * 22, 38, 13, 20, { scene: i % 2 ? desks : shelves }); win(19 + i * 22, 68, 13, 20, { scene: i % 3 ? classroom : desks }) }
    cornice(12, 61, 136); railing(14, 82, 132); cornice(12, 93, 136)
    wall(12, 122, 136, 58, '#b96f55', { brick: true })
    for (const x of [21, 111]) win(x, 132, 28, 30, { scene: x < 60 ? kanban : desks })
    door('#3f5c6e', { frame: '#e9d6bf' })
    fill(54, 126, 52, 6, '#5d7a48', '#3f5530'); shadow(54, 132, 52, 8, 0.4)
    for (const x of [56, 101]) { fill(x, 132, 4, 48, '#fbf4ea', '#bda999'); box('#c5b2a2', x - 1, 132, 6, 2.4); box('#c5b2a2', x - 1, 177, 6, 3) }
    bush(14, 171, 11, '#f0a0b0'); bush(147, 170, 13, '#f5c65a')
  },
  // DIGIPLUS : tour vitrée, lobby au rez-de-chaussée
  office({ box, fill, poly, grad, win, door, shadow, oval, line, pot, cornice }) {
    fill(62, 8, 40, 12, '#7b86a8', '#56607e'); line('#46506c', 1.6, [[82, 8], [82, 1]]); oval('#e8606c', 82, 1.6, 1.6)
    poly('#323c5a', [[128, 18], [142, 26], [142, 180], [128, 180]])
    box(grad(32, 18, 128, 150, ['#6c7da4', '#4b5678']), 32, 18, 96, 162)
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) win(37 + i * 23, 25 + j * 24, 18, 19, { scene: desks, frame: '#c4cce0', cross: false })
    for (let i = 0; i <= 4; i++) fill(33.4 + i * 23, 18, 2.2, 104, '#dfe6f6', '#8a96b8')
    for (let j = 0; j <= 4; j++) { fill(32, 20 + j * 24, 96, 2.6, '#aab6d6', '#6b769a'); box('rgba(255,255,255,.2)', 128, 28 + j * 24, 14, 1.4) }
    fill(27, 16, 106, 5, '#e2a5ab', '#a86a76')
    cornice(30, 120, 100, '#c9cfe0')
    for (const x of [37, 101]) win(x, 134, 22, 40, { scene: hanging, frame: '#aab6d6' })
    door('#2f3a58', { frame: '#c4cce0' })
    fill(58, 128, 44, 5, '#e8ecf6', '#8a96b8'); shadow(58, 133, 44, 8, 0.45)
    pot(30, 180, 1.1); pot(132, 180, 1.1)
  },
  // mairie : colonnes, fronton et tour de l'horloge
  townhall({ wall, roof, win, door, cornice, oval, line, poly, box, fill, shadow }) {
    wall(14, 76, 132, 104, '#f2e6d4')
    roof(8, 76, 144, 20, 22, '#b06468')
    wall(58, 24, 44, 34, '#f2e6d4', { plinth: false, side: 6 }); cornice(56, 24, 48)
    roof(54, 24, 52, 15, 24, '#b06468'); line('#8a5a4a', 1.4, [[80, 9], [80, 2]]); oval('#eec76a', 80, 3, 2.4)
    oval('#8a5a4a', 80, 42, 11.6); oval('#fdf8f2', 80, 42, 9.4)
    for (let i = 0; i < 12; i++) oval('#24151c', 80 + Math.cos((i * Math.PI) / 6) * 7.4, 42 + Math.sin((i * Math.PI) / 6) * 7.4, 0.6)
    line('#24151c', 1, [[80, 35.6], [80, 42], [84.6, 42]])
    for (const x of [30, 116]) win(x, 86, 14, 24, { scene: desks, arch: true })
    poly('#fbf4ea', [[44, 118], [116, 118], [80, 82]]); poly('#dcc9b4', [[52, 115], [108, 115], [80, 87]]); oval('#c9a15a', 80, 103, 5); oval('#f2e6d4', 80, 103, 2.6)
    cornice(14, 118, 132)
    for (const x of [27, 120]) win(x, 134, 14, 30, { scene: letters, arch: true })
    door('#7a4c42', { arch: true })
    for (const x of [16, 47, 104, 137]) { shadow(x + 7, 126, 4, 48, 0.3); fill(x - 1, 123, 10, 4, '#fbf4ea', '#cbb49f'); for (let i = 0; i < 4; i++) box(['#e8dac6', '#fffaf2', '#f4eadc', '#d4c2ac'][i], x + i * 2, 127, 2, 48); fill(x - 1.6, 174, 11, 6, '#fbf4ea', '#b9a890') }
  },
  // TaskFlow : atelier de coworking, grande verrière et tableau visible à l'intérieur
  board({ wall, win, door, cornice, pot, fill, box, awning, sconce, line }) {
    wall(14, 40, 132, 140, '#c9805f', { brick: true })
    fill(10, 32, 144, 9, '#6e4a40', '#4a2f2c')
    line('#4a3a42', 1.6, [[50, 32], [50, 20]]); line('#4a3a42', 1.6, [[110, 32], [110, 20]])
    for (let i = 0; i < 5; i++) win(20 + i * 26, 50, 18, 34, { scene: i % 2 ? shelves : desks, frame: '#3a2e38', arch: true })
    cornice(14, 90, 132, '#e8d8c4')
    fill(18, 116, 124, 64, '#3a2e38', '#241a24')
    win(22, 126, 40, 48, { scene: kanban, frame: '#54444e', cross: false })
    win(98, 126, 40, 48, { scene: desks, frame: '#54444e', cross: false })
    for (const x of [42, 118]) box('#54444e', x - 0.6, 126, 1.2, 48)
    door('#54444e', { frame: '#54444e' })
    awning(20, 114, 44, '#d4a5a5'); awning(96, 114, 44, '#d4a5a5')
    sconce(14.5, 138); sconce(145.5, 138)
    pot(16, 180); pot(145, 180)
  },
  // Obsidian : salle d'arcade, fronton lumineux et bornes derrière la vitrine
  arcade({ wall, win, door, fill, box, poly, oval, line, shadow, awning }) {
    wall(16, 44, 128, 136, '#4d3a78')
    poly('#6a5298', [[30, 44], [44, 22], [116, 22], [130, 44]]); fill(30, 42, 100, 6, '#e2a5ab', '#8a5a86')
    fill(48, 28, 64, 14, '#1b1030', '#2c1c48'); for (let i = 0; i < 9; i++) oval(['#ff9ac2', '#8fd8ff', '#ffd27a'][i % 3], 52 + i * 7, 35, 1.8)
    for (const x of [26, 68, 110]) win(x, 58, 24, 26, { scene: cabinets, frame: '#8a74b8', cross: false })
    for (const [x, c] of [[19, '#ff6aa8'], [139, '#6ac8ff']]) { fill(x, 56, 3, 108, c, tone(c, -0.4)); oval(c, x + 1.5, 56, 2.4) }
    fill(20, 114, 120, 66, '#2a1c48', '#1b1030')
    win(24, 128, 37, 46, { scene: cabinets, frame: '#8a74b8', cross: false })
    win(99, 128, 37, 46, { scene: cabinets, frame: '#8a74b8', cross: false })
    door('#6a3f8a', { frame: '#8a74b8' })
    awning(22, 115, 41, '#b0508c', '#3f2a5c'); awning(97, 115, 41, '#3f7fb4', '#3f2a5c')
    line('#ff9ac2', 1.4, [[63, 130], [63, 176]]); line('#8fd8ff', 1.4, [[97, 130], [97, 176]]); shadow(16, 44, 128, 6, 0.3); box('#ffd27a', 16, 112, 128, 1.2)
  },
  // Local AI : centre de données, salle des serveurs derrière les baies vitrées
  servers({ wall, win, door, fill, box, oval, line, aircon, shadow }) {
    wall(12, 56, 136, 124, '#8a93ac')
    fill(9, 48, 148, 9, '#56607e', '#343c56')
    aircon(22, 36); aircon(40, 36); aircon(104, 36)
    for (const x of [136, 146]) { line('#46506c', 1.4, [[x, 48], [x, 20]]); oval('#e8606c', x, 20, 1.6) }
    oval('#c9d0e0', 74, 36, 12, 8); oval('#8a93ac', 72, 34, 9, 6); line('#46506c', 1.2, [[74, 36], [82, 28]])
    for (const x of [19, 63, 107]) win(x, 66, 34, 34, { scene: racks, frame: '#c9d0e0', cross: false })
    for (let x = 14; x < 146; x += 22) box('rgba(30,34,60,.35)', x, 58, 0.8, 120)
    fill(12, 106, 136, 14, '#3a4260', '#2a3048')
    for (const x of [19, 105]) win(x, 130, 36, 42, { scene: racks, frame: '#c9d0e0', cross: false })
    door('#3a4260', { frame: '#c9d0e0' })
    fill(97, 146, 5, 9, '#24283a', '#14161f'); box('#7df0b0', 98, 148, 3, 2); shadow(12, 120, 136, 7, 0.4)
    for (const [c, x] of [['#e8707c', 58], ['#8fd8ff', 102]]) line(c, 1, [[x, 120], [x, 176], [x + (x < 80 ? -8 : 8), 179]])
  },
  // La Poste : le bureau de poste et sa grande boîte aux lettres
  mail({ wall, roof, win, door, cornice, bush, fill, oval, box, poly, line }) {
    wall(24, 66, 112, 114, '#f4d58a')
    roof(18, 66, 124, 22, 24, '#56607e')
    for (const x of [36, 73, 110]) win(x, 78, 14, 24, { scene: x === 73 ? hanging : letters, shutters: '#4f7a8c' })
    cornice(24, 118, 112)
    for (const x of [30, 108]) win(x, 132, 22, 32, { scene: letters, flowers: true })
    door('#3f5c7a', { arch: true })
    oval('rgba(30,12,36,.25)', 148, 179, 12, 2.4)
    fill(137, 142, 20, 38, '#d9565c', '#93343e'); oval('#d9565c', 147, 142, 10, 7); oval('#ee7a7c', 144, 139, 5, 3)
    box('#24151c', 141, 148, 12, 2); poly('#fdf8f2', [[141, 155], [153, 155], [153, 163], [141, 163]]); line('#c9aaa0', 0.6, [[141, 155], [147, 160], [153, 155]])
    bush(20, 172, 10, '#f5c65a')
  },
  // AYA : pavillon de santé, dôme vert et rosace du cycle
  aya({ wall, win, door, cornice, bush, oval, box, poly, line, sconce, pot }) {
    oval('#1f7a44', 80, 48, 38, 28); oval('#2f9a5a', 74, 43, 28, 20); oval('#6fd495', 64, 36, 9, 5); box('#d9922e', 78, 8, 4, 14); oval('#fbbf4a', 80, 9, 4.4); oval('#fff3cc', 78.6, 7.6, 1.4)
    wall(18, 52, 124, 128, '#f6e0d0')
    cornice(16, 50, 128, '#d98a68')
    oval('#b96a4c', 80, 77, 21); oval('#fdf8f2', 80, 77, 18.6); oval('#f8dce0', 80, 77, 11)
    poly('#c4546e', [[80, 68], [85.6, 77], [74.4, 77]]); oval('#c4546e', 80, 78.6, 6); oval('#f0a0b0', 77.6, 77.6, 1.6, 2.6)
    for (const x of [28, 116]) win(x, 66, 16, 26, { scene: shelves, arch: true, curtain: '#f0a0b0' })
    cornice(18, 116, 124, '#d98a68')
    for (const x of [27, 109]) win(x, 132, 24, 32, { scene: hanging, arch: true, curtain: '#9fc08a', flowers: true })
    door('#1f8a4c', { arch: true }); sconce(57, 142); sconce(103, 142)
    for (const x of [20, 140]) line('#4f7a46', 1.4, [[x, 180], [x + (x < 80 ? 4 : -4), 140], [x, 116]])
    bush(20, 171, 12, '#f0a0b0'); bush(142, 171, 12, '#f0a0b0'); pot(54, 180, 0.8)
  },
  // Ohren : café-atelier d'allemand, grand casque sur le toit
  ohren({ wall, roof, win, door, cornice, bush, oval, line, awning, sconce }) {
    wall(20, 74, 120, 106, '#f4d898')
    roof(14, 74, 132, 24, 30, '#56648a')
    line('#3f3658', 7, [[52, 46], [54, 26], [66, 14], [80, 10], [94, 14], [106, 26], [108, 46]]); line('#7a6e9c', 1.6, [[58, 24], [68, 15], [80, 12]])
    for (const x of [52, 108]) { oval('#3f3658', x, 46, 9, 13); oval('#f5a524', x, 46, 5.4, 9); oval('#ffd27a', x - 1.6, 43, 1.8, 3) }
    for (const x of [30, 55, 93, 118]) win(x, 82, 12, 22, { scene: shelves, curtain: '#c4646a' })
    cornice(20, 118, 120)
    for (const x of [27, 107]) win(x, 137, 26, 30, { scene: desks, flowers: true })
    door('#56648a')
    awning(23, 123, 36, '#c4646a'); awning(101, 123, 36, '#c4646a'); sconce(62, 142); sconce(98, 142)
    bush(18, 172, 10, '#f5c65a'); bush(143, 172, 11, '#f0a0b0')
  },
  // licence cybersécurité : institut, grand bouclier et contrôle d'accès
  cyber({ wall, win, door, cornice, bush, poly, oval, box, line, fill, sconce }) {
    line('#56607e', 2, [[126, 46], [126, 10]]); for (const y of [16, 24]) line('#8a93ac', 1.4, [[118, y], [134, y]]); oval('#7df0b0', 126, 9, 1.8)
    wall(16, 46, 128, 134, '#4a6c78')
    cornice(14, 42, 132, '#7896a2')
    poly('#9cf0b8', [[60, 16], [100, 16], [98, 50], [80, 70], [62, 50]]); poly('#1f323a', [[64, 20], [96, 20], [94, 48], [80, 64], [66, 48]]); poly('#2f4a55', [[64, 20], [80, 20], [80, 64], [66, 48]])
    line('#dfe6f0', 3.4, [[73, 40], [73, 32], [77, 28], [83, 28], [87, 32], [87, 40]]); fill(69, 39, 22, 17, '#fbd978', '#c9952f'); oval('#1f323a', 80, 46, 2.8); box('#1f323a', 79, 46, 2, 6)
    for (const x of [24, 44, 103, 123]) { win(x, 56, 13, 22, { scene: desks }); win(x, 88, 13, 22, { scene: racks, cross: false }) }
    cornice(16, 116, 128, '#c9d0e0')
    for (const x of [25, 107]) win(x, 132, 28, 34, { scene: x < 60 ? desks : racks })
    door('#3f4a68', { frame: '#c9d0e0' }); sconce(58, 142)
    fill(98, 146, 6, 10, '#e8ecf6', '#8a93ac'); box('#3ecf84', 99.4, 148, 3.2, 3)
    bush(18, 171, 10, '#9cf0b8'); bush(143, 171, 11, '#9cf0b8')
  },
}

const cache = new Map()

// renvoie { day, night } pour un bâtiment
export function building(name) {
  let b = cache.get(name)
  if (b) return b
  const layer = () => { const c = document.createElement('canvas'); c.width = 328; c.height = 360; const g = c.getContext('2d'); g.scale(2, 2); return [c, g] }
  const [day, g] = layer(), [night, e] = layer()
  PAINT[name](kit(g, e))
  day.core = day
  b = { day, night }
  cache.set(name, b)
  return b
}
