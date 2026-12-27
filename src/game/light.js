// Lumière et profondeur : ciel, soleil, lune, montagne, ombres du soir, halos et premier plan.
import { STEP } from './draw'

const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const clamp = (v) => Math.min(1, Math.max(0, v))
const wrap = (v, size) => ((v % size) + size) % size

// couleur à un moment du parcours, à partir de repères [moment, '#rrggbb' ou [r, v, b, a]]
export function at(keys, p) {
  let i = 0
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++
  const [pa, a] = keys[i], [pb, b] = keys[i + 1]
  const t = clamp((p - pa) / (pb - pa))
  const A = typeof a === 'string' ? hex(a) : a, B = typeof b === 'string' ? hex(b) : b
  const c = A.map((v, k) => v + (B[k] - v) * t)
  return `rgb${c.length > 3 ? 'a' : ''}(${c.map((v, k) => (k < 3 ? Math.round(v) : v.toFixed(2))).join(',')})`
}

export const nightAt = (p) => clamp((p - 0.62) / 0.24)

// aube, matin, après-midi, or du soir, coucher, crépuscule, nuit
const TOP = [[0, '#2f2858'], [0.2, '#5f97c4'], [0.44, '#5b8fc0'], [0.6, '#53508f'], [0.7, '#34285a'], [0.8, '#1c1a40'], [0.9, '#0b0c22'], [1, '#0b0c22']]
const MID = [[0, '#8a5f80'], [0.2, '#9cc3d4'], [0.44, '#a9c2cc'], [0.6, '#e07a6a'], [0.7, '#a8476e'], [0.8, '#46305f'], [0.9, '#191a3d'], [1, '#191a3d']]
const LOW = [[0, '#f2b08c'], [0.2, '#f6dfc4'], [0.44, '#f5d0a8'], [0.6, '#ffc36b'], [0.7, '#ff8a55'], [0.8, '#a85668'], [0.9, '#3a355f'], [1, '#3a355f']]
const SUN = [[0, '#ffc08a'], [0.2, '#fff1c4'], [0.44, '#ffe3a0'], [0.6, '#ffb45c'], [0.7, '#ff6a45'], [1, '#ff6a45']]
const HILL = [[0, '#7d5a80'], [0.2, '#86a3b8'], [0.44, '#8a9fb2'], [0.6, '#a5607c'], [0.7, '#6d3a68'], [0.8, '#33274e'], [0.9, '#17173a'], [1, '#17173a']]
// voile posé sur la rue et les bâtiments
const SHADE = [[0, [110, 50, 100, 0.16]], [0.2, [110, 50, 100, 0]], [0.44, [255, 150, 70, 0]], [0.6, [255, 110, 50, 0.16]], [0.72, [110, 35, 95, 0.3]], [0.86, [16, 18, 58, 0.5]], [1, [16, 18, 58, 0.5]]]

const glows = new Map()
// halo de lumière : s'ajoute aux couleurs déjà dessinées
export function glow(ctx, x, y, rx, ry, rgb, alpha) {
  if (alpha <= 0.01) return
  let c = glows.get(rgb)
  if (!c) {
    c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, `rgba(${rgb},1)`); grad.addColorStop(0.35, `rgba(${rgb},.45)`); grad.addColorStop(1, `rgba(${rgb},0)`)
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
    glows.set(rgb, c)
  }
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = Math.min(1, alpha)
  ctx.drawImage(c, x - rx, y - ry, rx * 2, ry * 2)
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function disc(ctx, color, cx, cy, radius) {
  ctx.fillStyle = color
  for (let y = -radius; y < radius; y++) {
    const half = Math.round(Math.sqrt(radius * radius - (y + 0.5) * (y + 0.5)))
    ctx.fillRect(cx - half, cy + y, half * 2, 1)
  }
}

export function sunPlace(w, h, ground, p) {
  const horizon = ground - 62
  const up = Math.sin(Math.PI * clamp((p + 0.06) / 0.76))
  return { x: Math.round(w * (0.1 + p * 0.95)), y: Math.round(horizon - up * (horizon - h * 0.2) + (p > 0.68 ? (p - 0.68) * 260 : 0)), up, color: at(SUN, p) }
}

