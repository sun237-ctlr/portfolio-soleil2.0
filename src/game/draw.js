// Tout le décor est dessiné en rectangles : aucune image à charger, aucun personnage emprunté.
export const STEP = 300 // distance entre deux étapes, en pixels du jeu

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
