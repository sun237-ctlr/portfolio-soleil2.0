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

// Chacun a sa silhouette, son accessoire et son geste.
const TRAITS = ['basket', 'teacher', 'student', 'manager', 'folder', 'headphones', 'gamer', 'robot', 'postman']
const DARK = '#1d100c'

export const person = (i, pose = 'idle') => sprite(`npc${i}-${pose}`, 24, 44, (r) => {
  const { look } = DIALOGS[i]
  const trait = TRAITS[i]
  const wave = pose.startsWith('wave'), act = pose === 'act'
  if (look === 'robot') {
    r('#9aa3b8', 6, 8, 12, 11); r('#c9d0e0', 6, 8, 12, 2); r('#1c1f2c', 8, 12, 8, 4); r('#9caf88', 9, 13 - (act ? 1 : 0), 2, 2); r('#9caf88', 13, 13 - (act ? 1 : 0), 2, 2)
    r('#9a8a94', 11, 3, 2, 5); r(act ? '#ff6a5a' : '#e8c372', 10, 1, 4, 3); r('#7b849c', 7, 20, 10, 14); r('#d4a5a5', 9, 23, 6, 4); r(act ? '#9cf0b8' : '#fdf8f2', 10, 29, 4, 1)
    r('#9aa3b8', 3, 21, 3, 11)
    if (wave) { r('#9aa3b8', 18, 18, 3, 6); r('#9aa3b8', pose === 'wave1' ? 20 : 19, 11, 3, 8) } else r('#9aa3b8', 18, 21, 3, 11)
    r('#545c74', 8, 34, 3, 8); r('#545c74', 13, 34, 3, 8); r('#9aa3b8', 7, 41, 5, 2); r('#9aa3b8', 12, 41, 5, 2)
    return
  }
  const [cloth, skin, hat] = look
  const skirt = trait === 'basket' || trait === 'headphones'
  if (trait === 'student') r('#8b4b52', 3, 18, 6, 12) // sac à dos
  // jambes et chaussures
  if (skirt) { r(skin, 9, 34, 2, 7); r(skin, 13, 34, 2, 7); r(trait === 'basket' ? '#a9668a' : '#453d5e', 7, 28, 10, 6); r(trait === 'basket' ? '#a9668a' : '#453d5e', 6, 31, 12, 4) }
  else { r('#2f2a40', 8, 30, 3, 11); r('#2f2a40', 13, 30, 3, 11) }
  r('#f4ece2', 7, 41, 5, 2); r('#f4ece2', 12, 41, 5, 2)
  r(cloth, 7, 17, 10, skirt ? 12 : 14); r('rgba(255,255,255,.25)', 8, 18, 2, 9)
  // bras : au repos, qui salue, ou occupé à son geste
  r(cloth, 4, 18, 3, 9); r(skin, 4, 27, 3, 3)
  if (wave) { r(cloth, 17, 17, 5, 3); r(cloth, 19, 12, 3, 6); r(skin, pose === 'wave1' ? 20 : 19, 8, 3, 4) }
  else if (act && ['teacher', 'student', 'folder', 'gamer', 'manager', 'postman'].includes(trait)) { r(cloth, 17, 18, 3, 6); r(cloth, 14, 23, 6, 3); r(skin, 12, 22, 3, 3) }
  else if (act) { r(cloth, 17, 15, 3, 8); r(skin, 17, 12, 3, 3) }
  else { r(cloth, 17, 18, 3, 9); r(skin, 17, 27, 3, 3) }
  // tête
  r(skin, 8, 6, 8, 11); r(skin, 7, 8, 10, 7)
  r(DARK, 9, 10, 1, 2); r(DARK, 13, 10, 1, 2)
  if (wave) { r('#8a4448', 10, 13, 4, 2); r('#fdf8f2', 10, 13, 4, 1) } else r('#8a4448', 10, 14, 4, 1)
  if (hat === 'cap') { r(cloth, 7, 3, 10, 4); r('#24151c', 7, 7, 10, 1); r(cloth, 5, 6, 3, 2) }
  else if (hat === 'wrap') { r(cloth, 7, 3, 10, 5); r(cloth, 9, 1, 6, 2); r('#c4646a', 7, 6, 10, 1) }
  else if (hat === 'puff') { r(DARK, 6, 3, 12, 5); r(DARK, 8, 1, 8, 2); r(DARK, 6, 8, 2, 5); r(DARK, 16, 8, 2, 5) }
  else { r(DARK, 8, 4, 8, 4); r(DARK, 7, 6, 1, 4); r(DARK, 16, 6, 1, 4) }
  // accessoires
  if (trait === 'basket') { r('#e8c372', 7, 17, 10, 2); r('#a67c5b', 18, 29, 6, 5); r('#c4646a', 19, 27, 2, 2); r('#7f9c62', 21, 27, 2, 2) }
  if (trait === 'teacher') { r('#24151c', 8, 9, 3, 1); r('#24151c', 12, 9, 3, 1); r('#24151c', 8, 12, 3, 1); r('#24151c', 12, 12, 3, 1); r('#24151c', 11, 10, 1, 1); r('#b9b0b8', 8, 4, 8, 1); r('#c4646a', act ? 9 : 3, act ? 20 : 25, 6, 7); r('#fdf8f2', act ? 10 : 4, act ? 21 : 26, 4, 5) }
  if (trait === 'student') { r('#8b4b52', 8, 18, 1, 9); if (act) { r('#24151c', 10, 19, 4, 6); r('#8fd8ff', 11, 20, 2, 4) } }
  if (trait === 'manager') { r('#fdf8f2', 10, 17, 4, 4); r('#c4646a', 11, 18, 2, 8); r(DARK, 9, 15, 6, 2); if (act) { r('#9aa3b8', 6, 21, 12, 7); r('#c9d0e0', 7, 22, 10, 5) } }
  if (trait === 'folder') { r('#e8c372', act ? 8 : 16, act ? 19 : 24, 8, 9); r('#fdf8f2', act ? 9 : 17, act ? 18 : 23, 6, 2) }
  if (trait === 'headphones') { r('#24151c', 5, 7, 2, 7); r('#24151c', 17, 7, 2, 7); r('#d4a5a5', 4, 9, 2, 4); r('#d4a5a5', 18, 9, 2, 4); r('#24151c', 7, 2, 10, 1) }
  if (trait === 'gamer') { r('#24151c', act ? 7 : 2, act ? 21 : 27, 9, 5); r('#9cf0b8', act ? 10 : 4, act ? 22 : 28, 3, 3); r('#ff9ac2', act ? 8 : 2, act ? 23 : 29, 1, 1) }
  if (trait === 'postman') { r('#8a6248', 2, 24, 8, 9); r('#fdf8f2', 3, 22, 5, 3); for (let k = 0; k < 9; k++) r('#6b4a32', 7 + k, 18 + k, 1, 1); if (act) { r('#fdf8f2', 9, 19, 9, 6); r('#c4646a', 13, 21, 2, 2) } }
})

