// Le volume des dessins : lumière venant d'en haut à gauche, ombres bleutées et contour de la couleur de ce qu'il entoure.
const WARM = [255, 238, 214]
const COOL = [46, 24, 78]
const INK = [34, 16, 34]

const mix = (d, i, to, t) => { for (let k = 0; k < 3; k++) d[i + k] += (to[k] - d[i + k]) * t }

// `round` : arrondit aussi chaque aplat de couleur, pour les personnages
export function relief(g, w, h, round) {
  const image = g.getImageData(0, 0, w, h)
  const d = image.data
  const src = d.slice()
  const at = (x, y) => (y * w + x) * 4
  const full = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[at(x, y) + 3] > 0
  const same = (a, b) => src[a] === src[b] && src[a + 1] === src[b + 1] && src[a + 2] === src[b + 2]

  if (round) for (let y = 0; y < h; y++) for (let x = 0; x < w;) {
    if (!full(x, y)) { x++; continue }
    let end = x + 1
    while (full(end, y) && same(at(x, y), at(end, y))) end++
    const n = end - x
    if (n >= 5) {
      for (let k = Math.ceil(n * 0.66); k < n; k++) mix(d, at(x + k, y), COOL, k > n * 0.84 ? 0.36 : 0.2)
      for (let k = 0; k < Math.floor(n * 0.2); k++) mix(d, at(x + k, y), WARM, 0.2)
    }
    x = end
  }

  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = at(x, y)
    if (full(x, y)) {
      // bords : clairs côté lumière, sombres côté ombre
      if (!full(x, y - 1) || !full(x - 1, y)) mix(d, i, WARM, 0.4)
      else if (!full(x, y + 1) || !full(x + 1, y)) mix(d, i, COOL, 0.46)
      else if (!full(x + 2, y) || !full(x, y + 2)) mix(d, i, COOL, 0.18)
      else if (!full(x, y - 2) || !full(x - 2, y)) mix(d, i, WARM, 0.14)
      continue
    }
    // contour : la couleur voisine, très assombrie (un peu moins sur le dessus)
    const n = full(x, y + 1) ? [x, y + 1, 0.64] : full(x + 1, y) ? [x + 1, y, 0.68] : full(x - 1, y) ? [x - 1, y, 0.76] : full(x, y - 1) ? [x, y - 1, 0.82] : null
    if (!n) continue
    const j = at(n[0], n[1])
    for (let k = 0; k < 3; k++) d[i + k] = src[j + k] + (INK[k] - src[j + k]) * n[2]
    d[i + 3] = 255
  }
  g.putImageData(image, 0, 0)
}
