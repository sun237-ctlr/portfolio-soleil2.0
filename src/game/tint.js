// Les personnages reçoivent la même couleur du soir que la rue, image par image (résultat gardé en mémoire).
import { shadeAt } from './light'

const cache = new WeakMap()

export function tinted(img, progress) {
  const step = Math.round(progress * 24)
  let steps = cache.get(img)
  if (!steps) cache.set(img, (steps = []))
  if (!steps[step]) {
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    const g = c.getContext('2d')
    g.drawImage(img, 0, 0)
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = shadeAt(step / 24)
    g.fillRect(0, 0, c.width, c.height)
    steps[step] = c
  }
  return steps[step]
}