export const npcX = (i) => i * STEP + 84

// `waving` : l'habitant qui salue en ce moment
export function drawPeople(ctx, w, ground, cam, tick, waving = -1) {
  DIALOGS.forEach((_, i) => {
    const x = npcX(i) - cam
    if (x < -30 || x > w + 30) return
    const bob = Math.floor(tick / 30 + i) % 2
    const pose = i === waving ? `wave${Math.floor(tick / 10) % 2}` : (tick + i * 47) % 200 > 130 ? 'act' : 'idle'
    ctx.fillStyle = 'rgba(20,10,20,.28)'
    ctx.fillRect(Math.round(x) - 8, ground - 1, 16, 3)
    ctx.drawImage(person(i, pose), Math.round(x) - 12, ground - 44 + bob)
  })
}

// petit signe au-dessus du personnage qui parle (le texte s'affiche dans la boîte de dialogue)
export function drawMarker(ctx, ground, x, tick) {
  const left = Math.round(x) - 8, top = ground - 58 + Math.round(Math.sin(tick / 12))
  ctx.fillStyle = '#24151c'
  ctx.fillRect(left - 1, top - 1, 18, 11); ctx.fillRect(left + 6, top + 10, 4, 2)
  ctx.fillStyle = '#fdf8f2'
  ctx.fillRect(left, top, 16, 9); ctx.fillRect(left + 7, top + 9, 2, 2)
  const on = Math.floor(tick / 14) % 4
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i < on ? '#8b4b52' : '#b9aaa6'; ctx.fillRect(left + 3 + i * 4, top + 3, 2, 3) }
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
