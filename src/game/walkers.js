// Les passants : ils traversent la ville derrière Soleil et les habitants.
import { sprite } from './sprites'
import { paintWalker } from './people'
import { tinted } from './tint'

const wrap = (v, size) => ((v % size) + size) % size

const walker = (kind, step) => sprite(`walker${kind}-${step}`, 56, 112, (r) => paintWalker(r, kind, step))

// [type, position de départ, vitesse (négative : vers la gauche)]
const PEOPLE = [[0, 120, 0.22], [1, 520, -0.3], [2, 900, 0.55], [3, 1400, 0.42], [0, 1900, -0.2], [1, 2250, 0.26]]

export function drawWalkers(ctx, w, ground, cam, tick, progress = 0) {
  for (const [kind, start, speed] of PEOPLE) {
    const x = Math.round(wrap(start + tick * speed - cam, 1300) - 100)
    if (x < -30 || x > w + 30) continue
    const img = walker(kind, tick ? Math.floor(tick / (kind === 2 ? 9 : 14)) % 2 : 0)
    ctx.fillStyle = 'rgba(20,10,20,.22)'; ctx.fillRect(x - 8, ground - 1, 16, 3)
    ctx.save(); ctx.translate(x, ground - 55); if (speed < 0) ctx.scale(-1, 1); ctx.drawImage(tinted(img, progress), -14, 0, 28, 56); ctx.restore()
  }
}
