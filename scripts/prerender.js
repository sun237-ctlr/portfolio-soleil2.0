// Écrit une page HTML complète par langue (/ et /en/), lisible sans JavaScript.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { render } from '../dist-ssr/entry-server.js'

const dist = new URL('../dist/', import.meta.url)
const template = readFileSync(new URL('index.html', dist), 'utf8')
const site = 'https://portfolio-soleil2-0-7upp.vercel.app/'

function swap(html, from, to) {
  if (!html.includes(from)) throw new Error(`Repère introuvable : ${from}`)
  return html.replaceAll(from, () => to)
}

writeFileSync(new URL('index.html', dist), swap(template, '<!--app-->', render('fr')))

let en = swap(template, '<!--app-->', render('en'))
en = swap(en, '<html lang="fr">', '<html lang="en">')
en = swap(en, 'Portfolio de Nadia Soleil, développeuse full-stack et étudiante en cybersécurité à Douala : React, Node.js, Python, PostgreSQL et IA appliquée.', 'Portfolio of Nadia Soleil, full-stack developer and cybersecurity student in Douala: React, Node.js, Python, PostgreSQL and applied AI.')
en = swap(en, 'Nadia Soleil, développeuse full-stack à Douala', 'Nadia Soleil, full-stack developer in Douala')
en = swap(en, '<meta property="og:title" content="Nadia Soleil, développeuse full-stack">', '<meta property="og:title" content="Nadia Soleil, full-stack developer">')
en = swap(en, 'React, Node.js, Python, PostgreSQL et IA appliquée. Découvrez mes projets.', 'React, Node.js, Python, PostgreSQL and applied AI. See my projects.')
en = swap(en, 'content="fr_FR"', 'content="en_US"')
en = swap(en, `<link rel="canonical" href="${site}">`, `<link rel="canonical" href="${site}en/">`)
en = swap(en, `<meta property="og:url" content="${site}">`, `<meta property="og:url" content="${site}en/">`)
mkdirSync(new URL('en/', dist), { recursive: true })
writeFileSync(new URL('en/index.html', dist), en)
rmSync(new URL('../dist-ssr', import.meta.url), { recursive: true })
