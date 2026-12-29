// Interface du jeu : mini-carte et boîte de dialogue.
import { useEffect, useRef, useState } from 'react'
import { Building2, Flag, Gamepad2, GraduationCap, Headphones, HeartPulse, Landmark, Mail, School, Server, ShieldCheck, SquareKanban } from 'lucide-react'
import { DIALOGS, person } from './life'
import { SIZE } from './human'

const ICONS = { start: Flag, school: School, campus: GraduationCap, office: Building2, townhall: Landmark, board: SquareKanban, arcade: Gamepad2, servers: Server, aya: HeartPulse, ohren: Headphones, cyber: ShieldCheck, mail: Mail }

export function MiniMap({ list, current, goTo, label }) {
  return (
    <ol className="map" style={{ '--done': current / (list.length - 1) }}>
      {list.map((x, i) => {
        const Icon = ICONS[x.scene]
        return (
          <li key={x.scene}>
            <button className={i === current ? 'on' : i < current ? 'seen' : ''} onClick={() => goTo(i)} aria-current={i === current ? 'step' : undefined} aria-label={label(x, i)}>
              <span><Icon size={14} aria-hidden="true" /></span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

// visage du personnage, découpé dans son image en pixels
function Portrait({ i }) {
  const ref = useRef(null)
  useEffect(() => {
    const ctx = ref.current.getContext('2d')
    ctx.clearRect(0, 0, 72, 72)
    // la tête est à environ 57 unités au-dessus des pieds
    const { W, FOOT, RES } = SIZE
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(person(i), (W / 2 - 11) * RES, (FOOT - 70) * RES, 24 * RES, 24 * RES, 0, 0, 72, 72)
  }, [i])
  return <canvas ref={ref} width="72" height="72" />
}

// la réplique s'écrit lettre par lettre (les lecteurs d'écran ont le texte complet à part)
export function Talk({ i, lang }) {
  const text = DIALOGS[i][lang].replace(/ ([?!:])/g, '\u00a0$1')
  const [n, setN] = useState(0)
  useEffect(() => {
    const step = matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 1
    const id = setInterval(() => setN((v) => {
      if (v + step >= text.length) clearInterval(id)
      return v + step
    }), 24)
    return () => clearInterval(id)
  }, [text])
  return (
    <div className="talk" aria-hidden="true">
      <Portrait i={i} />
      <p><b>{DIALOGS[i].who[lang]}</b>{text.slice(0, n)}<i>{text.slice(n)}</i></p>
    </div>
  )
}
