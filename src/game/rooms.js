// L'intérieur de chaque lieu : une salle de 200 × 110 dessinée par le code, avec un écran animé.
import { drawText } from './font'
import { drawHero } from './sprites'
import { person } from './life'

export const ROOM_W = 200
export const ROOM_H = 110
const INK = '#24151c'

export function drawRoom(ctx, room, npc, tick) {
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.imageSmoothingEnabled = false
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
  const text = (s, x, y, c) => drawText(ctx, s, x, y, c)
  const [wall, stripe, floor, joint] = {
    school: ['#d9b99a', '#cfac8c', '#8a5a44', '#6e4434'], campus: ['#b9c6b0', '#adbba4', '#6f6a7a', '#57526a'], office: ['#8f9bb8', '#8591ae', '#4f4a62', '#3d3950'],
    townhall: ['#eaddca', '#dfd0bb', '#9a6a58', '#7c5042'], board: ['#c99a80', '#bd8d74', '#7a5240', '#5c3c2e'], arcade: ['#2c2244', '#342850', '#1a1430', '#4a3a70'], servers: ['#2e3448', '#343b52', '#1c2030', '#454d68'],
  }[room]
  box(wall, 0, 0, 200, 86)
  for (let x = 6; x < 200; x += 16) box(stripe, x, 0, 6, 86)
  box(floor, 0, 86, 200, 24); box(joint, 0, 86, 200, 2)
  for (let y = 93; y < 110; y += 8) { box(joint, 0, y, 200, 1); for (let x = (y % 16) * 3; x < 200; x += 36) box(joint, x, y - 7, 1, 7) }

  // l'écran (ou le tableau) au mur
  const frame = room === 'school' ? '#8a564a' : INK
  box(frame, 44, 8, 112, 66); box(room === 'school' ? '#2f4a3a' : '#fdf8f2', 47, 11, 106, 60)

  if (room === 'school') {
    const steps = [['E=MC+C', 54, 18], ['A+B=C', 62, 32], ['BAC C', 56, 50]]
    steps.forEach(([s, x, y], i) => text(s.slice(0, Math.max(0, Math.floor(tick / 5) % 90 - i * 14)), x + s.length * 3, y, '#eef3e6'))
    for (let i = 0; i < 22; i++) box('#eef3e6', 118 + i, 52 - Math.round(Math.sin((i + tick / 6) / 4) * 9), 1, 1)
    box('#eef3e6', 116, 40, 1, 24); box('#eef3e6', 116, 63, 28, 1)
  } else if (room === 'campus') {
    box('#1c1f2c', 47, 11, 106, 60)
    for (let i = 0; i < 8; i++) {
      const n = (i + Math.floor(tick / 24)) % 11
      const shown = i === 7 ? (tick % 24) * 3 : 200
      box(['#9caf88', '#e0a6aa', '#8fd8ff', '#e8c372'][n % 4], 52 + (n % 3) * 7, 16 + i * 7, Math.min(shown, 14 + (n * 5) % 26), 3)
      box('#6a6f88', 56 + (n % 3) * 7 + 14 + (n * 5) % 26, 16 + i * 7, Math.min(Math.max(0, shown - 30), (n * 11) % 34), 3)
    }
  } else if (room === 'office') {
    text('SPRINT', 100, 15, INK)
    for (let k = 0; k < 3; k++) { box(['#d4a5a5', '#e8c372', '#9caf88'][k], 52 + k * 33, 26, 30, 3); box('#e8ddd2', 84 + k * 33, 26, 1, 42) }
    const move = (tick / 70) % 3
    for (const [col, row] of [[0, 0], [0, 1], [1, 0], [2, 0]]) box(['#f0c2c2', '#f5dfa6', '#c4d5b2'][col], 53 + col * 33, 33 + row * 11, 27, 8)
    const col = Math.floor(move)
    box(INK, 52 + col * 33 + Math.min(1, (move - col) * 2) * (col < 2 ? 33 : 0), 54, 29, 10); box('#fdf1e4', 53 + col * 33 + Math.min(1, (move - col) * 2) * (col < 2 ? 33 : 0), 55, 27, 8)
  } else if (room === 'townhall') {
    box('#8b4b52', 47, 11, 106, 11); text('MES DEMANDES', 100, 13, '#fdf8f2')
    for (let i = 0; i < 3; i++) {
      const y = 28 + i * 14, done = Math.floor(tick / 40 + (2 - i)) % 5
      box(INK, 53, y, 7, 9); box('#fdf8f2', 54, y + 1, 5, 7); box('#8a7a74', 55, y + 3, 3, 1)
      box('#8a7a74', 64, y + 1, 30, 2); box('#cbb9ae', 64, y + 5, 20, 2)
      for (let s = 0; s < 3; s++) { box(s < done ? '#7f9c62' : '#e8ddd2', 108 + s * 13, y + 2, 7, 5); if (s < 2) box(s < done - 1 ? '#7f9c62' : '#e8ddd2', 115 + s * 13, y + 4, 6, 1) }
    }
  } else if (room === 'board') {
    for (let k = 0; k < 3; k++) { box(['#d4a5a5', '#e8c372', '#9caf88'][k], 52 + k * 34, 16, 30, 4); box('#e8ddd2', 84 + k * 34, 14, 1, 54) }
    const step = (tick / 60) % 3, from = Math.floor(step), k = Math.min(1, (step - from) * 2.5)
    for (let c = 0; c < 3; c++) for (let j = 0; j < [2, 1, 2][c]; j++) { box(['#f0c2c2', '#f5dfa6', '#c4d5b2'][c], 52 + c * 34, 24 + j * 14, 30, 11); box('#8a7a74', 55 + c * 34, 27 + j * 14, 20, 2) }
    const x = 52 + (from < 2 ? (from + k) * 34 : 68 - k * 68), y = 52 - Math.round(Math.sin(k * Math.PI) * 8)
    box(INK, x - 1, y - 1, 32, 13); box('#fdf1e4', x, y, 30, 11); box('#8b4b52', x + 3, y + 3, 20, 2); box('#94603f', x + 22, y + 6, 5, 4)
  } else if (room === 'arcade') {
    box('#141228', 47, 11, 106, 60)
    for (let y = 14; y < 70; y += 8) box('#4a3a70', 99, y, 2, 4)
    const bx = 56 + Math.abs(((tick * 1.3) % 176) - 88), by = 16 + Math.abs(((tick * 0.9) % 96) - 48)
    box('#fdf8f2', bx, by, 4, 4)
    box('#ff9ac2', 51, Math.min(55, Math.max(13, by - 6)), 4, 16); box('#8fd8ff', 145, Math.min(55, Math.max(13, by - 5)), 4, 16)
    text('PONG', 100, 61, '#9cf0b8')
  } else {
    box('#1c1f2c', 47, 11, 106, 60)
    const t = tick % 200
    box('#e0a6aa', 100, 16, Math.min(46, t * 2), 9); if (t > 24) { box('#3a4054', 54, 30, 16, 9); for (let i = 0; i < 3; i++) if ((Math.floor(tick / 10) % 3) >= i) box('#9caf88', 57 + i * 4, 33, 2, 2) }
    for (let i = 0; i < 4; i++) if (t > 60 + i * 26) box('#9caf88', 54, 43 + i * 6, Math.min([62, 74, 50, 66][i], (t - 60 - i * 26) * 3), 3)
    for (const x of [12, 172]) { box(INK, x, 24, 18, 62); for (let j = 0; j < 7; j++) box((j + Math.floor(tick / 12) + x) % 3 ? '#9caf88' : '#ffcf7a', x + 3, 29 + j * 8, 3, 2) }
  }
  if (!['arcade', 'servers'].includes(room)) {
    // fenêtre et plante de part et d'autre
    box('#f7ede0', 9, 18, 26, 34); box('#8fc0dc', 11, 20, 22, 30); box('#f7ede0', 21, 20, 2, 30); box('#f7ede0', 11, 34, 22, 2); box('#fdf8f2', 13, 24, 8, 3)
    box('#8b7b86', 170, 72, 16, 14); box('#55693f', 168, 52, 20, 20); box('#7f9c62', 173, 46, 10, 12); box('#a7c285', 171, 55, 4, 3)
  }
  // bureaux au premier plan, hôte et Soleil
  box(INK, 70, 80, 60, 3); box('#a67c5b', 71, 83, 58, 4); box('#6b4a32', 76, 87, 4, 14); box('#6b4a32', 120, 87, 4, 14)
  box(INK, 90, 72, 20, 9); box('#9aa3b8', 91, 73, 18, 6)
  ctx.drawImage(person(npc), 150, 60 + (Math.floor(tick / 30) % 2), 24, 44)
  drawHero(ctx, 40, 104, { walking: false, pos: 0, air: false, tick, facing: 1, shadow: 11 })(0)
}
