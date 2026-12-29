// La vie du jeu : personnages qui parlent, poussière, étincelles, oiseaux.
import { STEP } from './draw'
import { figure, place, still } from './human'
import { NEIGHBOURS } from './cast'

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

// Chacun a sa silhouette, son accessoire et son geste (voir cast.js).
const posing = (i, mode, t) => ({
  t: mode === 'wave' ? Math.floor(t / 3) * 3 : 0, breath: Math.round(Math.sin(t / 30 + i * 2) * 2) / 2, blink: (t + i * 71) % 230 > 222, flow: 0.08 + Math.round(Math.sin(t / 25 + i)) * 0.08, gait: 0,
  ...(mode === 'act' ? { ...NEIGHBOURS[i].act, act: true } : mode === 'wave' ? { armR: 'wave', smile: true } : {}),
})
export const person = (i) => still(`npc${i}`, NEIGHBOURS[i], posing(i, 'idle', 40))

export const npcX = (i) => i * STEP + 84

// `waving` : l'habitant qui salue en ce moment
export function drawPeople(ctx, w, ground, cam, tick, waving = -1, progress = 0) {
  DIALOGS.forEach((_, i) => {
    const x = npcX(i) - cam
    if (x < -40 || x > w + 40) return
    const mode = i === waving ? 'wave' : (tick + i * 47) % 260 > 160 ? 'act' : 'idle'
    ctx.fillStyle = 'rgba(20,10,20,.28)'
    ctx.beginPath(); ctx.ellipse(x, ground, 9, 2.2, 0, 0, Math.PI * 2); ctx.fill()
    // ils se tournent vers l'arrivée de Soleil, à gauche
    place(ctx, figure(`live${i}`, NEIGHBOURS[i], posing(i, mode, tick), progress), x, ground + 0.5, { flip: true })
  })
}

// petit signe au-dessus du personnage qui parle (le texte s'affiche dans la boîte de dialogue)
export function drawMarker(ctx, ground, x, tick) {
  const left = Math.round(x) - 8, top = ground - 72 + Math.round(Math.sin(tick / 12))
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
  ctx.strokeStyle = '#2b2038'; ctx.lineWidth = 1; ctx.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    const x = (tick * 0.5 + i * 19 + Math.floor(i / 2) * 7) % (w + 160) - 40
    const y = h * 0.26 + i * 7 + Math.sin(tick / 25 + i) * 4
    const up = Math.sin(tick / 6 + i * 2) * 2.4
    ctx.beginPath(); ctx.moveTo(x - 5, y - up); ctx.quadraticCurveTo(x - 2, y - 2.5 - up * 0.4, x, y); ctx.quadraticCurveTo(x + 2, y - 2.5 - up * 0.4, x + 5, y - up); ctx.stroke()
  }
}
