// Les bâtiments, dessinés deux fois plus finement : toile de 328 × 360, le sol est à y = 360.
import { tools } from './paint'

const INK = '#24151c'

// fenêtres de chaque bâtiment, en pixels du décor, pour les allumer la nuit
export const WINDOWS = {}
let windows = []

const noise = (i, n) => Math.abs((i * 7919 + 131) % n)

function kit(raw) {
  const t = tools(raw)
  const { r, ell, poly } = t

  // façade crépie ou en briques, avec son côté dans l'ombre et un soubassement en pierre
  const wall = (x, y, w, h, [face, shade, light, joint], brick) => {
    r(face, x, y, w, h)
    if (brick) for (let row = 0; row * 8 < h; row++) {
      r(joint, x, y + row * 8 + 7, w, 1)
      for (let bx = x + (row % 2) * 9; bx < x + w; bx += 18) { r(joint, bx, y + row * 8, 1, 7); if (noise(row * 31 + bx, 7) === 0) r(light, bx + 2, y + row * 8 + 1, 13, 5) }
    }
    else for (let i = 0; i < (w * h) / 130; i++) r(i % 3 ? joint : light, x + 4 + noise(i * 13, Math.max(1, w - 10)), y + 4 + noise(i * 29 + 5, Math.max(1, h - 10)), 3 + (i % 3), 1)
    poly(shade, [[x + w, y], [x + w + 16, y + 8], [x + w + 16, y + h], [x + w, y + h]])
    for (let yy = y + 12; yy < y + h - 14; yy += 10) r('rgba(0,0,0,.14)', x + w + 2, yy, 13, 1)
    r(light, x, y, 3, h); r('rgba(0,0,0,.12)', x + w - 3, y, 3, h)
    // soubassement
    r(shade, x, y + h - 14, w, 14); r(light, x, y + h - 14, w, 2)
    for (let bx = x + 4; bx < x + w - 6; bx += 22) { r('rgba(0,0,0,.18)', bx, y + h - 11, 1, 10); r('rgba(255,255,255,.2)', bx + 2, y + h - 9, 8, 1) }
  }

  // corniche : un bandeau saillant et son ombre
  const cornice = (x, y, w, face, light, shade) => {
    r(face, x, y, w, 8); r(light, x, y, w, 2); r(shade, x + 3, y + 8, w - 6, 3); r('rgba(0,0,0,.18)', x + 6, y + 11, w - 12, 3)
    for (let bx = x + 6; bx < x + w - 6; bx += 12) r(shade, bx, y + 5, 5, 3)
  }

  // toit de tuiles arrondies, en trapèze
  const tiles = (x, y, w, h, inset, [face, shade, light]) => {
    poly(face, [[x, y], [x + w, y], [x + w - inset, y - h], [x + inset, y - h]])
    for (let row = 0; row * 8 < h; row++) {
      const yy = y - row * 8, cut = (inset * (row * 8 + 4)) / h
      r(shade, Math.round(x + cut), yy - 1, Math.round(w - cut * 2), 1)
      for (let tx = x + cut + (row % 2) * 5; tx < x + w - cut - 8; tx += 10) {
        r(light, Math.round(tx) + 1, yy - 7, 5, 2); r(shade, Math.round(tx) + 8, yy - 7, 1, 6); r(shade, Math.round(tx) + 1, yy - 2, 7, 1)
        if (noise(row * 17 + Math.round(tx), 11) === 0) r(shade, Math.round(tx) + 2, yy - 5, 5, 3)
      }
    }
    r(shade, x + inset - 4, y - h - 5, w - inset * 2 + 8, 6); r(light, x + inset - 4, y - h - 5, w - inset * 2 + 8, 2) // faîtière
    r(shade, x - 2, y, w + 4, 4); r('rgba(0,0,0,.28)', x + 8, y + 4, w - 16, 4) // gouttière et ombre portée
  }

  // fenêtre : linteau, cadre, vitre avec reflet, rideaux, appui
  const win = (x, y, w, h, lit, { shutters, curtain = '#e0a6aa', flowers, arch } = {}) => {
    if (lit) windows.push([x / 2, y / 2, w / 2, h / 2])
    if (arch) { ell('#f7ede0', x + w / 2, y + 1, w / 2 + 4, 9); ell(lit ? '#ffcf7a' : '#5f7f9c', x + w / 2, y + 2, w / 2, 6) }
    else { r('#f7ede0', x - 4, y - 7, w + 8, 5); r('#cbb49f', x - 4, y - 2, w + 8, 1) }
    r('#f7ede0', x - 2, y - 2, w + 4, h + 4)
    const bands = lit ? ['#ffdf9a', '#ffd07c', '#f7b861'] : ['#8fb4cc', '#6f94b0', '#557692']
    bands.forEach((c, i) => r(c, x, y + Math.floor((i * h) / 3), w, Math.ceil(h / 3)))
    if (!lit) { poly('#a9cbde', [[x + 2, y], [x + 8, y], [x, y + 14], [x, y + 6]]); poly('#9bbfd4', [[x + 12, y], [x + 15, y], [x + 3, y + 22], [x + 1, y + 20]]) }
    else { r('#fff3cc', x + 2, y + 2, 3, h - 6); r('#c98a4a', x + 3, y + h - 8, w - 6, 8) }
    poly(curtain, [[x, y], [x + w * 0.36, y], [x + w * 0.12, y + h * 0.55], [x, y + h * 0.7]])
    poly(curtain, [[x + w, y], [x + w * 0.64, y], [x + w * 0.88, y + h * 0.55], [x + w, y + h * 0.7]])
    r('#f7ede0', x + Math.floor(w / 2) - 1, y, 2, h); r('#f7ede0', x, y + Math.floor(h * 0.42), w, 2)
    r('rgba(0,0,0,.22)', x, y, w, 2)
    r('#f7ede0', x - 4, y + h + 2, w + 8, 4); r('#b59a88', x - 4, y + h + 5, w + 8, 1); r('rgba(0,0,0,.2)', x - 2, y + h + 6, w + 4, 3)
    if (shutters) for (const sx of [x - 11, x + w + 3]) { r(shutters, sx, y - 2, 8, h + 4); for (let yy = y + 1; yy < y + h; yy += 4) r('rgba(0,0,0,.28)', sx + 1, yy, 6, 1); r('rgba(255,255,255,.22)', sx, y - 2, 1, h + 4) }
    if (flowers) { r('#8a564a', x - 2, y + h - 2, w + 4, 6); for (let i = 0; i < w; i += 5) { ell('#55693f', x + i + 2, y + h - 3, 3.4, 2.6); r(i % 10 ? '#f0c2c2' : '#f5dfa6', x + i + 1, y + h - 5 - (i % 3), 3, 3) } }
  }

  // porte à deux battants, avec ses marches
  const door = (x, y, w, h, wood = ['#8a564a', '#6b3f38', '#a87060']) => {
    r('#f7ede0', x - 5, y - 6, w + 10, h + 6); r('#cbb49f', x - 5, y - 6, w + 10, 2)
    r(wood[1], x, y, w, h)
    for (const lx of [x + 2, x + w / 2 + 1]) {
      r(wood[0], lx, y + 2, w / 2 - 3, h - 2)
      for (const [py, ph] of [[y + 6, h * 0.36], [y + h * 0.52, h * 0.34]]) { r(wood[1], lx + 3, py, w / 2 - 9, ph); r(wood[2], lx + 3, py + ph - 1, w / 2 - 9, 1); r(wood[2], lx + w / 2 - 7, py, 1, ph) }
    }
    ell('#eec76a', x + w / 2 - 4, y + h * 0.52, 2, 2); ell('#eec76a', x + w / 2 + 4, y + h * 0.52, 2, 2)
    r('#b9a8a0', x - 9, y + h - 6, w + 18, 4); r('#9a8a84', x - 13, y + h - 2, w + 26, 4)
  }

  const bush = (x, y, rx, flower) => {
    ell('#4f6640', x, y, rx, rx * 0.8); ell('#6f8a54', x - 2, y - 3, rx * 0.72, rx * 0.55)
    for (let i = 0; i < rx; i += 2) r(i % 4 ? '#96b074' : flower, x - rx + 3 + noise(i * 11, Math.max(1, rx * 2 - 6)), y - rx * 0.6 + noise(i * 23, Math.max(1, rx)), 3, 3)
  }

  return { ...t, wall, cornice, tiles, win, door, bush }
}

