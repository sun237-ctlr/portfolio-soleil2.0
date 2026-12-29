// Les passants : ils traversent la ville derrière Soleil et les habitants.
import { figure, place } from './human'
import { WALKERS } from './cast'

const wrap = (v, size) => ((v % size) + size) % size

// [type, position de départ, vitesse (négative : vers la gauche)]
const PEOPLE = [[0, 120, 0.22], [1, 620, -0.3], [2, 1150, 0.5], [3, 1650, 0.4]]

export function drawWalkers(ctx, w, ground, cam, tick, progress = 0) {
  for (const [kind, start, speed] of PEOPLE) {
    const x = wrap(start + tick * speed - cam, 2000) - 100
    if (x < -40 || x > w + 40) continue
    const look = WALKERS[kind]
    const pose = { gait: tick ? (kind === 0 || kind === 1 ? 0.7 : 1) : 0, run: 0, phase: Math.floor(((tick * Math.abs(speed)) / (look.kid ? 20 : 30) + kind * 0.3) * 24) / 24, t: 0, flow: 0.3, blink: (tick + kind * 50) % 210 > 203, ...look.carry }
    ctx.fillStyle = 'rgba(20,10,20,.22)'; ctx.beginPath(); ctx.ellipse(x, ground, 8, 2, 0, 0, Math.PI * 2); ctx.fill()
    place(ctx, figure(`walk${kind}`, look, pose, progress), x, ground + 0.5, { flip: speed < 0, size: 0.8 })
  }
}
