// Les passants : ils traversent la ville derrière Soleil et les habitants.
import { sprite } from './sprites'

const wrap = (v, size) => ((v % size) + size) % size

// porteuse d'eau, vendeur au plateau, employé pressé, enfant au ballon
const walker = (kind, step) => sprite(`walker${kind}-${step}`, 26, 52, (r) => {
  const [cloth, skin, legs] = [['#c4646a', '#76482f', '#a9668a'], ['#7f9c62', '#94603f', '#453d5e'], ['#a9c8d8', '#6e4630', '#35384a'], ['#e8c372', '#8a5a3c', '#453d5e']][kind]
  const small = kind === 3 ? 9 : 0
  const spread = step ? 3 : 0
  r(legs, 10 - spread, 39 + small / 2, 3, 10 - small / 2); r(legs, 14 + spread, 39 + small / 2, 3, 10 - small / 2)
  r('#f4ece2', 9 - spread, 49, 5, 2); r('#f4ece2', 14 + spread, 49, 5, 2)
  r(cloth, 9, 25 + small, 9, 15 - small / 2); r(skin, 7 + spread, 27 + small, 3, 9 - small / 3)
  r(skin, 10, 15 + small, 8, 10); r('#1d100c', 10, 13 + small, 8, 4); r('#1d100c', 15, 19 + small, 1, 2)
  if (kind === 0) { r(cloth, 7, 36, 13, 8); r('#e8c372', 8, 9, 12, 4); r('#d9d2c8', 6, 5, 16, 5); r('#8fc0dc', 8, 2, 12, 4); r(skin, 17, 12, 2, 15) }
  if (kind === 1) { r('#a67c5b', 4, 9, 20, 3); for (let i = 0; i < 6; i++) r(['#e8a33c', '#7f9c62', '#e8d26a'][i % 3], 5 + i * 3, 5 + (i % 2), 3, 4); r(skin, 18, 13, 2, 14) }
  if (kind === 2) { r('#fdf8f2', 12, 25, 3, 4); r('#c4646a', 13, 26, 1, 9); r('#6b4a32', 17 - spread, 36, 8, 6) }
  if (kind === 3) { r('#8b8b9a', 20, 8, 1, 26); r('#c4646a', 17, 1, 7, 8); r('#f0a0a0', 18, 2, 2, 2) }
})

// [type, position de départ, vitesse (négative : vers la gauche)]
const PEOPLE = [[0, 120, 0.22], [1, 520, -0.3], [2, 900, 0.55], [3, 1400, 0.42], [0, 1900, -0.2], [1, 2250, 0.26]]

export function drawWalkers(ctx, w, ground, cam, tick) {
  for (const [kind, start, speed] of PEOPLE) {
    const x = Math.round(wrap(start + tick * speed - cam, 1300) - 100)
    if (x < -30 || x > w + 30) continue
    const img = walker(kind, tick ? Math.floor(tick / (kind === 2 ? 9 : 14)) % 2 : 0)
    ctx.fillStyle = 'rgba(20,10,20,.22)'; ctx.fillRect(x - 8, ground - 1, 16, 3)
    ctx.save(); ctx.translate(x, ground - 51); if (speed < 0) ctx.scale(-1, 1); ctx.drawImage(img, -13, 0); ctx.restore()
  }
}
