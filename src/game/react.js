// Ce qui réagit à l'arrivée de Soleil : portes, drapeau, courrier, bannière « débloqué ».
import { drawText, textWidth } from './font'
import { glow } from './light'

const INK = '#24151c'
// portes : [x, y, largeur, hauteur] dans la toile du bâtiment (160 × 180)
const DOORS = { school: [70, 150, 16, 30], campus: [66, 152, 22, 28], office: [61, 157, 30, 23], townhall: [66, 148, 18, 28], arcade: [65, 146, 22, 26], aya: [69, 148, 24, 32], ohren: [70, 150, 20, 30], cyber: [66, 148, 26, 32] }

export function drawDoor(ctx, name, x, ground, open) {
  const door = DOORS[name]
  if (!door || open < 0.02) return
  const [dx, dy, w, h] = door
  const left = Math.round(x) - 76 + dx, top = ground - 180 + dy
  ctx.fillStyle = '#ffd98a'; ctx.fillRect(left, top, w, h)
  ctx.fillStyle = '#fff3cc'; ctx.fillRect(left + 3, top + 3, w - 6, h - 3)
  ctx.fillStyle = '#e0a860'; ctx.fillRect(left, top + h - 4, w, 4)
  const leaf = Math.round((w / 2) * (1 - open * 0.85))
  for (const lx of [left, left + w - leaf]) { ctx.fillStyle = INK; ctx.fillRect(lx, top, leaf, h); ctx.fillStyle = '#8a564a'; ctx.fillRect(lx + 1, top + 1, Math.max(0, leaf - 2), h - 1) }
}

export function lightDoor(ctx, name, x, ground, open, tick) {
  if (open < 0.05) return
  const door = DOORS[name]
  const cx = door ? Math.round(x) - 76 + door[0] + door[2] / 2 : Math.round(x)
  glow(ctx, cx, ground - 12, 34, 26, '255,210,130', 0.4 * open)
  glow(ctx, cx, ground + 3, 46, 9, '255,200,120', 0.6 * open)
  // flèche qui invite à entrer
  if (name === 'mail' || open < 0.9) return
  const top = ground - (door ? 180 - door[1] - 7 : name === 'servers' ? 46 : 58) + Math.round(Math.sin(tick / 9) * 2)
  for (let i = 0; i < 5; i++) { ctx.fillStyle = INK; ctx.fillRect(cx - 6 + i, top + 4 - i - 1, 12 - i * 2, 3) }
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#ffd9a0'; ctx.fillRect(cx - 4 + i, top + 3 - i, 8 - i * 2, 1) }
}

// boîte aux lettres : le drapeau se lève et des enveloppes s'envolent
export function drawMail(ctx, x, ground, open, tick) {
  if (open < 0.05) return
  const left = Math.round(x) - 76, top = ground - 180
  for (let i = 0; i < 5; i++) {
    const k = ((tick * 0.8 + i * 34) % 170) / 170
    const ex = Math.round(left + 76 + Math.sin(k * 6 + i) * 22 + k * 40), ey = Math.round(top + 96 - k * 90)
    ctx.globalAlpha = open * (1 - k)
    ctx.fillStyle = INK; ctx.fillRect(ex - 1, ey - 1, 13, 9)
    ctx.fillStyle = '#fdf8f2'; ctx.fillRect(ex, ey, 11, 7)
    ctx.fillStyle = '#c4646a'; ctx.fillRect(ex + 1, ey + 1, 2, 1); ctx.fillRect(ex + 3, ey + 2, 2, 1); ctx.fillRect(ex + 5, ey + 3, 1, 1); ctx.fillRect(ex + 6, ey + 2, 2, 1); ctx.fillRect(ex + 8, ey + 1, 2, 1)
  }
  ctx.globalAlpha = 1
}

export function drawBanner(ctx, x, ground, text, age) {
  if (age > 110) return
  const rise = Math.min(1, age / 12)
  const y = ground - 68 - Math.round(rise * 14)
  const half = Math.ceil(textWidth(text) / 2) + 6
  ctx.globalAlpha = Math.min(1, (110 - age) / 20)
  ctx.fillStyle = INK; ctx.fillRect(Math.round(x) - half - 1, y - 5, half * 2 + 2, 17)
  ctx.fillStyle = '#ffd9a0'; ctx.fillRect(Math.round(x) - half, y - 4, half * 2, 15)
  drawText(ctx, text, x, y, INK)
  ctx.globalAlpha = 1
}
