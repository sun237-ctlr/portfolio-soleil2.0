// Tout le décor est dessiné en rectangles : aucune image à charger, aucun personnage emprunté.
export const STEP = 300 // distance entre deux étapes, en pixels du jeu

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
  const rect = (c, x, y, rw, rh) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), y, rw, rh) }
  rect('#4b2f33', 0, ground, w, h - ground)
  rect('#9caf88', 0, ground, w, 4)
  rect('#c2d3a8', 0, ground, w, 1)
  rect('#6f8558', 0, ground + 4, w, 3)
  rect('#3a2228', 0, ground + 7, w, 2)
  const first = Math.floor(cam / 24) - 1
  for (let i = first; i < first + Math.ceil(w / 24) + 3; i++) {
    const x = i * 24 - cam
    const n = Math.abs((i * 7919) % 97) // motif stable mais irrégulier
    rect('#9caf88', x + (n % 14), ground - 3, 1, 3)
    rect('#9caf88', x + (n % 14) + 2, ground - 2, 1, 2)
    rect('#6f8558', x + (n % 19), ground + 7, 3, 2 + (n % 3))
    if (n % 6 === 0) { rect('#24151c', x + 8, ground - 7, 1, 7); rect(n % 12 ? '#f0c2c2' : '#f5dfa6', x + 7, ground - 9, 3, 3) }
    for (let row = 0; row < 3; row++) {
      const sx = x + ((n * (row + 3)) % 17)
      const sy = ground + 13 + row * 11 + (n % 4)
      rect('#62414a', sx, sy, 5 + (n % 4), 3)
      rect('#7a545a', sx, sy, 4, 1)
    }
  }
}
