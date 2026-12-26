// Tout le décor est dessiné en rectangles : aucune image à charger, aucun personnage emprunté.
export const STEP = 300 // distance entre deux étapes, en pixels du jeu

// Personnage : foulard rose, lunettes relevées sur la tête, tunique rose.
const HERO = { f: '#eac3bd', d: '#c99a96', s: '#8d5a3b', e: '#1b100c', m: '#6e3a33', g: '#2b2226', l: '#cfe6ee', t: '#d99fa3', n: '#3a3550', w: '#faf7f2' }

const BODY = [
  '....ffffff....',
  '..ffffffffff..',
  '..fgggffgggf..',
  '.ffglgggglgff.',
  '.ffgggffgggff.',
  '.ffdssssssdff.',
  '.ffdsessesdff.',
  '.ffdssssssdff.',
  '.fffdsmmsdfff.',
  '..fffddddfff..',
  '..ffffffffff..',
  '..tdffffffdt..',
  '.stttfffftttS.',
  '.s.tttfftt.ts.',
  '.s.tttttttt.s.',
  '...tttttttt...',
]
const LEGS = {
  idle: ['....nn..nn....', '....nn..nn....', '....ww..ww....'],
  a: ['...nnn..nn....', '..nn.....nn...', '..ww......ww..'],
  b: ['......nnn.....', '......nnn.....', '......www.....'],
}

export function drawHero(ctx, x, ground, { frame, facing }) {
  const rows = BODY.concat(LEGS[frame])
  const s = 2
  ctx.save()
  ctx.translate(Math.round(x), Math.round(ground - rows.length * s))
  if (facing < 0) ctx.scale(-1, 1)
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c !== '.') { ctx.fillStyle = HERO[c.toLowerCase()]; ctx.fillRect((i - 7) * s, j * s, s, s) }
  }))
  ctx.restore()
}

