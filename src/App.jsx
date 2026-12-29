import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Cloud, Code2, Copy, Database, Download, Gamepad2, Mail, MapPin, Menu, Moon, Server, Sparkles, ShieldCheck, Sun, Trophy, X } from 'lucide-react'
import Game from './game/Game.jsx'
import { Face, Horizon, Vignette } from './game/Scape.jsx'
import { playStage } from './game/stage'
import { certifications, profile, projects, skills, timeline, ui } from './content'

// même ordre que les projets ; les étapes du jeu correspondantes commencent à la 4e
// même ordre que les projets de content.js ; AYA est montrée en premier sur la page
const SCENES = ['townhall', 'board', 'arcade', 'servers', 'aya', 'ohren']
const SHOWN = [...projects].sort((a, b) => (b.id === 'aya') - (a.id === 'aya'))
const ICONS = { code: Code2, server: Server, database: Database, cloud: Cloud, spark: Sparkles, shield: ShieldCheck }

// lucide-react ne fournit plus les logos de marques : l'icône GitHub est dessinée ici.
const Github = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
)

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]')
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target) }
      }),
      { rootMargin: '0px 0px -8% 0px' },
    )
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) return
      el.classList.add('wait')
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])
}

function useActiveSection() {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('#top, main section[id]').forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
  return active
}

function Diagram({ project, label }) {
  const [a, b, c] = project.flow
  const node = (y, text, main) => (
    <g>
      <rect className={main ? 'node node-main' : 'node'} x="70" y={y} width="220" height="56" rx="12" />
      <text className={main ? 'node-text node-text-main' : 'node-text'} x="180" y={y + 34}>{text}</text>
    </g>
  )
  return (
    <svg className="diagram" viewBox="58 22 376 316" role="img" aria-label={`${label} : ${project.title}, ${project.flow.join(', ')}, ${project.side}`}>
      <path className="wire" d="M180 92V152M180 208V268" />
      <path className="wire" d="M290 180H330" />
      {node(36, a)}
      {node(152, b, true)}
      {node(268, c)}
      <rect className="node node-side" x="330" y="158" width="92" height="44" rx="22" />
      <text className="node-text node-text-small" x="376" y="185">{project.side}</text>
    </svg>
  )
}

