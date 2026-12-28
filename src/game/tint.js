// La couleur du soir et le liseré de lumière, calculés image par image puis gardés en mémoire.
import { shadeAt } from './light'

const cache = new WeakMap()
const rims = new WeakMap()

// [jusqu'à ce moment du parcours, côté d'où vient la lumière (1 : gauche), couleur, force]
const SUNS = [[0.12, 1, '#ffb39c', 0.6], [0.45, 1, '#fff1c8', 0.55], [0.62, -1, '#ffbe63', 0.66], [0.76, -1, '#ff7650', 0.8], [2, -1, '#93a8ff', 0.6]]
let sun = 1

export function setSun(progress) { sun = SUNS.findIndex((s) => progress <= s[0]) }

const blank = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

// bord éclairé par le soleil ou la lune ; `flipped` quand l'image est dessinée en miroir
export function rim(img, flipped = false) {
  if (!img.core) return img
  const key = sun * 2 + Number(flipped)
  let all = rims.get(img)
  if (!all) rims.set(img, (all = []))
  if (!all[key]) {
    const [, side, color, strength] = SUNS[sun]
    const edge = blank(img.width, img.height)
    const e = edge.getContext('2d')
    e.drawImage(img.core, 0, 0)
    e.globalCompositeOperation = 'destination-out'
    e.drawImage(img.core, (flipped ? -side : side) * 2, 2)
    e.globalCompositeOperation = 'source-in'
    e.fillStyle = color
    e.fillRect(0, 0, edge.width, edge.height)
    const c = blank(img.width, img.height)
    const g = c.getContext('2d')
    g.drawImage(img, 0, 0)
    g.globalAlpha = strength
    g.drawImage(edge, 0, 0)
    c.core = img.core
    all[key] = c
  }
  return all[key]
}

export function tinted(img, progress) {
  const step = Math.round(progress * 24)
  let steps = cache.get(img)
  if (!steps) cache.set(img, (steps = []))
  if (!steps[step]) {
    const c = blank(img.width, img.height)
    const g = c.getContext('2d')
    g.drawImage(img, 0, 0)
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = shadeAt(step / 24)
    g.fillRect(0, 0, c.width, c.height)
    steps[step] = c
  }
  return steps[step]
}