// Le ciel suit le parcours : aube, jour, crépuscule, nuit.
const SKIES = [['#3b2a4a', '#e7a48f'], ['#7fa8b8', '#f3dcc7'], ['#6d4a6e', '#e59a7a'], ['#141327', '#3d3154']]
const mix = (a, b, t) => {
  const n = (h, i) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join(',')})`
}

export function drawSky(ctx, w, h, progress) {
  const f = progress * (SKIES.length - 1)
  const i = Math.min(Math.floor(f), SKIES.length - 2)
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, mix(SKIES[i][0], SKIES[i + 1][0], f - i))
  g.addColorStop(1, mix(SKIES[i][1], SKIES[i + 1][1], f - i))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const night = Math.max(0, (progress - 0.7) / 0.3)
  if (night) {
    ctx.fillStyle = `rgba(255,246,230,${night})`
    for (let k = 0; k < 60; k++) ctx.fillRect((k * 97) % w, (k * 53) % Math.round(h * 0.6), 1, 1)
  }
  // le soleil se couche au fil du niveau
  const sx = Math.round(w * (0.15 + progress * 0.7))
  const sy = Math.round(h * (0.62 - Math.sin(Math.PI * Math.min(progress, 0.85)) * 0.22))
  ctx.fillStyle = progress > 0.82 ? '#f1e9d8' : '#ffd9a0'
  for (let y = -14; y <= 14; y += 2) {
    const half = Math.round(Math.sqrt(196 - y * y) / 2) * 2
    ctx.fillRect(sx - half, sy + y, half * 2, 2)
  }
}

export function drawHills(ctx, w, ground, cam, depth, color, amp) {
  ctx.fillStyle = color
  for (let x = 0; x < w + 8; x += 8) {
    const wx = x + Math.floor((cam * depth) / 8) * 8
    const y = Math.round((Math.sin(wx / 71) + Math.sin(wx / 29) * 0.5 + 1.5) * amp / 4) * 4
    ctx.fillRect(x - ((cam * depth) % 8), ground - y - 12, 9, y + 12)
  }
}

export function drawGround(ctx, w, h, ground, cam) {
  ctx.fillStyle = '#4c3330'
  ctx.fillRect(0, ground, w, h - ground)
  ctx.fillStyle = '#9caf88'
  ctx.fillRect(0, ground, w, 5)
  for (let x = -(cam % 16); x < w; x += 16) {
    ctx.fillStyle = '#7f9468'
    ctx.fillRect(Math.round(x), ground + 5, 6, 3)
    ctx.fillStyle = '#5e413c'
    ctx.fillRect(Math.round(x) + 8, ground + 16, 5, 3)
    ctx.fillRect(Math.round(x) + 1, ground + 30, 4, 3)
  }
}

const box = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
const windows = (ctx, x, y, cols, rows, lit) => {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) box(ctx, lit ? '#ffd9a0' : '#5d6f86', x + i * 16, y + j * 16, 9, 10)
}
const roof = (ctx, c, x, y, w) => { for (let k = 0; k < 5; k++) box(ctx, c, x + k * 7, y - k * 5, w - k * 14, 5) }

// x = centre du décor, g = niveau du sol, tick = horloge d'animation
export const SCENERY = {
  start(ctx, x, g) {
    box(ctx, '#e8d5d0', x - 2, g - 70, 4, 70)
    box(ctx, '#d4a5a5', x + 2, g - 70, 30, 18)
  },
  school(ctx, x, g, tick, lit) {
    box(ctx, '#e8cdb8', x - 44, g - 54, 88, 54); roof(ctx, '#8f5656', x - 50, g - 59, 100)
    windows(ctx, x - 36, g - 44, 5, 1, lit); box(ctx, '#5e413c', x - 7, g - 22, 14, 22)
  },
  campus(ctx, x, g, tick, lit) {
    box(ctx, '#d9c3b0', x - 52, g - 70, 104, 70); box(ctx, '#55693f', x - 56, g - 76, 112, 8)
    windows(ctx, x - 44, g - 60, 6, 2, lit); box(ctx, '#5e413c', x - 8, g - 22, 16, 22)
  },
  office(ctx, x, g, tick, lit) {
    box(ctx, '#56617a', x - 30, g - 104, 60, 104); box(ctx, '#d4a5a5', x - 34, g - 110, 68, 7)
    windows(ctx, x - 22, g - 94, 3, 5, lit)
  },
  townhall(ctx, x, g, tick) {
    box(ctx, '#efe2d2', x - 50, g - 56, 100, 56); roof(ctx, '#b98080', x - 54, g - 61, 108)
    for (let i = 0; i < 5; i++) box(ctx, '#c9b39f', x - 40 + i * 19, g - 50, 6, 50)
    box(ctx, '#e8d5d0', x - 1, g - 108, 2, 30)
    box(ctx, '#9caf88', x + 1, g - 108 + (Math.floor(tick / 18) % 2), 18, 10)
  },
  board(ctx, x, g, tick) {
    box(ctx, '#5e413c', x - 40, g - 20, 5, 20); box(ctx, '#5e413c', x + 35, g - 20, 5, 20)
    box(ctx, '#faf7f2', x - 48, g - 80, 96, 60)
    const col = ['#d4a5a5', '#ffd9a0', '#9caf88']
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - ((i + Math.floor(tick / 40)) % 3); j++) box(ctx, col[i], x - 42 + i * 30, g - 72 + j * 16, 24, 11)
  },
  arcade(ctx, x, g, tick) {
    box(ctx, '#3a2b55', x - 24, g - 76, 48, 76); box(ctx, '#d4a5a5', x - 28, g - 86, 56, 11)
    box(ctx, '#10131f', x - 18, g - 66, 36, 28)
    box(ctx, '#9caf88', x - 16 + ((tick / 2) % 28), g - 62 + Math.abs(((tick / 3) % 36) - 18), 4, 4)
    box(ctx, '#ffd9a0', x - 12, g - 30, 6, 4); box(ctx, '#d4a5a5', x + 6, g - 30, 6, 4)
  },
  servers(ctx, x, g, tick) {
    for (let r = -1; r <= 1; r++) {
      box(ctx, '#2b2f3d', x + r * 34 - 14, g - 82, 28, 82)
      for (let j = 0; j < 7; j++) {
        box(ctx, '#454b5e', x + r * 34 - 11, g - 76 + j * 10, 22, 6)
        box(ctx, (j + r + Math.floor(tick / 14)) % 3 ? '#9caf88' : '#ffd9a0', x + r * 34 + 6, g - 74 + j * 10, 3, 2)
      }
    }
  },
  mail(ctx, x, g, tick) {
    box(ctx, '#5e413c', x - 3, g - 34, 6, 34); box(ctx, '#d4a5a5', x - 22, g - 58, 44, 26)
    box(ctx, '#8f5656', x - 16, g - 50, 20, 3)
    box(ctx, '#ffd9a0', x + 22, g - 72 + (Math.floor(tick / 30) % 2) * 3, 4, 20); box(ctx, '#ffd9a0', x + 26, g - 72 + (Math.floor(tick / 30) % 2) * 3, 12, 8)
  },
}
