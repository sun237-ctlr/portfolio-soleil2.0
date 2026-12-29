// La distribution : l'allure de Soleil, des habitants et des passants.
import { tone } from './human'

// [clair, base, ombre]
const SKIN = [['#bd845a', '#96603e', '#6e402a'], ['#a67052', '#80503a', '#5a3222'], ['#cc9469', '#a66e48', '#7b4a31'], ['#925e44', '#74442e', '#4e2a1c']]
const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h) }
const person = (o) => ({ bottom: '#3d3759', shoe: '#efe8e0', ...o, skin: SKIN[o.skin] })

export const SOLEIL = { skin: ['#c48a62', '#9c6540', '#74442c'], scarf: '#eec0bd', top: '#d9959d', bottom: '#453e66', shoe: '#f8f2ea', trim: '#eec76a', cuff: '#eec76a', tunic: true, lip: '#96404a' }

const phone = (g, [x, y], screen) => { rect(g, '#1c141a', x - 1.4, y - 6.4, 5.4, 9); rect(g, screen, x - 0.6, y - 5.4, 3.8, 6.8) }
const book = (g, [x, y], c) => { rect(g, c, x - 3, y - 6, 9, 11); rect(g, '#fdf8f2', x - 1.6, y - 4.6, 6.2, 8.2); rect(g, '#8a7a74', x - 0.6, y - 2.6, 4, 0.8); rect(g, '#8a7a74', x - 0.6, y - 0.4, 3, 0.8) }
const headset = (c, pad) => (g, { sh }) => { g.save(); g.translate(sh[0] + 1, sh[1] - 10.6); g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.ellipse(-1, -1, 8.6, 11, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(-6.6, 0.5, 2.8, 3.8, 0, 0, 7); g.fill(); g.fillStyle = pad; g.beginPath(); g.ellipse(-6.4, 0.5, 1.4, 2.4, 0, 0, 7); g.fill(); g.restore() }
const tie = (g, { sh: [x, y] }) => { g.fillStyle = '#fdf8f2'; g.beginPath(); g.moveTo(x - 1.6, y - 2.4); g.lineTo(x + 4.6, y - 2.4); g.lineTo(x + 2, y + 6); g.fill(); g.fillStyle = '#c4646a'; g.beginPath(); g.moveTo(x + 1, y - 1.6); g.lineTo(x + 3, y - 1.6); g.lineTo(x + 3.6, y + 8); g.lineTo(x + 2, y + 10); g.lineTo(x + 0.6, y + 8); g.fill() }

// `act` : le geste de chacun quand il s'occupe
export const NEIGHBOURS = [
  { ...person({ skin: 2, top: '#e8c372', skirt: '#a9668a', hair: 'gele', hat: '#e8a33c', earrings: true, bare: true }), act: { armL: 'hold' }, hands: (g, { handL: [x, y] }) => { g.strokeStyle = '#6b4a32'; g.lineWidth = 1; g.beginPath(); g.arc(x, y + 5, 4.5, Math.PI, 0); g.stroke(); g.fillStyle = '#a67c5b'; g.beginPath(); g.moveTo(x - 6, y + 5); g.lineTo(x + 6, y + 5); g.lineTo(x + 4, y + 12); g.lineTo(x - 4, y + 12); g.fill(); for (const [dx, c] of [[-3, '#c4646a'], [0, '#7f9c62'], [3, '#e8d26a']]) { g.fillStyle = c; g.beginPath(); g.arc(x + dx, y + 4.4, 2, 0, 7); g.fill() } } },
  { ...person({ skin: 1, top: '#5d6b8a', hair: 'short', hairColor: '#8d8288', brow: '#6a5f66', glasses: true }), act: { armR: 'up' }, over: tie, hands: (g, { handL }) => book(g, handL, '#c4646a') },
  { ...person({ skin: 0, top: '#7f9c62', hair: 'puff' }), act: { armR: 'hold', smile: true }, behind: (g, { sh: [x, y] }) => { rect(g, '#8b4b52', x - 12, y, 8, 15) }, hands: (g, { handR, P }) => { if (P.armR === 'hold') phone(g, handR, '#8fd8ff') } },
  { ...person({ skin: 3, top: '#35384a', bottom: '#2c2f40', hair: 'short', beard: '#1d100c', build: 1.12, shoe: '#3a2a26' }), act: { armL: 'hold', armR: 'hold' }, over: tie, hands: (g, { handR: [x, y], P }) => { if (P.armR !== 'hold') return; rect(g, '#8b8fa4', x - 9, y - 6, 14, 9); rect(g, '#c9d0e0', x - 8, y - 5, 12, 7) } },
  { ...person({ skin: 1, top: '#c4646a', hair: 'cap', hat: '#c4646a' }), act: { armR: 'hold' }, hands: (g, { handR }) => book(g, handR, '#e8c372') },
  { ...person({ skin: 0, top: '#d98a45', skirt: '#453d5e', print: '#d98a45', hair: 'braids', bare: true }), act: { armR: 'up' }, over: headset('#2a1e28', '#e0a6aa') },
  { ...person({ skin: 2, top: '#8a6fb0', hair: 'cap', hat: '#453d5e' }), act: { armL: 'hold', armR: 'hold', smile: true }, hands: (g, { handR: [x, y], P }) => { if (P.armR !== 'hold') return; rect(g, '#2a1e28', x - 8, y - 4, 13, 7); rect(g, '#9cf0b8', x - 4.6, y - 2.6, 6, 4.2) } },
  { // le robot de la salle des machines
    ...person({ skin: 0, top: '#9aa3b8', bottom: '#6d7690', shoe: '#c9d0e0' }), skin: ['#c9d0e0', '#9aa3b8', '#545c74'], act: { armR: 'up' },
    over: (g, { sh: [x, y], P }) => { rect(g, '#2a2e40', x - 4, y + 3, 10, 8); rect(g, P.act ? '#9cf0b8' : '#8fd8ff', x - 2.6, y + 4.6, 7, 1.6); rect(g, '#d4a5a5', x - 2.6, y + 7.6, 4, 1.6) },
    robot: (g, P) => { rect(g, '#7b849c', -9.6, -10, 19, 19); rect(g, '#9aa3b8', -8, -11, 17, 19); rect(g, '#dfe5f2', -8, -11, 17, 3); rect(g, '#1c1f2c', -5.6, -5, 14, 8); const t = P.blink ? 0.8 : 3.8; for (const x of [-2.6, 3.6]) rect(g, '#9cf0b8', x, -1 - t / 2, 2.6, t); rect(g, '#8a8f9c', -0.4, -16, 1.6, 6); g.fillStyle = P.act ? '#ff6a5a' : '#eec76a'; g.beginPath(); g.arc(0.4, -16.6, 2.2, 0, 7); g.fill(); rect(g, '#545c74', -11.6, -4, 3, 7) },
  },
  { ...person({ skin: 1, top: '#2f9a5e', skirt: '#c97c5d', hair: 'gele', hat: '#e8a33c', earrings: true, bare: true }), act: { armR: 'hold', smile: true }, hands: (g, { handR, P }) => { if (P.armR === 'hold') phone(g, handR, '#f8d0d8') } },
  { ...person({ skin: 2, top: '#e8a33c', hair: 'puff' }), act: { armL: 'hold', armR: 'up', smile: true }, over: headset('#453d5e', '#8fd8ff'), hands: (g, { handL }) => book(g, handL, '#5d8aa8') },
  { ...person({ skin: 1, top: '#2f4a55', bottom: '#26333c', hair: 'short', glasses: true, shoe: '#3a2a26' }), act: { armR: 'hold' }, over: (g, { sh: [x, y] }) => { g.strokeStyle = '#9cf0b8'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x + 2, y + 9); g.lineTo(x + 4, y - 2); g.stroke(); rect(g, '#fdf8f2', x - 0.6, y + 8, 5.4, 6.6) }, hands: (g, { handR: [x, y], P }) => { if (P.armR !== 'hold') return; g.fillStyle = '#9cf0b8'; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x + 5, y - 6); g.quadraticCurveTo(x + 5, y + 3, x, y + 6); g.quadraticCurveTo(x - 5, y + 3, x - 5, y - 6); g.fill(); rect(g, '#2f4a55', x - 2, y - 1.6, 4, 3.6); rect(g, '#2f4a55', x - 1, y - 4, 2, 3) } },
  { ...person({ skin: 3, top: '#55693f', bottom: '#3d4a30', hair: 'cap', hat: '#55693f', shoe: '#3a2a26' }), act: { armR: 'hold' }, over: (g, { sh: [x, y], hip: [hx, hy] }) => { g.strokeStyle = '#6b4a32'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + 5, y); g.lineTo(hx - 6, hy); g.stroke(); rect(g, '#8a6248', hx - 13, hy - 3, 11, 11); rect(g, '#a67c5b', hx - 13, hy - 3, 11, 4) }, hands: (g, { handR: [x, y], P }) => { if (P.armR !== 'hold') return; rect(g, '#fdf8f2', x - 5, y - 5, 12, 8); g.strokeStyle = '#b9aaa0'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 1, y); g.lineTo(x + 7, y - 5); g.stroke(); rect(g, '#c4646a', x, y - 1, 2.4, 2.4) } },
]