const PAINT = {
  school({ r, ell, wall, tiles, win, door, bush, cornice }, lit) {
    wall(48, 216, 212, 144, ['#f0d5bd', '#c9a48f', '#fbe9d8', '#dcbca4'])
    tiles(36, 216, 244, 62, 48, ['#a85f5c', '#7e4245', '#cd827a'])
    r('#f0d5bd', 140, 164, 40, 22); tiles(134, 166, 52, 20, 22, ['#a85f5c', '#7e4245', '#cd827a']); ell(lit ? '#ffcf7a' : '#6f94b0', 160, 178, 7, 7); r('#f7ede0', 159, 171, 2, 14) // lucarne
    for (const x of [68, 116, 184, 228]) win(x, 240, 20, 32, lit, { shutters: '#7f9c62' })
    cornice(48, 282, 212, '#f7ede0', '#fffaf2', '#cbb49f')
    for (const x of [68, 116, 184, 228]) win(x, 302, 20, 28, lit, { curtain: '#e8c372' })
    door(140, 300, 32, 60)
    // bougainvillier sur le pignon
    for (let i = 0; i < 70; i++) { const y = 222 + i * 1.9, x = 52 + Math.sin(i / 5) * 6 + noise(i * 7, 12); ell(i % 3 ? '#c4546e' : '#55693f', x, y, 3.4, 3); if (i % 4 === 0) r('#f08aa0', x, y - 2, 2, 2) }
    bush(90, 354, 14, '#f5dfa6'); bush(244, 354, 16, '#f0c2c2')
  },
  campus({ r, poly, wall, win, door, bush, cornice }, lit) {
    wall(24, 172, 256, 188, ['#e6d3bd', '#bfa590', '#f8ebda', '#d4bda4'])
    wall(24, 284, 256, 76, ['#c08064', '#9a5e48', '#d99c7e', '#8a5040'], true)
    r('#55693f', 16, 156, 280, 20); r('#7d9460', 16, 156, 280, 5); r('#3f5030', 16, 176, 280, 3); for (let x = 22; x < 292; x += 14) r('#3f5030', x, 166, 7, 6)
    for (const x of [70, 228]) { r('#8b8fa4', x, 144, 22, 12); r('#c9d0e0', x, 144, 22, 2); for (let k = 3; k < 20; k += 4) r('#545c74', x + k, 148, 2, 6) } // climatiseurs
    for (let i = 0; i < 6; i++) { win(40 + i * 40, 188, 22, 32, lit, { curtain: '#a9c8d8' }); win(40 + i * 40, 240, 22, 32, lit, { curtain: i % 2 ? '#e8c372' : '#a9c8d8' }) }
    cornice(24, 226, 256, '#f7ede0', '#fffaf2', '#cbb49f'); cornice(24, 278, 256, '#f7ede0', '#fffaf2', '#cbb49f')
    for (const x of [40, 80, 200, 240]) win(x, 298, 22, 36, lit, { curtain: '#f4ece2' })
    door(132, 304, 44, 56, ['#55693f', '#3f5030', '#7d9460'])
    poly('#55693f', [[114, 290], [194, 290], [202, 304], [106, 304]]); r('#7d9460', 114, 290, 80, 3); for (let x = 108; x < 200; x += 12) r('#3f5030', x, 300, 6, 6)
    bush(30, 354, 14, '#f0c2c2'); bush(284, 352, 18, '#f5dfa6')
  },
  office({ r, ell, poly, bush }, lit) {
    r('#5d6b8a', 80, 68, 144, 292); poly('#424d69', [[224, 68], [240, 78], [240, 360], [224, 360]])
    for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) {
      const x = 92 + i * 44, y = 84 + j * 38
      const on = lit && (i + j) % 3 !== 0
      if (on) windows.push([x / 2, y / 2, 17, 13])
      ;(on ? ['#ffdf9a', '#ffcf7a', '#efb05c'] : ['#a9cde0', '#7fa6c4', '#5f84a6']).forEach((c, k) => r(c, x, y + k * 9, 34, 9))
      if (!on) { poly('#c8e2ee', [[x + 3, y], [x + 11, y], [x, y + 17], [x, y + 8]]); poly('#b8d8e8', [[x + 16, y], [x + 19, y], [x + 5, y + 27], [x + 2, y + 27]]) }
      else { r('#8a5a3a', x + 5, y + 19, 10, 8); r('#8a5a3a', x + 20, y + 21, 9, 6) }
      r('#c9d0e0', x - 2, y - 2, 38, 2); r('#c9d0e0', x + 16, y, 2, 27); r('#2f374e', x - 2, y + 27, 38, 4)
    }
    for (const x of [80, 130, 174, 220]) { r('#7f8eae', x, 68, 4, 292); r('#aebbd6', x, 68, 1, 292) }
    for (let j = 0; j < 7; j++) r('rgba(255,255,255,.16)', 224, 88 + j * 38, 16, 3)
    r('#d4a5a5', 72, 56, 168, 16); r('#f8d0d0', 72, 56, 168, 4); r('#a87076', 72, 70, 168, 4)
    r('#424d69', 148, 28, 6, 28); r('#8b8fa4', 149, 28, 2, 28); ell('#eec76a', 151, 24, 7, 7); r('#fff3cc', 148, 20, 3, 3)
    // entrée vitrée
    r('#2f374e', 110, 296, 84, 14); r('#c9d0e0', 106, 306, 92, 5)
    r('#c9d0e0', 122, 314, 60, 46); r('#7fa6c4', 126, 320, 24, 40); r('#7fa6c4', 154, 320, 24, 40); poly('#c8e2ee', [[130, 320], [140, 320], [126, 344], [126, 334]]); r('#eec76a', 147, 338, 2, 9); r('#eec76a', 155, 338, 2, 9)
    bush(96, 352, 13, '#d4a5a5'); bush(208, 352, 13, '#d4a5a5')
  },
  townhall({ r, ell, poly, wall, tiles, win, door, cornice }, lit) {
    wall(32, 216, 236, 144, ['#f3e7d8', '#cbb49f', '#fffaf2', '#e2d0bc'])
    tiles(20, 216, 268, 48, 40, ['#b76f70', '#8b4b52', '#dc9693'])
    // tour de l'horloge
    r('#f3e7d8', 116, 112, 68, 62); r('#cbb49f', 184, 116, 10, 58); r('#fffaf2', 116, 112, 3, 62); cornice(112, 112, 76, '#f7ede0', '#fffaf2', '#cbb49f')
    tiles(108, 112, 84, 32, 36, ['#b76f70', '#8b4b52', '#dc9693']); r('#8b4b52', 148, 66, 4, 16); ell('#eec76a', 150, 64, 5, 5)
    ell('#8a564a', 150, 140, 19, 19); ell('#fdf8f2', 150, 140, 15, 15)
    for (let k = 0; k < 12; k++) r(INK, Math.round(149 + Math.cos((k * Math.PI) / 6) * 12), Math.round(139 + Math.sin((k * Math.PI) / 6) * 12), 2, 2)
    r(INK, 149, 130, 2, 11); r(INK, 150, 139, 8, 2); ell('#b76f70', 150, 140, 2, 2)
    // fronton
    poly('#f7ede0', [[104, 222], [196, 222], [150, 188]]); poly('#e2d0bc', [[114, 219], [186, 219], [150, 193]]); ell('#eec76a', 150, 210, 6, 6); ell('#f3e7d8', 150, 210, 3, 3)
    for (const x of [56, 96, 192, 232]) win(x, 260, 18, 52, lit, { arch: true, curtain: '#b76f70' })
    cornice(32, 222, 236, '#f7ede0', '#fffaf2', '#cbb49f')
    for (let i = 0; i < 6; i++) {
      const x = 40 + i * 42
      r('#fffaf2', x, 236, 12, 116); r('#cbb49f', x + 8, 236, 4, 116); r('#e2d0bc', x + 4, 238, 1, 112)
      r('#f7ede0', x - 3, 232, 18, 6); r('#cbb49f', x - 1, 238, 14, 3); r('#f7ede0', x - 3, 346, 18, 8); r('#cbb49f', x - 3, 352, 18, 2)
    }
    door(132, 296, 36, 56)
    r('#d8c8b4', 20, 352, 264, 4); r('#b9a890', 16, 356, 272, 4)
  },
  board({ r, ell, poly }) {
    for (const x of [68, 228]) { r('#6b4a40', x, 256, 12, 104); r('#8a6258', x, 256, 4, 104); r('#4a2f2a', x - 8, 354, 28, 6) }
    r('#8a564a', 40, 100, 232, 172); r('#a87060', 40, 100, 232, 5); r('#6b3f38', 40, 264, 232, 8); r('#6b3f38', 264, 104, 8, 168)
    for (let i = 0; i < 46; i++) r(i % 2 ? '#6b3f38' : '#a87060', 44 + noise(i * 17, 216), 102 + (i % 2 ? noise(i, 6) : 162 + noise(i, 6)), 10, 1)
    r('#fdf8f2', 50, 110, 212, 152); r('#e8ddd2', 50, 110, 212, 3); poly('rgba(255,255,255,.7)', [[60, 114], [96, 114], [54, 190], [54, 150]])
    for (let i = 0; i < 3; i++) { const x = 60 + i * 68; r(['#d4a5a5', '#e8c372', '#9caf88'][i], x, 130, 60, 10); r('rgba(255,255,255,.4)', x, 130, 60, 3); r('#e8ddd2', 122 + i * 68, 124, 2, 130) }
    for (const x of [46, 262]) for (const y of [106, 264]) { ell('#eec76a', x, y, 3, 3); r('#8a6a30', x - 1, y, 3, 1) }
    r('#6b3f38', 64, 272, 184, 7); for (const [x, c] of [[86, '#c4646a'], [112, '#55693f'], [138, '#453d5e']]) { r(c, x, 268, 18, 5); r('#fdf8f2', x + 14, 268, 4, 5) }
    r('#3a2a30', 150, 80, 4, 20); poly('#eec76a', [[134, 82], [170, 82], [162, 72], [142, 72]])
  },
  arcade({ r, ell, poly }) {
    r('#4d3a70', 96, 132, 112, 228); r('#6a5494', 96, 132, 6, 228); poly('#35274f', [[208, 132], [224, 142], [224, 360], [208, 360]]); r('#35274f', 96, 346, 112, 14)
    for (let i = 0; i < 22; i++) { const x = 100 + (i % 2 ? 0 : 100), y = 140 + i * 9; r(i % 3 ? '#ff9ac2' : '#8fd8ff', x, y, 3, 6) }
    r('#d4a5a5', 88, 100, 136, 36); r('#f8d0d0', 88, 100, 136, 6); r('#a87076', 88, 130, 136, 6)
    r('#24151c', 104, 150, 96, 88); r('#141228', 108, 156, 88, 80); r('#2a2450', 108, 156, 88, 3); poly('rgba(255,255,255,.1)', [[112, 160], [134, 160], [110, 204], [110, 186]])
    poly('#2b1f44', [[100, 248], [204, 248], [212, 276], [92, 276]]); r('#6a5494', 100, 248, 104, 3)
    r('#c9d0e0', 126, 252, 4, 14); ell('#c4646a', 128, 250, 7, 7); r('#f0a0a0', 125, 246, 3, 3); ell('#24151c', 128, 267, 9, 3)
    for (const [x, y, c] of [[160, 258, '#d4a5a5'], [176, 262, '#9caf88'], [190, 256, '#8fd8ff'], [164, 270, '#e8c372']]) { ell('#1c1430', x, y + 2, 6, 4); ell(c, x, y, 5, 4); r('#fff', x - 2, y - 2, 2, 1) }
    r('#35274f', 130, 292, 44, 52); r('#5a4684', 130, 292, 44, 3); for (const x of [139, 155]) { r('#1c1430', x, 304, 10, 18); r('#eec76a', x + 4, 307, 2, 9); r('#c4646a', x + 2, 326, 6, 5) }
    for (let k = 0; k < 9; k++) r('#1c1430', 112 + k * 9, 282, 5, 4)
  },
  servers({ r, ell, poly }) {
    for (let k = 0; k < 3; k++) {
      const x = 36 + k * 88, y = 132 + (k === 1 ? -32 : 0), h = 360 - y
      r('#3a4054', x, y, 60, h); r('#5b637d', x, y, 4, h); r('#6c7592', x, y, 60, 3); poly('#262a39', [[x + 60, y], [x + 74, y + 8], [x + 74, 360], [x + 60, 360]])
      for (let j = 0; j < 8; j++) {
        const yy = 152 + j * 24
        r('#1c1f2c', x + 7, yy, 46, 17); r('#545c74', x + 9, yy + 2, 42, 1); r('#545c74', x + 12, yy + 6, 18, 4)
        for (let v = 34; v < 50; v += 4) r('#3a4054', x + v, yy + 9, 2, 6)
        ell('#9aa3b8', x + 4, yy + 8, 1.6, 1.6); ell('#9aa3b8', x + 56, yy + 8, 1.6, 1.6)
      }
      for (let v = 8; v < 52; v += 6) r('#1c1f2c', x + v, y + 8, 3, 8)
    }
    for (const [c, x1, x2] of [['#c4646a', 70, 150], ['#8fd8ff', 160, 236], ['#e8c372', 84, 230]]) for (let x = x1; x < x2; x++) r(c, x, Math.round(350 + Math.sin(((x - x1) / (x2 - x1)) * Math.PI) * 8), 2, 3)
  },
  // le pavillon AYA : dôme, grande rosace du cycle, aux couleurs de l'application
  aya({ r, ell, wall, win, door, bush, cornice }, lit) {
    ell('#1f8a4c', 160, 110, 66, 46); ell('#22a85a', 152, 102, 48, 32); ell('#6fd495', 136, 90, 16, 9); r('#f59e0b', 156, 46, 8, 22); ell('#fbbf4a', 160, 44, 9, 9); ell('#fff3cc', 157, 41, 3, 3)
    wall(40, 132, 232, 228, ['#f6e3d3', '#d2ae98', '#fff3e6', '#e4c6b0'])
    cornice(36, 126, 244, '#c97c5d', '#e9a283', '#9a5a42')
    ell('#c97c5d', 160, 166, 48, 48); ell('#fdf8f2', 160, 166, 43, 43); ell('#f8d8dc', 160, 166, 26, 26)
    ell('#c4546e', 160, 168, 12, 13); r('#c4546e', 158, 146, 4, 14); ell('#f0a0b0', 156, 164, 3, 5)
    for (const x of [56, 232]) { win(x, 156, 22, 38, lit, { arch: true, curtain: '#f0a0b0' }); win(x, 232, 22, 34, lit, { curtain: '#9caf88', flowers: true }) }
    for (const x of [96, 196]) win(x, 236, 22, 34, lit, { arch: true, curtain: '#f59e0b' })
    cornice(40, 284, 232, '#fdf8f2', '#ffffff', '#d2ae98')
    door(138, 296, 46, 64, ['#22a85a', '#15693a', '#5cc888'])
    for (const [x, rx] of [[66, 18], [104, 13], [216, 13], [254, 19]]) bush(x, 352, rx, '#f0a0b0')
  },
  // l'atelier d'allemand : pignon, grand casque sur le toit
  ohren({ r, ell, limb, poly, wall, tiles, win, door, bush, cornice }, lit) {
    wall(52, 208, 208, 152, ['#f7dfa0', '#d3b264', '#fff0c4', '#e4c478'])
    tiles(40, 208, 236, 42, 34, ['#5d6b8a', '#424d69', '#8794b4'])
    limb('#453d5e', [[104, 138], [108, 100], [132, 82], [160, 76], [188, 82], [212, 100], [216, 138]], 7); limb('#6a5e88', [[108, 112], [120, 92], [144, 80], [168, 79]], 2)
    for (const x of [104, 216]) { ell('#453d5e', x, 138, 19, 27); ell('#f59e0b', x, 138, 11, 18); ell('#ffd27a', x - 3, 132, 4, 6) }
    cornice(52, 214, 208, '#fdf8f2', '#ffffff', '#cbb49f')
    for (const x of [68, 110, 192, 226]) win(x, 232, 20, 34, lit, { curtain: '#c4646a' })
    for (const x of [70, 224]) win(x, 298, 24, 34, lit, { shutters: '#c4646a', flowers: true })
    door(140, 300, 40, 60, ['#5d6b8a', '#424d69', '#8794b4'])
    poly('#c4646a', [[126, 286], [194, 286], [202, 298], [118, 298]]); r('#dc9693', 126, 286, 68, 3); for (let x = 120; x < 198; x += 12) r('#fdf8f2', x, 294, 6, 6)
    bush(46, 352, 14, '#f5dfa6'); bush(272, 352, 15, '#f0c2c2')
  },
  // la licence en cybersécurité : bouclier et cadenas
  cyber({ r, ell, limb, poly, wall, win, door, bush, cornice }, lit) {
    r('#545c74', 158, 36, 6, 60); r('#9aa3b8', 159, 36, 2, 60); for (const y of [52, 66]) { r('#545c74', 144, y, 34, 3) }
    wall(36, 140, 240, 220, ['#4a6a74', '#324a54', '#6f929c', '#3f5c66'])
    cornice(30, 130, 254, '#2f4a55', '#557884', '#1f323a')
    poly('#9cf0b8', [[116, 92], [204, 92], [200, 160], [160, 200], [120, 160]]); poly('#1f323a', [[124, 100], [196, 100], [193, 156], [160, 190], [127, 156]]); poly('#2f4a55', [[124, 100], [160, 100], [160, 190], [127, 156]])
    limb('#c9d0e0', [[145, 140], [146, 124], [160, 116], [174, 124], [175, 140]], 3.6); r('#eec76a', 139, 138, 42, 32); r('#fbe0a0', 139, 138, 42, 4); r('#b88a3c', 139, 164, 42, 6); ell('#1f323a', 160, 151, 5, 5); r('#1f323a', 158, 152, 4, 11)
    for (const x of [54, 82, 216, 244]) { win(x, 164, 20, 34, lit, { curtain: '#2f4a55' }); win(x, 222, 20, 34, lit, { curtain: '#557884' }) }
    r('#1c2a30', 118, 222, 84, 16); for (let x = 124; x < 196; x += 14) r('#9cf0b8', x, 228, 6, 3)
    cornice(36, 274, 240, '#c9d0e0', '#fdf8f2', '#8b8fa4')
    for (const x of [58, 96, 204, 242]) win(x, 298, 20, 34, lit, { curtain: '#2f4a55' })
    door(134, 296, 50, 64, ['#545c74', '#2f374e', '#8b8fa4'])
    r('#9cf0b8', 192, 322, 8, 12); r('#1c2a30', 194, 324, 4, 4)
    bush(46, 354, 13, '#9cf0b8'); bush(268, 354, 13, '#9cf0b8')
  },
  mail({ r, ell, poly, bush }) {
    r('#6b4a40', 144, 264, 16, 96); r('#8a6258', 144, 264, 5, 96); for (let y = 272; y < 356; y += 12) r('#4a2f2a', 151, y, 6, 1)
    ell('#d4a5a5', 153, 214, 45, 30); r('#d4a5a5', 108, 214, 90, 52); ell('#eebcbc', 142, 208, 26, 20); poly('#b76f70', [[186, 200], [198, 216], [198, 266], [186, 266]])
    r('#b76f70', 108, 252, 90, 14); r('#dc9693', 108, 252, 90, 3); r('#f8d0d0', 124, 190, 36, 4)
    r('#8b4b52', 124, 212, 56, 9); r('#24151c', 128, 215, 48, 3); r('#fdf8f2', 132, 230, 40, 18); poly('#d8ccc4', [[132, 230], [172, 230], [152, 241]]); r('#c4646a', 150, 238, 5, 5)
    for (const x of [113, 191]) for (const y of [220, 246, 260]) ell('#8b4b52', x, y, 2, 2)
    r('#e8c372', 198, 164, 8, 68); r('#e8c372', 206, 164, 32, 22); r('#fbe0a0', 206, 164, 32, 4); r('#b88a3c', 206, 182, 32, 4); ell('#8a6a30', 202, 232, 5, 5)
    bush(132, 354, 14, '#f5dfa6'); bush(178, 356, 12, '#f0c2c2')
  },
}

export function paintBuilding(name, raw, lit) {
  windows = []
  PAINT[name](kit(raw), lit)
  if (lit) WINDOWS[name] = windows
}
