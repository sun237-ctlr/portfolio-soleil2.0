// Tout ce qui bouge dans le décor : le vent, la fumée, les animaux.
import { sprite } from './sprites'
import { tools } from './paint'
import { rim } from './tint'

const hd = (key, w, h, paint) => sprite(key, w * 2, h * 2, (raw) => paint(tools(raw)))
const half = (v) => Math.round(v * 2) / 2
const rect = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(half(x), half(y), w, h) }

// le vent : l'image est dessinée par tranches ; le haut se balance, le pied ne bouge pas
export function sway(ctx, image, x, ground, tick, amp, phase = 0) {
  const img = rim(image)
  const w = img.width / 2, h = img.height / 2
  const left = Math.round(x - w / 2), top = ground - h + 1
  const gust = 0.7 + 0.3 * Math.sin(tick / 170 + phase)
  ctx.fillStyle = 'rgba(20,10,20,.22)'; ctx.fillRect(Math.round(x - w * 0.25), ground - 1, Math.round(w * 0.5), 2)
  for (let y = 0; y < h; y += 3) {
    const tall = Math.min(3, h - y)
    const bend = tick ? half(Math.sin(tick / 38 + phase + y / 40) * amp * gust * (1 - y / h) ** 1.3) : 0
    ctx.drawImage(img, 0, y * 2, img.width, tall * 2, left + bend, top + y, w, tall)
  }
}

// le linge : les poteaux et le fil restent droits, le bas des vêtements flotte
export function flutter(ctx, image, x, ground, tick) {
  const img = rim(image)
  const w = img.width / 2, h = img.height / 2
  const left = Math.round(x - w / 2), top = ground - h + 1
  const strip = (sx, sy, sw, sh, dx) => ctx.drawImage(img, sx * 2, sy * 2, sw * 2, sh * 2, left + sx + dx, top + sy, sw, sh)
  strip(0, 0, w, 11, 0)
  strip(0, 11, 6, h - 11, 0); strip(w - 6, 11, 6, h - 11, 0)
  for (let y = 11; y < h; y += 2) strip(6, y, w - 12, Math.min(2, h - y), tick ? half(Math.sin(tick / 16 + y / 9) * ((y - 11) / 9)) : 0)
}

export function smoke(ctx, x, y, tick, rise = 40) {
  if (!tick) return
  for (let i = 0; i < 8; i++) {
    const age = ((tick * 0.32 + i * rise / 8) % rise) / rise
    const size = 2 + age * 6
    const cx = x + Math.sin(age * 5 + i) * 3 + age * age * 14
    ctx.fillStyle = `rgba(244,236,232,${(0.55 * (1 - age)).toFixed(2)})`
    ctx.beginPath(); ctx.arc(cx, y - age * rise, size / 2 + 0.5, 0, Math.PI * 2); ctx.fill()
  }
}

/* ───────── Le poisson braisé du marché ───────── */
const brazier = () => hd('brazier', 26, 22, ({ r, ell, limb, poly }) => {
  for (const x of [12, 40]) limb('#3a2a30', [[x, 24], [x + (x < 26 ? -4 : 4), 43]], 1.6)
  poly('#545c74', [[6, 18], [46, 18], [40, 30], [12, 30]]); r('#2a2e40', 6, 16, 40, 3)
  for (let x = 14; x < 40; x += 7) r('#ff8a45', x, 23, 3, 3)
  for (const [x, y] of [[13, 13], [27, 11], [37, 14]]) { ell('#a86048', x, y, 7, 3); ell('#d98a5a', x - 1, y - 1, 5, 1.8); poly('#a86048', [[x + 6, y], [x + 11, y - 3], [x + 11, y + 3]]); r('#24151c', x - 4, y - 1, 1, 1) }
})

export function grill(ctx, x, ground, tick) {
  ctx.drawImage(rim(brazier()), Math.round(x) - 13, ground - 21, 26, 22)
  smoke(ctx, x, ground - 20, tick)
}

/* ───────── Les animaux ───────── */
const hen = (peck, white) => hd(`hen${peck}${white}`, 16, 14, ({ r, ell, poly, limb }) => {
  const body = white ? '#f4ece2' : '#a86048', dark = white ? '#d0c0b4' : '#7a3f30'
  for (const x of [13, 18]) { r('#d98a45', x, 21, 1, 5); r('#d98a45', x - 1, 25, 4, 1) }
  poly(dark, [[3, 8], [12, 14], [8, 19]]); ell(body, 15, 17, 9, 6); ell(dark, 13, 17, 5, 3)
  const hx = peck ? 27 : 23, hy = peck ? 19 : 8
  limb(body, [[20, 15], [hx, hy]], 2.6); ell(body, hx, hy, 3.6, 3.4); r('#c4646a', hx - 1, hy - 5, 3, 2); r('#eab83e', hx + 3, hy, 3, 2); r('#24151c', hx + 1, hy - 1, 1, 1)
})

export function hens(ctx, x, ground, tick) {
  for (const [dx, white, shift] of [[0, false, 0], [17, true, 33]]) {
    const beat = (tick + shift) % 100
    const peck = tick > 0 && beat < 40 && Math.floor(beat / 8) % 2 === 0
    ctx.drawImage(rim(hen(peck, white)), Math.round(x + dx) - 8, ground - 13, 16, 14)
  }
}