function ContactForm({ t }) {
  const [status, setStatus] = useState('idle')

  async function submit(e) {
    e.preventDefault()
    if (status === 'sending') return
    const form = e.currentTarget
    const data = new FormData(form)
    const blank = ['name', 'message'].find((k) => !String(data.get(k)).trim())
    if (blank) { form.elements[blank].value = ''; form.reportValidity(); return }
    data.set('_subject', `Portfolio : message de ${data.get('name')}`)
    setStatus('sending')
    try {
      const res = await fetch(profile.formspree, { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      form.reset()
      setStatus('ok')
    } catch {
      setStatus('fail')
    }
  }

  return (
    <form className="form" action={profile.formspree} method="post" onSubmit={submit}>
      <div className="row">
        <label>{t.name}<input name="name" autoComplete="name" required /></label>
        <label>{t.email}<input name="email" type="email" autoComplete="email" pattern="[^@\s]+@[^@\s]+\.[^@\s]+" required /></label>
      </div>
      <label>{t.type}
        <select name="projectType" required defaultValue="">
          <option value="" disabled>{t.choose}</option>
          {Object.entries(t.types).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
        </select>
      </label>
      <label>{t.message}<textarea name="message" rows="5" required /></label>
      {/* piège anti-robots de Formspree */}
      <input type="text" name="_gotcha" className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn btn-solid" aria-disabled={status === 'sending'}>
        {status === 'sending' ? t.sending : t.send} <ArrowRight size={17} />
      </button>
      <p className={`status ${status}`} role="status">
        {status === 'ok' && t.ok}
        {status === 'fail' && <>{t.fail}<a href={`mailto:${profile.email}`}>{profile.email}</a></>}
      </p>
    </form>
  )
}

export default function App({ lang = 'fr' }) {
  const [menu, setMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const [ready, setReady] = useState(false)
  const burger = useRef(null)
  const t = ui[lang]
  const tr = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v[lang] : v)
  const active = useActiveSection()
  useReveal()

  // Les boutons qui exigent JavaScript n'apparaissent qu'une fois le script chargé.
  // oxlint-disable-next-line react-hooks-js/set-state-in-effect
  useEffect(() => setReady(true), [])
  useEffect(() => { document.documentElement.classList.toggle('ready', ready) }, [ready])

  useEffect(() => {
    if (!menu) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setMenu(false)
      burger.current?.focus()
    }
    const onPointer = (e) => !e.target.closest('.header') && setMenu(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [menu])

  const toggleTheme = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch { /* stockage bloqué */ }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* l'adresse reste visible et sélectionnable */ }
  }

  const links = [['work', t.nav.work], ['skills', t.nav.skills], ['about', t.nav.about],
    ...(certifications.length ? [['certs', t.nav.certs]] : []), ['contact', t.nav.contact]]

  return (
    <>
      <a className="skip" href="#content">{t.skip}</a>

      <header className="header">
        <div className="wrap bar">
          <a href="#top" className="logo">NS<Sun size={18} strokeWidth={1.8} aria-hidden="true" /></a>
          <div className="tools">
            <a className="round lang" href={lang === 'fr' ? '/en/' : '/'} lang={lang === 'fr' ? 'en' : 'fr'} hrefLang={lang === 'fr' ? 'en' : 'fr'} aria-label={t.lang}>{lang === 'fr' ? 'EN' : 'FR'}</a>
            <button className="round theme" onClick={toggleTheme} aria-label={t.theme}>
              <Sun size={17} className="on-dark" /><Moon size={17} className="on-light" />
            </button>
            <button ref={burger} className="round burger" onClick={() => setMenu(!menu)} aria-label={t.menu} aria-expanded={menu} aria-controls="nav">
              {menu ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
          <nav id="nav" className={menu ? 'nav open' : 'nav'} aria-label="Navigation">
            {links.map(([id, text]) => (
              <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined} onClick={() => setMenu(false)}>{text}</a>
            ))}
          </nav>
        </div>
      </header>

      <main id="content">
        <Game lang={lang} />

        <section id="work" className="wrap">
          <div className="head" data-reveal><h2>{t.workTitle}</h2><p>{t.workLead}</p></div>
          {SHOWN.map((p, i) => (
            <article id={`p-${p.id}`} className="project" key={p.id} data-reveal>
              <div className="visual">
                <Vignette scene={SCENES[projects.indexOf(p)]} />
                <Diagram project={{ ...p, side: tr(p.side), flow: p.flow.map(tr) }} label={t.archi} />
              </div>
              <div className="body">
                <p className="eyebrow">{String(i + 1).padStart(2, '0')} · {tr(p.kind)}</p>
                <h3>{p.title}</h3>
                <p className="meta">{tr(p.role)} · {p.year}</p>
                <p>{tr(p.summary)}</p>
                <ul className="ticks">{tr(p.highlights).map((h) => <li key={h}><Check size={16} aria-hidden="true" />{h}</li>)}</ul>
                <ul className="tags">{p.tech.map((x) => <li key={x}>{x}</li>)}</ul>
                <div className="actions">
                  {p.demo && <a className="btn btn-solid" href={p.demo} target="_blank" rel="noreferrer">{t.demo} <ArrowUpRight size={17} /></a>}
                  {p.code && <a className="btn" href={p.code} target="_blank" rel="noreferrer"><Github /> {t.code}</a>}
                  {ready && <button className="btn" onClick={() => playStage(4 + projects.indexOf(p))}><Gamepad2 size={18} aria-hidden="true" /> {t.replay}</button>}
                </div>
              </div>
            </article>
          ))}
        </section>

        <section id="skills" className="wrap">
          <div className="head" data-reveal><h2>{t.skillsTitle}</h2><p>{t.skillsLead}</p></div>
          <div className="skills">
            {skills.map((s) => {
              const Icon = ICONS[s.icon]
              return (
                <div className="skill" key={s.icon} data-reveal>
                  <Icon size={24} strokeWidth={1.6} aria-hidden="true" />
                  <h3>{tr(s.title)}</h3>
                  <ul className="tags">{s.items.map((x) => <li key={tr(x)}>{tr(x)}</li>)}</ul>
                </div>
              )
            })}
          </div>
        </section>

        <section id="about" className="wrap">
          <div className="head" data-reveal><h2>{t.aboutTitle}</h2></div>
          <div className="about">
            <div className="about-text" data-reveal>
              {profile.photo && <img className="photo" src={profile.photo} alt={profile.name} width="160" height="160" loading="lazy" />}
              {t.about.map((p) => <p key={p}>{p}</p>)}
              <dl className="facts">
                {t.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>
              {profile.cv && <a className="btn" href={profile.cv} download><Download size={17} /> {t.cv}</a>}
              <blockquote><Face />{t.quote}</blockquote>
            </div>
            <div data-reveal>
              <h3 className="sub">{t.path}</h3>
              <ol className="timeline">
                {timeline.map((item) => (
                  <li key={item.title.fr}>
                    <p className="eyebrow">{tr(item.year)}</p>
                    <h4>{tr(item.title)}</h4>
                    <p>{tr(item.text)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {certifications.length > 0 && (
          <section id="certs" className="wrap">
            <div className="head"><h2>{t.certsTitle}</h2></div>
            <ul className="certs">
              {certifications.map((c) => (
                <li key={tr(c.title)}>
                  <Trophy size={20} strokeWidth={1.6} aria-hidden="true" />
                  {c.url ? <a href={c.url} target="_blank" rel="noreferrer">{tr(c.title)}</a> : <span>{tr(c.title)}</span>}
                  <small>{c.issuer} · {c.year}</small>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="contact" className="wrap">
          <div className="contact">
            <div data-reveal>
              <h2>{t.contactTitle}</h2>
              <p>{t.contactLead}</p>
              <ul className="direct">
                <li>
                  <Mail size={18} aria-hidden="true" /><a href={`mailto:${profile.email}`}>{profile.email}</a>
                  <button className="copy" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}<span aria-live="polite">{copied ? t.copied : t.copy}</span></button>
                </li>
                <li><Github /><a href={profile.github} target="_blank" rel="noreferrer">sun237-ctlr</a></li>
                <li><MapPin size={18} aria-hidden="true" />{profile.location}</li>
              </ul>
            </div>
            <div data-reveal><ContactForm t={t.form} /></div>
          </div>
        </section>
      </main>

      <Horizon />

      <footer className="wrap footer">
        <p>© 2026 {profile.name}</p>
        <a href="#top">{t.top} <ArrowUp size={15} /></a>
      </footer>
    </>
  )
}
