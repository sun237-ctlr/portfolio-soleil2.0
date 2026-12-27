import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/lora'
import '@fontsource-variable/lora/wght-italic.css'
import '@fontsource-variable/dm-sans'
import '@fontsource/jersey-10'
import './index.css'
import App from './App.jsx'
import './pixel.css'

const root = document.getElementById('root')
const lang = location.pathname.startsWith('/en') ? 'en' : 'fr'
const app = <StrictMode><App lang={lang} /></StrictMode>

// En production le HTML est pré-généré (voir scripts/prerender.js).
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