const cat = () => hd('cat', 16, 16, ({ r, ell, poly }) => {
  ell('#5b5566', 15, 22, 9, 9); ell('#f4ece2', 19, 25, 4, 5); ell('#5b5566', 19, 10, 7, 6)
  poly('#5b5566', [[12, 7], [13, 0], [18, 5]]); poly('#5b5566', [[21, 5], [26, 0], [26, 8]])
  r('#eec76a', 16, 9, 2, 2); r('#eec76a', 22, 9, 2, 2); r('#f0a0a8', 19, 12, 2, 1); r('#454050', 9, 17, 6, 2); r('#454050', 8, 22, 6, 2)
})

// assis sur le mur, la queue qui balance
export function sleepyCat(ctx, x, y, tick) {
  ctx.drawImage(rim(cat()), Math.round(x) - 8, y - 15, 16, 16)
  const swing = Math.sin(tick / 22) * 3
  for (let i = 0; i < 9; i++) rect(ctx, i > 6 ? '#f4ece2' : '#5b5566', x - 6 - Math.sin((i / 8) * 2) * 2 + swing * (i / 8) ** 2, y - 2 + i, 1.5, 1.5)
}

const dog = (step) => hd(`dog${step}`, 26, 18, ({ r, ell, poly, limb }) => {
  for (const [x, d] of [[13, -1], [18, 1], [33, -1], [38, 1]]) limb(d < 0 ? '#8a5a3c' : '#b07a52', [[x, 24], [x + d * (step ? 3 : -2), 33]], 1.8)
  limb('#b07a52', [[10, 19], [4, 13], [5, step ? 7 : 9]], 1.6); ell('#b07a52', 24, 21, 15, 7); ell('#f4ece2', 30, 24, 7, 3)
  ell('#b07a52', 40, 13, 7, 6.5); poly('#7a4a32', [[35, 8], [39, 7], [36, 18]]); ell('#d8a878', 46, 16, 4, 3); r('#24151c', 49, 14, 2, 2); r('#24151c', 42, 11, 2, 2); r('#c4646a', 36, 18, 6, 2)
})

// il fait l'aller-retour dans le quartier
export function strayDog(ctx, x, ground, tick) {
  const t = tick * 0.006
  const at = x + Math.sin(t) * 46
  const img = rim(dog(tick ? Math.floor(tick / 9) % 2 : 0), Math.cos(t) < 0)
  ctx.save(); ctx.translate(Math.round(at), 0); if (Math.cos(t) < 0) ctx.scale(-1, 1); ctx.drawImage(img, -13, ground - 17, 26, 18); ctx.restore()
}

export function butterflies(ctx, x, ground, tick) {
  for (const [dx, up, color, k] of [[-30, 40, '#f5dfa6', 0], [52, 58, '#f0c2c2', 2], [12, 72, '#fdf8f2', 4]]) {
    const bx = x + dx + Math.sin(tick / 53 + k) * 22 + Math.sin(tick / 17 + k) * 4
    const by = ground - up + Math.sin(tick / 29 + k * 2) * 9
    const open = Math.floor(tick / 5 + k) % 2 ? 2.5 : 1
    rect(ctx, color, bx - open, by - 1, open, 2.5); rect(ctx, color, bx + 1, by - 1, open, 2.5); rect(ctx, '#24151c', bx, by - 1, 1, 3)
  }
}

export function leaves(ctx, x, ground, tick, color = '#7f9c62') {
  if (!tick) return
  for (let i = 0; i < 4; i++) {
    const age = ((tick * 0.22 + i * 24) % 96) / 96
    const lx = x - 18 + i * 12 + Math.sin(age * 9 + i) * 6 + age * 16
    const ly = ground - 62 + Math.min(1, age * 1.15) * 61
    rect(ctx, color, lx, ly, Math.sin(age * 22 + i) > 0 ? 3 : 2, 1.5)
  }
}

// de temps en temps, un poisson saute dans le Wouri
export function fish(ctx, w, water, cam, tick) {
  const beat = tick % 260
  if (!tick || beat > 46) return
  const n = Math.floor(tick / 260)
  const span = w + 40
  const x = ((((n * 223 - cam * 0.2) % span) + span) % span) - 20 + beat * 0.5
  const t = beat / 46
  const y = water + 24 - Math.sin(t * Math.PI) * 17
  rect(ctx, '#dfe8f0', x, y, 6, 2.5); rect(ctx, '#8fa8c0', x - 2.5, y + (t < 0.5 ? 1 : -1), 3, 2); rect(ctx, '#24151c', x + 4, y + 0.5, 1, 1)
  for (const [at, px] of [[0, x - beat * 0.5], [1, x - beat * 0.5 + 23]]) {
    if (Math.abs(t - at) > 0.2) continue
    for (let k = -2; k <= 2; k++) rect(ctx, 'rgba(235,248,255,.8)', px + k * 3, water + 23 - Math.abs(k % 2) * 3, 1.5, 1.5)
  }
}
