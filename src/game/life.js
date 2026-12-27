// La vie du jeu : personnages qui parlent, poussière, étincelles, oiseaux.
import { STEP } from './draw'
import { sprite } from './sprites'

// Une réplique par étape, dans l'ordre du parcours. MODIFIEZ-LES ICI.
export const DIALOGS = [
  { who: { fr: 'Voisine', en: 'Neighbour' }, fr: 'Soleil ! Prête pour l’aventure ?', en: 'Soleil! Ready for the adventure?', look: ['#e8c372', '#8a5a3c', 'wrap'] },
  { who: { fr: 'Professeur', en: 'Teacher' }, fr: 'Bac C en poche. Et maintenant ?', en: 'Science Bac done. What next?', look: ['#5d6b8a', '#6e4630', 'short'] },
  { who: { fr: 'Camarade', en: 'Classmate' }, fr: 'Bienvenue en Génie Informatique !', en: 'Welcome to Computer Engineering!', look: ['#7f9c62', '#94603f', 'puff'] },
  { who: { fr: 'Encadreur', en: 'Supervisor' }, fr: 'On a un sprint à livrer. Tu viens ?', en: 'We have a sprint to ship. Coming?', look: ['#35384a', '#76482f', 'short'] },
  { who: { fr: 'Citoyen', en: 'Resident' }, fr: 'Mes papiers en ligne ? Enfin !', en: 'My documents online? At last!', look: ['#c4646a', '#6e4630', 'cap'] },
  { who: { fr: 'Collègue', en: 'Teammate' }, fr: 'La tâche est à qui ? Regarde le tableau.', en: 'Whose task is it? Check the board.', look: ['#d98a45', '#8a5a3c', 'puff'] },
  { who: { fr: 'Joueur', en: 'Player' }, fr: 'Encore une partie de Snake !', en: 'One more game of Snake!', look: ['#8a6fb0', '#94603f', 'cap'] },
  { who: { fr: 'Robot', en: 'Robot' }, fr: 'Je tourne en local. Aucun nuage.', en: 'I run locally. No cloud needed.', look: 'robot' },
  { who: { fr: 'Facteur', en: 'Postman' }, fr: 'Un message pour Soleil ? Je le porte !', en: 'A message for Soleil? I will carry it!', look: ['#55693f', '#76482f', 'cap'] },
]

const person = (i) => sprite(`npc${i}`, 24, 44, (r) => {
  const { look } = DIALOGS[i]
  if (look === 'robot') {
    r('#9aa3b8', 6, 8, 12, 11); r('#c9d0e0', 6, 8, 12, 2); r('#1c1f2c', 8, 12, 8, 4); r('#9caf88', 9, 13, 2, 2); r('#9caf88', 13, 13, 2, 2)
    r('#9a8a94', 11, 3, 2, 5); r('#e8c372', 10, 1, 4, 3); r('#7b849c', 7, 20, 10, 14); r('#d4a5a5', 9, 23, 6, 4); r('#9aa3b8', 3, 21, 3, 11); r('#9aa3b8', 18, 21, 3, 11)
    r('#545c74', 8, 34, 3, 8); r('#545c74', 13, 34, 3, 8); r('#9aa3b8', 7, 41, 5, 2); r('#9aa3b8', 12, 41, 5, 2)
    return
  }
  const [cloth, skin, hat] = look
  r('#2f2a40', 8, 30, 3, 11); r('#2f2a40', 13, 30, 3, 11); r('#f4ece2', 7, 41, 5, 2); r('#f4ece2', 12, 41, 5, 2)
  r(cloth, 7, 17, 10, 14); r(cloth, 4, 18, 3, 9); r(cloth, 17, 18, 3, 9); r(skin, 4, 27, 3, 3); r(skin, 17, 27, 3, 3); r('rgba(255,255,255,.25)', 8, 18, 2, 11)
  r(skin, 8, 6, 8, 11); r(skin, 7, 8, 10, 7)
  r('#1d100c', 9, 10, 1, 2); r('#1d100c', 13, 10, 1, 2); r('#8a4448', 10, 14, 4, 1)
  if (hat === 'cap') { r(cloth, 7, 3, 10, 4); r('#24151c', 7, 7, 10, 1); r(cloth, 5, 6, 3, 2) }
  else if (hat === 'wrap') { r(cloth, 7, 3, 10, 5); r(cloth, 9, 1, 6, 2); r('#c4646a', 7, 6, 10, 1) }
  else if (hat === 'puff') { r('#1d100c', 6, 3, 12, 5); r('#1d100c', 8, 1, 8, 2); r('#1d100c', 6, 8, 2, 5); r('#1d100c', 16, 8, 2, 5) }
  else { r('#1d100c', 8, 4, 8, 4); r('#1d100c', 7, 6, 1, 4); r('#1d100c', 16, 6, 1, 4) }
})

