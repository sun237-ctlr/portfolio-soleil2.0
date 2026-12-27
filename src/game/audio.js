// Sons fabriqués par le navigateur : aucun fichier à télécharger, mélodie originale.
const hz = (n) => 440 * 2 ** ((n - 69) / 12)

export function note(ac, out, midi, at, length, type = 'square', volume = 0.1, slideTo) {
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(hz(midi), at)
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(hz(slideTo), at + length)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(out)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

// 0 = silence. Une croche par case, 8 cases par mesure. MODIFIEZ LA MÉLODIE ICI.
const LEAD = [
  76, 0, 79, 81, 0, 79, 76, 0,  74, 0, 76, 79, 0, 0, 0, 0,
  72, 0, 76, 79, 0, 81, 79, 76, 74, 0, 72, 74, 0, 0, 0, 0,
  76, 0, 79, 81, 0, 84, 81, 0,  79, 0, 76, 79, 0, 81, 0, 0,
  77, 0, 76, 74, 0, 72, 74, 76, 72, 0, 0, 0, 67, 0, 0, 0,
]
const BASS = [48, 43, 45, 41, 48, 45, 41, 43] // une note par mesure
export const STEP_TIME = 0.23
export const LOOP = LEAD.length

export function playStep(ac, out, i, at) {
  const k = i % LOOP
  if (LEAD[k]) note(ac, out, LEAD[k], at, STEP_TIME * 1.6, 'square', 0.035)
  const root = BASS[Math.floor(k / 8)]
  if (k % 2 === 0) note(ac, out, k % 4 === 0 ? root : root + 7, at, STEP_TIME * 1.5, 'triangle', 0.12)
  if (k % 4 === 2) note(ac, out, 108, at, 0.03, 'square', 0.008)
}

export function createAudio() {
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  const ac = new AC()
  const out = ac.createGain()
  out.connect(ac.destination)
  let next = 0, i = 0
  const timer = setInterval(() => {
    if (ac.state !== 'running') return
    if (next < ac.currentTime) next = ac.currentTime + 0.05
    while (next < ac.currentTime + 0.3) { playStep(ac, out, i++, next); next += STEP_TIME }
  }, 100)
  const now = () => ac.currentTime
  const sfx = {
    jump: () => note(ac, out, 60, now(), 0.18, 'square', 0.08, 79),
    collect: () => { note(ac, out, 88, now(), 0.08, 'square', 0.07); note(ac, out, 93, now() + 0.07, 0.18, 'square', 0.07) },
    talk: () => note(ac, out, 64 + Math.floor(Math.random() * 5), now(), 0.04, 'triangle', 0.08),
    win: () => [72, 76, 79, 84].forEach((n, k) => note(ac, out, n, now() + k * 0.11, 0.25, 'square', 0.08)),
  }
  return {
    play: (name) => ac.state === 'running' && sfx[name](),
    pause: () => ac.state === 'running' && ac.suspend(),
    resume: () => ac.state === 'suspended' && ac.resume(),
    close: () => { clearInterval(timer); ac.close() },
  }
}