export function drawSky(ctx, w, h, ground, p, tick) {
  const g = ctx.createLinearGradient(0, 0, 0, ground - 40)
  g.addColorStop(0, at(TOP, p)); g.addColorStop(0.55, at(MID, p)); g.addColorStop(1, at(LOW, p))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const night = nightAt(p)
  if (night) {
    for (let k = 0; k < 90; k++) {
      const twinkle = 0.55 + 0.45 * Math.sin(tick / 22 + k * 2.4)
      ctx.fillStyle = `rgba(255,246,230,${(night * twinkle).toFixed(2)})`
      ctx.fillRect((k * 97 + 13) % w, (k * 53 + 7) % Math.max(1, Math.round(ground * 0.6)), k % 11 ? 1 : 2, k % 11 ? 1 : 2)
    }
  }
  const sun = sunPlace(w, h, ground, p)
  if (p < 0.76) {
    const low = 1 - sun.up
    const rgb = p > 0.5 ? '255,130,70' : '255,214,150'
    glow(ctx, sun.x, sun.y, 70 + low * 90, 55 + low * 40, rgb, 0.3 + low * 0.4)
    disc(ctx, sun.color, sun.x, sun.y, Math.round(11 + low * 8))
    // rayons du soir
    const rays = clamp(1 - Math.abs(p - 0.6) / 0.12)
    if (rays) {
      ctx.fillStyle = `rgba(255,190,110,${(0.07 * rays).toFixed(3)})`
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (1.08 + i * 0.14) + Math.sin(tick / 90 + i) * 0.03
        ctx.beginPath(); ctx.moveTo(sun.x, sun.y)
        ctx.lineTo(sun.x + Math.cos(a) * w, sun.y + Math.sin(a) * w)
        ctx.lineTo(sun.x + Math.cos(a + 0.06) * w, sun.y + Math.sin(a + 0.06) * w)
        ctx.fill()
      }
    }
  }
  const moonUp = clamp((p - 0.73) / 0.27)
  if (moonUp) {
    const mx = Math.round(w * (0.68 + moonUp * 0.12)), my = Math.round(ground - 120 - moonUp * ground * 0.28)
    glow(ctx, mx, my, 46, 46, '170,185,255', 0.35 * moonUp)
    disc(ctx, '#f4ecdc', mx, my, 10)
    disc(ctx, '#ded3c4', mx - 3, my - 2, 3); disc(ctx, '#ded3c4', mx + 3, my + 4, 2)
  }
}

// le mont Cameroun, très loin derrière la ville
export function drawMountain(ctx, w, ground, cam, p) {
  const base = ground - 50
  const center = w * 0.72 - cam * 0.03
  ctx.fillStyle = at(HILL, p)
  for (let x = 0; x < w; x += 3) {
    const d = x - center
    const tall = Math.round(20 + Math.max(0, 62 - Math.abs(d) * 0.3) + Math.max(0, 34 - Math.abs(d + 260) * 0.25) + Math.sin((x + cam * 0.03) / 23) * 3)
    ctx.fillRect(x, base - tall, 3, tall)
  }
}

export const shadeAt = (p) => at(SHADE, p)

export function shade(ctx, w, h, p) {
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = at(SHADE, p)
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
}

// réverbères de rue : un par étape
const eachLamp = (w, cam, fn) => {
  for (let i = Math.floor((cam - 300) / STEP); i * STEP - cam < w + 60; i++) {
    const x = Math.round(i * STEP + 128 - cam)
    if (x > -60) fn(x)
  }
}

export function drawLamps(ctx, w, ground, cam) {
  eachLamp(w, cam, (x) => {
    ctx.fillStyle = '#24151c'; ctx.fillRect(x - 1, ground - 86, 4, 86); ctx.fillRect(x - 3, ground - 4, 8, 4); ctx.fillRect(x, ground - 86, 14, 3); ctx.fillRect(x + 9, ground - 84, 9, 5)
    ctx.fillStyle = '#6b5a66'; ctx.fillRect(x, ground - 85, 1, 81)
    ctx.fillStyle = '#efe4da'; ctx.fillRect(x + 10, ground - 80, 7, 2)
  })
}