export const npcX = (i) => i * STEP + 84

export function drawPeople(ctx, w, ground, cam, tick) {
  DIALOGS.forEach((_, i) => {
    const x = npcX(i) - cam
    if (x < -30 || x > w + 30) return
    const bob = Math.floor(tick / 30 + i) % 2
    ctx.fillStyle = 'rgba(20,10,20,.28)'
    ctx.fillRect(Math.round(x) - 8, ground - 1, 16, 3)
    ctx.drawImage(person(i), Math.round(x) - 12, ground - 44 + bob)
  })
}

// bulle qui s'écrit lettre par lettre
export function drawBubble(ctx, w, ground, x, text, shown) {
  ctx.font = 'bold 8px monospace'
  const lines = text.replace(/ ([?!:])/g, '\u00a0$1').split(' ').reduce((out, word) => {
    const last = out[out.length - 1]
    if (last && `${last} ${word}`.length <= 20) out[out.length - 1] = `${last} ${word}`
    else out.push(word)
    return out
  }, [])
  const bw = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 12
  const bh = lines.length * 10 + 8
  const left = Math.round(Math.min(Math.max(x - bw / 2, 4), w - bw - 4))
  const top = ground - 56 - bh
  ctx.fillStyle = '#24151c'
  ctx.fillRect(left - 1, top - 1, bw + 2, bh + 2)
  ctx.fillRect(Math.round(x) - 4, top + bh, 8, 3); ctx.fillRect(Math.round(x) - 2, top + bh + 3, 4, 2)
  ctx.fillStyle = '#fdf8f2'
  ctx.fillRect(left, top, bw, bh); ctx.fillRect(Math.round(x) - 3, top + bh, 6, 2)
  ctx.fillStyle = '#24151c'
  ctx.textAlign = 'left'
  let rest = shown
  lines.forEach((line, i) => {
    ctx.fillText(line.slice(0, Math.max(0, rest)), left + 6, top + 11 + i * 10)
    rest -= line.length + 1
  })
}

// particules en coordonnées du monde
export function burst(list, kind, x, y) {
  const n = kind === 'spark' ? 14 : 8
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    list.push(kind === 'spark'
      ? { x, y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, g: 0.05, life: 30, size: 2, color: i % 2 ? '#ffd9a0' : '#fdf8f2' }
      : { x: x + (i - n / 2) * 2, y, vx: (i - n / 2) * 0.18, vy: -0.3 - (i % 3) * 0.2, g: 0.03, life: 20, size: 3, color: '#d9c3b0' })
  }
}

export function drawParticles(ctx, list, cam, dt) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i]
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt
    if (p.life <= 0) { list.splice(i, 1); continue }
    ctx.globalAlpha = Math.min(1, p.life / 14)
    ctx.fillStyle = p.color
    ctx.fillRect(Math.round(p.x - cam), Math.round(p.y), p.size, p.size)
  }
  ctx.globalAlpha = 1
}

export function drawBirds(ctx, w, h, tick, night) {
  if (night || !tick) return
  ctx.fillStyle = '#2b2038'
  for (let i = 0; i < 4; i++) {
    const x = Math.round(((tick * 0.5 + i * 19 + Math.floor(i / 2) * 7) % (w + 160)) - 40)
    const y = Math.round(h * 0.26 + i * 7 + Math.sin(tick / 25 + i) * 4)
    const up = Math.floor(tick / 10 + i) % 2 ? -2 : 1
    ctx.fillRect(x, y, 2, 1); ctx.fillRect(x - 3, y + up, 3, 1); ctx.fillRect(x + 2, y + up, 3, 1)
  }
}