const headAt = (sh) => [sh[0] + 1, sh[1] - 10.6]
export const WALKERS = [
  { ...person({ skin: 1, top: '#c4646a', skirt: '#7a5a9a', hair: 'gele', hat: '#8fc0dc', bare: true, earrings: true }), carry: { armR: 'head' }, hands: (g, { sh }) => { const [x, y] = headAt(sh); g.fillStyle = '#8fc0dc'; g.beginPath(); g.moveTo(x - 13, y - 22); g.lineTo(x + 13, y - 22); g.quadraticCurveTo(x + 9, y - 13, x, y - 13); g.quadraticCurveTo(x - 9, y - 13, x - 13, y - 22); g.fill(); g.fillStyle = tone('#8fc0dc', 0.4); g.beginPath(); g.ellipse(x, y - 22, 13, 2, 0, 0, 7); g.fill() } },
  { ...person({ skin: 3, top: '#7f9c62', hair: 'short' }), carry: { armR: 'head' }, hands: (g, { sh }) => { const [x, y] = headAt(sh); rect(g, '#a67c5b', x - 14, y - 14, 28, 3.4); for (let i = 0; i < 8; i++) { g.fillStyle = ['#e8a33c', '#7f9c62', '#e8d26a'][i % 3]; g.beginPath(); g.arc(x - 11 + i * 3.2, y - 16 - (i % 2) * 2, 2.6, 0, 7); g.fill() } } },
  { ...person({ skin: 0, top: '#a9c8d8', bottom: '#35384a', hair: 'short', glasses: true, shoe: '#3a2a26' }), over: tie, hands: (g, { handL: [x, y] }) => { rect(g, '#6b4a32', x - 5, y + 1, 11, 8); rect(g, '#8a6248', x - 5, y + 1, 11, 2.4); rect(g, '#eec76a', x - 0.5, y + 3, 2, 1.6) } },
  { ...person({ skin: 2, top: '#e8c372', hair: 'puff', bare: true }), kid: true, carry: { armR: 'up', smile: true }, hands: (g, { handR: [x, y] }) => { g.strokeStyle = '#6b6b7a'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - 12, x + 2, y - 22); g.stroke(); g.fillStyle = '#c4646a'; g.beginPath(); g.ellipse(x + 2, y - 30, 7, 8.6, 0, 0, 7); g.fill(); g.fillStyle = '#eba0a0'; g.beginPath(); g.ellipse(x - 0.4, y - 33, 2, 3, 0, 0, 7); g.fill() } },
]

// les élèves et les vendeuses du décor
export const PUPILS = Object.fromEntries([['#f4ece2', 1, 'short'], ['#a9c8d8', 0, 'puff'], ['#e8c372', 3, 'short'], ['#e0a6aa', 2, 'braids']]
  .map(([top, skin, hair]) => [top, { ...person({ skin, top, hair, bare: true }), kid: true }]))
export const VENDORS = [['#c4646a', '#e8c372', 0], ['#7a5a9a', '#8fc0dc', 3], ['#2f9a5e', '#e8a33c', 1], ['#d98a45', '#c4646a', 2]]
  .map(([top, hat, skin]) => person({ skin, top, hat, hair: 'gele', earrings: true, bare: true }))