export function lampLight(ctx, w, ground, cam, night) {
  if (!night) return
  eachLamp(w, cam, (x) => {
    const lx = x + 13
    ctx.fillStyle = `rgba(255,214,140,${(0.09 * night).toFixed(3)})`
    ctx.beginPath(); ctx.moveTo(lx - 4, ground - 78); ctx.lineTo(lx + 4, ground - 78); ctx.lineTo(lx + 30, ground); ctx.lineTo(lx - 30, ground); ctx.fill()
    glow(ctx, lx, ground - 79, 17, 17, '255,220,150', 0.9 * night)
    glow(ctx, lx, ground + 2, 40, 9, '255,190,110', 0.55 * night)
    ctx.fillStyle = `rgba(255,246,210,${night})`; ctx.fillRect(lx - 3, ground - 80, 7, 2)
  })
}

// phares : faisceau devant le véhicule (dir = sens de la marche)
export function headlight(ctx, x, y, dir, ground, night) {
  if (!night) return
  ctx.fillStyle = `rgba(255,236,180,${(0.16 * night).toFixed(3)})`
  ctx.beginPath(); ctx.moveTo(x, y - 2); ctx.lineTo(x + dir * 70, y - 6); ctx.lineTo(x + dir * 70, ground + 2); ctx.lineTo(x, y + 2); ctx.fill()
  glow(ctx, x, y, 10, 10, '255,236,180', 0.9 * night)
  glow(ctx, x + dir * 48, ground + 1, 34, 7, '255,220,150', 0.45 * night)
}

export function fireflies(ctx, w, ground, cam, tick, night) {
  if (night < 0.5 || !tick) return
  for (let i = 0; i < 18; i++) {
    const x = Math.round(wrap(i * 131 - cam * 0.9 + Math.sin(tick / 47 + i) * 14, w + 40) - 20)
    const y = Math.round(ground - 12 - ((i * 29) % 46) + Math.sin(tick / 29 + i * 3) * 6)
    const a = Math.max(0, Math.sin(tick / 18 + i * 1.7)) * night
    if (a < 0.1) continue
    glow(ctx, x, y, 5, 5, '220,255,140', a)
    ctx.fillStyle = `rgba(240,255,190,${a.toFixed(2)})`; ctx.fillRect(x, y, 1, 1)
  }
}

// premier plan : poteaux, câbles et herbes qui défilent plus vite que la marche
export function drawForeground(ctx, w, h, ground, cam, tick, focus) {
  const fast = cam * 1.5
  const span = 620
  const dark = '#1d1018'
  for (let i = Math.floor(fast / span) - 1; i * span - fast < w + 40; i++) {
    const x = Math.round(i * span + 410 - fast)
    const top = ground - 148
    ctx.strokeStyle = 'rgba(29,16,24,.6)'
    ctx.lineWidth = 1
    for (const [dy, sag] of [[4, 24], [12, 30]]) { ctx.beginPath(); ctx.moveTo(x, top + dy); ctx.quadraticCurveTo(x + span / 2, top + dy + sag * 2, x + span, top + dy); ctx.stroke() }
    if (x < -20 || x > w + 20) continue
    // le poteau s'efface quand il passe devant la scène principale
    ctx.globalAlpha = Math.min(1, Math.max(0.16, (Math.abs(x - focus) - 60) / 50))
    ctx.fillStyle = dark
    ctx.fillRect(x - 3, top, 6, h - top); ctx.fillRect(x - 13, top + 3, 26, 3); ctx.fillRect(x - 11, top + 11, 22, 3)
    ctx.fillStyle = '#4a2f3a'; ctx.fillRect(x - 2, top, 1, h - top)
    ctx.globalAlpha = 1
  }
  ctx.fillStyle = dark
  for (let i = Math.floor(fast / 46) - 1; i * 46 - fast < w + 30; i++) {
    const n = Math.abs((i * 6007) % 89)
    if (n % 3 === 0) continue
    const x = i * 46 - fast
    const sway = Math.round(Math.sin(tick / 30 + i))
    for (let b = 0; b < 7; b++) {
      const tall = 7 + ((n * (b + 2)) % 13)
      ctx.fillRect(Math.round(x + b * 3), h - tall, 2, tall)
      ctx.fillRect(Math.round(x + b * 3 + (b < 3 ? -1 : 1) + sway), h - tall - 2, 1, 3)
    }
  }
}
