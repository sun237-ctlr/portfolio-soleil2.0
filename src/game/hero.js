// Soleil, dessinée deux fois plus finement que le décor : toile de 64 × 96, pieds à y = 92.
import { tools } from './paint'

const C = {
  scarf: '#f0c4bf', scarfH: '#ffe6e0', scarfL: '#fad6d0', scarfD: '#d49c9a', scarfDD: '#ac7078', scarfX: '#86505e',
  skin: '#96603e', skinH: '#c08a60', skinL: '#aa724b', skinD: '#7b4a31', skinDD: '#603624', blush: '#a85a48',
  lip: '#8c3f48', lipL: '#c06a6c', eye: '#1c0f0c', white: '#fffaf4', brow: '#2c1812',
  top: '#e2a5ab', topH: '#f8d0d0', topL: '#eeb9bc', topD: '#c07f8b', topDD: '#985e70',
  pants: '#4a4366', pantsL: '#625a84', pantsD: '#342f4a', shoe: '#f6efe6', shoeD: '#cdbfb8', sole: '#8f5656', frame: '#2a1e28', lens: '#bfe4f0', gold: '#eec76a', goldD: '#b88a3c',
}

// jambe : de la hanche au pied (dx = avancée du pied, lift = hauteur levée), genou plié quand le pied est levé
function leg({ poly, limb, r }, hipX, [dx, lift], far) {
  const foot = [hipX + dx * 2, 85 - lift * 2]
  const knee = [(hipX + foot[0]) / 2 + 1 + lift * 0.9, (66 + foot[1]) / 2]
  const main = far ? C.pantsD : C.pants
  limb(main, [[hipX, 66], knee], 4.6)
  limb(main, [knee, foot], 3.8)
  if (!far) limb(C.pantsL, [[hipX + 2, 68], [knee[0] + 2, knee[1]], [foot[0] + 2, foot[1] - 3]], 0.8)
  const [x, y] = [Math.round(foot[0]), Math.round(foot[1])]
  r(far ? C.pants : C.pantsL, x - 4, y - 2, 8, 2) // revers
  poly(far ? C.shoeD : C.shoe, [[x - 4, y], [x + 3, y], [x + 4, y + 2], [x + 9, y + 3], [x + 9, y + 5], [x - 4, y + 5]])
  r(C.sole, x - 4, y + 5, 13, 2)
  r(C.topD, x, y + 2, 4, 1); r(C.shoeD, x + 6, y + 3, 1, 2)
}

// bras : épaule, coude, main ; la manche s'arrête au poignet, avec un liseré doré
function arm({ limb, ell, r }, [s, e, h], far) {
  if (!far) limb(C.topDD, [s, e, h], 4.4) // ombre portée qui détache le bras
  limb(far ? C.topD : C.topL, [s, e], 3.4)
  limb(far ? C.topD : C.topL, [e, h], 2.9)
  if (!far) limb(C.topH, [[s[0] + 1, s[1]], [e[0] + 1, e[1]]], 0.7)
  const wx = h[0] - (h[0] - e[0]) * 0.18, wy = h[1] - (h[1] - e[1]) * 0.18
  ell(far ? C.goldD : C.gold, wx, wy, 2.9, 2)
  ell(far ? C.skinD : C.skin, h[0], h[1] + (h[1] >= e[1] ? 1 : -1), 3.1, 3.4)
  if (!far) { r(C.skinH, Math.round(h[0]), Math.round(h[1]) - 1, 2, 2); r(C.skinD, Math.round(h[0]) + 1, Math.round(h[1]) + 3, 2, 1) }
}

