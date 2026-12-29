// La vie du jeu : personnages qui parlent, poussière, étincelles, oiseaux.
import { STEP } from './draw'
import { sprite } from './sprites'
import { paintResident } from './people'
import { rim, tinted } from './tint'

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
  { who: { fr: 'Amie', en: 'Friend' }, fr: 'Je suis mon cycle en français ou en anglais.', en: 'I track my cycle in French or English.', look: ['#2f9a5e', '#8a5a3c', 'wrap'] },
  { who: { fr: 'Élève', en: 'Learner' }, fr: 'Guten Tag ! On révise la leçon ?', en: 'Guten Tag! Shall we review the lesson?', look: ['#e8a33c', '#94603f', 'puff'] },
  { who: { fr: 'Analyste', en: 'Analyst' }, fr: 'Identifiez-vous. Ici, on vérifie tout.', en: 'Please sign in. Here, we check everything.', look: ['#2f4a55', '#6e4630', 'short'] },
  { who: { fr: 'Facteur', en: 'Postman' }, fr: 'Un message pour Soleil ? Je le porte !', en: 'A message for Soleil? I will carry it!', look: ['#55693f', '#76482f', 'cap'] },
]

// Chacun a sa silhouette, son accessoire et son geste (voir people.js).
export const person = (i, pose = 'idle') => sprite(`npc${i}-${pose}`, 48, 88, (r) => paintResident(r, i, pose))

export const npcX = (i) => i * STEP + 84

// `waving` : l'habitant qui salue en ce moment
export function drawPeople(ctx, w, ground, cam, tick, waving = -1, progress = 0) {
  DIALOGS.forEach((_, i) => {
    const x = npcX(i) - cam
    if (x < -30 || x > w + 30) return
    const bob = Math.floor(tick / 30 + i) % 2
    const pose = i === waving ? `wave${Math.floor(tick / 10) % 2}` : (tick + i * 47) % 200 > 130 ? 'act' : 'idle'
    ctx.fillStyle = 'rgba(20,10,20,.28)'
    ctx.fillRect(Math.round(x) - 8, ground - 1, 16, 3)
    ctx.drawImage(tinted(rim(person(i, pose)), progress), Math.round(x) - 12, ground - 44 + bob, 24, 44)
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
