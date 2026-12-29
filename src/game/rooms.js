// L'intérieur de chaque lieu : une salle de 200 × 110 dessinée par le code, avec un écran animé.
import { drawText } from './font'
import { drawHero } from './sprites'
import { person } from './life'
import { glow } from './light'
import { rim } from './tint'
import { bigPlant, bookshelf, cabinet, cabinetGame, clock, coffee, cork, flag, lampshade, pc, rack, shell, table, window_, worldMap } from './furniture'

export const ROOM_W = 200
export const ROOM_H = 110
const INK = '#24151c'

export function drawRoom(ctx, room, npc, tick) {
  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.imageSmoothingEnabled = false
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h) }
  const text = (s, x, y, c) => drawText(ctx, s, x, y, c)
  const put = (img, x, y) => ctx.drawImage(rim(img), x, y, img.width / 2, img.height / 2)
  const night = room === 'arcade' || room === 'servers' || room === 'cyber'
  ctx.drawImage(shell(room), 0, 0, 200, 110)

  // l'écran (ou le tableau) au mur : ombre portée, cadre biseauté
  const frame = room === 'school' ? '#8a564a' : INK
  box('rgba(20,10,20,.28)', 48, 12, 112, 66)
  box(INK, 43.5, 7.5, 113, 67); box(frame, 44, 8, 112, 66); box('rgba(255,255,255,.3)', 44, 8, 112, 1); box('rgba(0,0,0,.35)', 44, 73, 112, 1)
  box(room === 'school' ? '#2f4a3a' : '#fdf8f2', 47, 11, 106, 60)
  if (room === 'school') {
    for (let i = 0; i < 40; i++) box('rgba(255,255,255,.07)', 50 + ((i * 37) % 98), 14 + ((i * 23) % 52), 4 + (i % 7), 0.5)
    box('#a67c5b', 50, 74, 100, 2); box('#fdf8f2', 58, 73, 6, 1); box('#f5dfa6', 68, 73, 5, 1); box('#c4646a', 134, 72, 9, 2)
  }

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
  } else if (room === 'aya') {
    // le calendrier du cycle : le jour courant avance à travers les phases
    box('#22a85a', 47, 11, 106, 11); text('MON CYCLE', 100, 13, '#fdf8f2')
    const today = Math.floor(tick / 18) % 28
    for (let d = 0; d < 28; d++) {
      const x = 58 + (d % 7) * 12, y = 26 + Math.floor(d / 7) * 11
      if (d === today) box(INK, x - 1, y - 1, 11, 10)
      box(d < 5 ? '#c4546e' : d < 11 ? '#f4d8c8' : d < 16 ? '#f59e0b' : '#c4d5b2', x, y, 9, 8)
    }
  } else if (room === 'ohren') {
    box('#453d5e', 47, 11, 106, 11); text('LEÇON A1', 100, 13, '#fdf8f2')
    const [de, fr] = [['HALLO !', 'SALUT'], ['DANKE', 'MERCI'], ['BIS BALD', 'À BIENTÔT']][Math.floor(tick / 110) % 3]
    text(de, 100, 27, INK); text(fr, 100, 40, '#8a7a74')
    box('#f59e0b', 56, 55, 9, 9); for (let i = 0; i < 4; i++) box('#fdf8f2', 59 + i, 56 + i, 1, 7 - i * 2)
    for (let i = 0; i < 26; i++) { const tall = 2 + Math.round(Math.abs(Math.sin(i * 1.7 + tick / 9) * Math.sin(i / 3)) * 11); box(i < (tick / 4) % 26 ? '#f59e0b' : '#cbb9ae', 70 + i * 3, 60 - tall / 2, 2, tall) }
  } else if (room === 'cyber') {
    box('#10201c', 47, 11, 106, 60)
    const t = tick % 180, open = t > 90
    // le cadenas reste fermé tant que l'identité n'est pas vérifiée
    box('#c9d0e0', 65, open ? 21 : 25, 3, 15); box('#c9d0e0', 77, 25, 3, open ? 6 : 15); box('#c9d0e0', 65, open ? 20 : 24, 15, 3)
    box('#eec76a', 61, 38, 23, 18); box('#10201c', 71, 43, 3, 7)
    for (let i = 0; i < 4; i++) if (t > 14 + i * 16) box('#9cf0b8', 92, 22 + i * 8, Math.min([44, 52, 34, 48][i], (t - 14 - i * 16) * 3), 3)
    text(open ? 'ACCÈS OK' : 'VÉRIFICATION', 100, 61, open ? '#9cf0b8' : '#ffcf7a')
  } else {
    box('#1c1f2c', 47, 11, 106, 60)
    const t = tick % 200
    box('#e0a6aa', 100, 16, Math.min(46, t * 2), 9); if (t > 24) { box('#3a4054', 54, 30, 16, 9); for (let i = 0; i < 3; i++) if ((Math.floor(tick / 10) % 3) >= i) box('#9caf88', 57 + i * 4, 33, 2, 2) }
    for (let i = 0; i < 4; i++) if (t > 60 + i * 26) box('#9caf88', 54, 43 + i * 6, Math.min([62, 74, 50, 66][i], (t - 60 - i * 26) * 3), 3)
    for (const x of [12, 172]) { box(INK, x, 24, 18, 62); for (let j = 0; j < 7; j++) box((j + Math.floor(tick / 12) + x) % 3 ? '#9caf88' : '#ffcf7a', x + 3, 29 + j * 8, 3, 2) }
  }
  // un reflet sur la vitre
  if (room !== 'school') { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.moveTo(56, 11); ctx.lineTo(80, 11); ctx.lineTo(56, 60); ctx.lineTo(47, 60); ctx.lineTo(47, 32); ctx.fill() }

  // les meubles de chaque côté
  if (room === 'school') { put(worldMap(), 6, 14); put(bookshelf(), 5, 40); put(window_('tree'), 161, 16); put(bigPlant(), 172, 46) }
  else if (room === 'campus') { put(window_('tree'), 5, 16); put(pc('#3d5a80'), 2, 56); put(clock(), 160, 20); put(pc('#4a6a5a'), 166, 50) }
  else if (room === 'office') { put(window_('city'), 5, 14); put(coffee(), 4, 50); put(window_('city'), 161, 14); put(bigPlant(), 174, 46) }
  else if (room === 'townhall') { put(flag(), 8, 32); put(clock(), 27, 19); put(cabinet(), 174, 48); put(flag(), 158, 32) }
  else if (room === 'board') { put(cork(), 5, 16); put(bookshelf(), 6, 44); put(cork(), 163, 14); put(bigPlant(), 172, 46) }
  else if (room === 'arcade') { put(cabinetGame('#6a3a8a', '#ff9ac2'), 4, 28); put(cabinetGame('#2a5a8a', '#8fd8ff'), 172, 28) }
  else if (room === 'aya') { put(window_('tree'), 5, 16); put(bigPlant(), 4, 52); put(window_('tree'), 161, 16); put(bigPlant(), 172, 46) }
  else if (room === 'ohren') { put(cork(), 5, 16); put(bookshelf(), 6, 44); put(window_('city'), 161, 14); put(coffee(), 170, 50) }
  else if (room === 'cyber') { put(rack(3), 3, 18); put(pc('#1f5a48'), 2, 56); put(rack(9), 154, 24); put(rack(13), 173, 18) }
  else { put(rack(1), 3, 18); put(rack(5), 22, 24); put(rack(9), 154, 24); put(rack(13), 173, 18) }
  if (room === 'townhall' || room === 'school' || room === 'campus') {
    // aiguilles de l'horloge
    if (room !== 'school') { const [cx, cy] = room === 'townhall' ? [34, 26] : [167, 27]; box(INK, cx - 0.5, cy - 4, 1, 4.5); box(INK, cx + Math.cos(tick / 90) * 2 - 0.5, cy + Math.sin(tick / 90) * 2 - 0.5, 1.5, 1.5); box(INK, cx + Math.cos(tick / 90), cy + Math.sin(tick / 90), 1, 1) }
  }
  if (room === 'servers') for (const [x, y] of [[3, 18], [22, 24], [154, 24], [173, 18]]) for (let j = 0; j < 9; j++) box((j * 3 + x + Math.floor(tick / 11)) % 4 ? '#9cf0b8' : '#ffcf7a', x + 14, y + 7.5 + j * 6.5, 1.5, 1.5)

  // les lampes et leur lumière
  const bulb = { school: '#55693f', campus: '#545c74', office: '#c4646a', townhall: '#8b4b52', board: '#e8a33c', arcade: '#4a3a70', servers: '#545c74', aya: '#c97c5d', ohren: '#5d6b8a', cyber: '#545c74' }[room]
  for (const x of [20, 180]) {
    if (night) { glow(ctx, x, 6, 22, 16, room === 'arcade' ? '255,110,170' : '110,190,255', 0.45 + 0.1 * Math.sin(tick / 17 + x)); continue }
    put(lampshade(bulb), x - 9, -2)
    glow(ctx, x, 14, 16, 12, '255,214,150', 0.5)
    ctx.fillStyle = 'rgba(255,224,160,.07)'; ctx.beginPath(); ctx.moveTo(x - 5, 13); ctx.lineTo(x + 5, 13); ctx.lineTo(x + 24, 92); ctx.lineTo(x - 24, 92); ctx.fill()
  }
  glow(ctx, 100, 40, 90, 55, night ? '130,150,255' : '255,240,210', night ? 0.16 : 0.1)
  // la poussière dans la lumière
  if (!night) for (let i = 0; i < 14; i++) box('rgba(255,244,214,.5)', ((i * 53 + tick * 0.08) % 200), 14 + ((i * 29 + tick * 0.05) % 66), 0.5, 0.5)

  // la table au premier plan, l'hôte et Soleil
  box('rgba(20,10,20,.3)', 72, 101, 56, 2)
  put(table(room), 67, 69)
  box('rgba(20,10,20,.3)', 153, 103, 18, 2)
  ctx.drawImage(rim(person(npc), false), 150, 60 + (Math.floor(tick / 30) % 2), 24, 44)
  drawHero(ctx, 40, 104, { walking: false, pos: 0, air: false, tick, facing: 1, shadow: 11 })(0)
}
