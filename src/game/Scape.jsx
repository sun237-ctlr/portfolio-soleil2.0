// Vignettes en pixels pour le reste du site, dessinées avec les mêmes décors que le jeu.
import { useEffect, useRef } from 'react'
import { drawSky } from './light'
import { drawBank, drawWouri } from './douala'
import { drawHero, drawScene } from './sprites'
import { place } from './human'
import { person } from './life'

const still = { walking: false, pos: 0, air: false, tick: 0, facing: 1, shadow: 11 }

// le bâtiment d'un projet, comme dans le jeu
export function Vignette({ scene }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.imageSmoothingEnabled = false
    const sky = ctx.createLinearGradient(0, 0, 0, 148)
    sky.addColorStop(0, '#7fb0cc'); sky.addColorStop(1, '#f6dfc4')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, 220, 172)
    ctx.fillStyle = '#9caf88'; ctx.fillRect(0, 152, 220, 5)
    ctx.fillStyle = '#4b2f33'; ctx.fillRect(0, 157, 220, 15)
    drawScene(ctx, scene, 120, 152, 0, false)
    drawHero(ctx, 30, 152, still)(0)
  }, [scene])
  return <canvas ref={ref} className="vignette" width="440" height="344" aria-hidden="true" />
}

// coucher de soleil sur le Wouri, pour fermer la page
export function Horizon() {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const draw = () => {
      const w = Math.ceil(cv.clientWidth / 2), h = 130, ground = 116
      if (!w) return
      cv.width = w * 2
      cv.height = h * 2
      const ctx = cv.getContext('2d')
      ctx.setTransform(2, 0, 0, 2, 0, 0)
      ctx.imageSmoothingEnabled = false
      drawSky(ctx, w, h, ground, 0.62, 0)
      drawWouri(ctx, w, h, ground, 0, 0, 0.62)
      drawBank(ctx, w, ground, 0)
      ctx.fillStyle = '#9caf88'; ctx.fillRect(0, ground, w, 4)
      ctx.fillStyle = '#4b2f33'; ctx.fillRect(0, ground + 4, w, h - ground - 4)
      drawHero(ctx, Math.round(w * 0.3), ground, { ...still, greet: true })(0)
      place(ctx, person(11), Math.round(w * 0.3) + 36, ground, { flip: true })
    }
    const ro = new ResizeObserver(draw)
    ro.observe(cv)
    return () => ro.disconnect()
  }, [])
  return <canvas ref={ref} className="horizon" aria-hidden="true" />
}

// Soleil, en portrait, pour la citation
export function Face() {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, 26, 28)
    ctx.save(); ctx.translate(-3, -1); drawHero(ctx, 16, 46, still)(0); ctx.restore()
  }, [])
  return <canvas ref={ref} className="face" width="52" height="56" aria-hidden="true" />
}
