// Ce qui réagit à l'arrivée de Soleil : portes, drapeau, courrier, bannière « débloqué ».
import { drawText, textWidth } from './font'
import { glow } from './light'

const INK = '#24151c'
// couleur des battants ; toutes les portes sont au même endroit : [x, y, largeur, hauteur]
const DOOR = [67, 136, 26, 44]
const LEAF = { school: '#4f7a5c', campus: '#3f5c6e', office: '#2f3a58', townhall: '#7a4c42', board: '#54444e', arcade: '#6a3f8a', servers: '#3a4260', mail: '#3f5c7a', aya: '#1f8a4c', ohren: '#56648a', cyber: '#3f4a68' }

export function drawDoor(ctx, name, x, ground, open) {
  if (!LEAF[name] || open < 0.02) return
  const [dx, dy, w, h] = DOOR
  const left = Math.round(x) - 76 + dx, top = ground - 180 + dy
  const inner = ctx.createLinearGradient(0, top, 0, top + h)
  inner.addColorStop(0, '#fff0c4'); inner.addColorStop(1, '#f0b060')
  ctx.fillStyle = inner; ctx.fillRect(left, top, w, h - 4)
  ctx.fillStyle = 'rgba(120,70,30,.35)'; ctx.fillRect(left, top + h - 14, w, 10)
  // les battants pivotent vers l'intérieur
  const leaf = (w / 2) * (1 - open * 0.82)
  for (const [from, dir] of [[left, 1], [left + w, -1]]) {
    ctx.fillStyle = LEAF[name]
    ctx.beginPath(); ctx.moveTo(from, top); ctx.lineTo(from + dir * leaf, top + open * 3); ctx.lineTo(from + dir * leaf, top + h - 4 - open * 3); ctx.lineTo(from, top + h - 4); ctx.fill()
    ctx.fillStyle = 'rgba(255,230,170,.5)'; if (leaf > 4) ctx.fillRect(from + (dir > 0 ? 2 : -leaf + 2), top + 7, leaf - 4, 15)
  }
}

export function lightDoor(ctx, name, x, ground, open, tick) {
  if (open < 0.05) return
  const cx = Math.round(x) - 76 + DOOR[0] + DOOR[2] / 2
  glow(ctx, cx, ground - 12, 34, 26, '255,210,130', 0.4 * open)
  glow(ctx, cx, ground + 3, 46, 9, '255,200,120', 0.6 * open)
  // flèche qui invite à entrer
  if (name === 'mail' || open < 0.9) return
  const top = ground - 38 + Math.round(Math.sin(tick / 9) * 2)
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