export function paintHero(raw, { legs, bob, arm: swing, flap, blink, run, back, front, smile }) {
  const base = tools(raw)
  const y = bob * 2
  // tout le haut du corps suit la respiration et le pas
  const up = tools((c, x, yy, w, h) => raw(c, x, yy + y, w, h))
  const { r, ell, poly, limb } = up
  const f = flap * 2

  // pan du foulard, derrière
  if (run) {
    poly(C.scarfD, [[24, 34], [26, 50], [12, 49 - f], [1, 52 - f * 2], [5, 43 - f], [0, 36 - f], [12, 37 - f]])
    poly(C.scarf, [[24, 34], [12, 38 - f], [3, 37 - f], [9, 42 - f], [22, 43]])
  } else {
    poly(C.scarfD, [[20, 38], [27, 48], [22, 61], [15 - f, 67 - f], [11 - f, 61], [16 - f, 50]])
    poly(C.scarf, [[20, 39], [23, 44], [17 - f, 60], [13 - f, 60], [17 - f, 49]])
  }

  // bras arrière
  const s = swing * 2
  if (back === 'up') arm(up, [[24, 48], [13, 42], [8, 29]], true)
  else arm(up, [[24, 48], [20 - s * 0.6, 57], [19 - s, 66 - Math.abs(s) * 0.3]], true)

  leg(base, 27, legs[0], true)
  leg(base, 37, legs[1], false)

  // tunique
  poly(C.top, [[23, 43], [43, 43], [46, 56], [50, 73], [34, 75], [16, 73], [20, 56]])
  poly(C.topD, [[23, 46], [27, 47], [26, 60], [23, 73], [16, 73], [20, 56]])
  poly(C.topL, [[41, 46], [44, 56], [47, 70], [42, 72], [40, 58]])
  limb(C.topD, [[31, 58], [29, 72]], 0.6); limb(C.topD, [[40, 60], [43, 72]], 0.6); limb(C.topH, [[37, 55], [37, 70]], 0.6)
  poly(C.topDD, [[16, 71], [34, 73], [50, 71], [50, 74], [34, 76], [16, 74]])
  for (let x = 19; x < 48; x += 5) r(C.gold, x, 72 + (x > 26 && x < 42 ? 1 : 0), 2, 1) // broderie de l'ourlet

  // foulard : tête et épaules
  ell(C.scarf, 33, 24, 18.5, 20)
  poly(C.scarf, [[16, 28], [50, 28], [50, 42], [46, 50], [36, 55], [22, 50], [18, 40]])
  ell(C.scarfL, 31, 16, 13, 10)
  ell(C.scarfH, 28, 11, 6, 2.6)
  poly(C.scarfD, [[15, 24], [19, 22], [20, 36], [25, 47], [30, 52], [22, 50], [17, 40]])
  limb(C.scarfD, [[22, 36], [28, 45], [37, 50]], 0.9)
  limb(C.scarfL, [[24, 34], [29, 42], [36, 46]], 0.7)
  poly(C.scarfDD, [[27, 45], [45, 43], [42, 46], [34, 47]]) // ombre sous le menton
  limb(C.scarfD, [[46, 46], [38, 53]], 0.8)

  // visage
  ell(C.scarfX, 36.5, 29, 12.6, 14.8) // creux du foulard
  ell(C.skin, 37.5, 29.5, 11, 13.4)
  ell(C.skinL, 39, 29, 8.6, 11)
  poly(C.skinD, [[27, 25], [29, 22], [30, 35], [34, 40], [38, 42], [32, 41], [28, 35]])
  r(C.skinH, 35, 19, 9, 2); r(C.skinH, 33, 21, 4, 1)
  r(C.scarfDD, 29, 17, 16, 2) // ombre du bord sur le front

  // yeux, sourcils
  for (const [x, w] of [[31, 6], [42, 5]]) {
    r(C.brow, x, 22, w, 1); r(C.brow, x + 1, 21, w - 2, 1)
    if (blink) { r(C.eye, x, 28, w, 1); r(C.skinDD, x, 27, w, 1) } else {
      r(C.eye, x, 25, w, 1)
      r(C.white, x, 26, w, 4)
      r(C.eye, x + 2, 26, 3, 4)
      r(C.white, x + 2, 26, 1, 1)
      r(C.skinD, x, 30, w, 1)
      r(C.eye, x + w, 25, 1, 1) // pointe des cils
    }
  }
  // nez, joues, bouche
  r(C.skinD, 40, 31, 1, 3); r(C.skinDD, 39, 34, 3, 1); r(C.skinH, 41, 30, 1, 3)
  r(C.blush, 30, 33, 4, 2); r(C.blush, 44, 33, 3, 2)
  if (smile) { r(C.lip, 34, 36, 10, 1); r(C.white, 35, 37, 8, 2); r(C.lip, 35, 39, 8, 1); r(C.lipL, 37, 40, 4, 1); r(C.lip, 33, 35, 1, 1); r(C.lip, 44, 35, 1, 1) }
  else { r(C.lip, 36, 37, 7, 1); r(C.lipL, 37, 38, 5, 1); r(C.lip, 35, 36, 1, 1); r(C.lip, 43, 36, 1, 1) }

  // bord du foulard qui encadre le visage
  limb(C.scarfH, [[46, 17], [49, 24], [49, 33]], 0.8)
  limb(C.scarfL, [[25, 24], [28, 18], [34, 15], [41, 15]], 0.8)

  // lunettes relevées sur le foulard
  limb(C.frame, [[21, 14], [27, 10]], 0.7)
  for (const x of [27, 40]) {
    ell(C.frame, x + 5, 10, 6, 4.6); ell(C.lens, x + 5, 10, 4.4, 3.1)
    r(C.white, x + 3, 8, 3, 1); r(C.white, x + 2, 9, 1, 2); r('#8fc4d8', x + 5, 11, 4, 1)
  }
  r(C.frame, 37, 9, 4, 1)

  // collier
  r(C.goldD, 36, 55, 1, 2); ell(C.gold, 36.5, 59, 2.2, 2.6); r(C.white, 36, 58, 1, 1)

  // bras avant
  if (front === 'up') arm(up, [[41, 49], [52, 42], [56, 28]])
  else if (front === 'wave') arm(up, [[41, 49], [53, 47], [55 + f, 33]])
  else arm(up, [[41, 49], [44 + s * 0.6, 58], [45 + s, 67 - Math.abs(s) * 0.3]])
}
