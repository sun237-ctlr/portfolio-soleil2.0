// ─── TOUT LE CONTENU DU PORTFOLIO SE MODIFIE ICI ───
// Un texte bilingue s'écrit { fr: '...', en: '...' }.

export const profile = {
  name: 'Nadia Soleil',
  email: 'soleilnzepang@gmail.com',
  github: 'https://github.com/sun237-ctlr',
  location: 'Douala, Cameroun',
  formspree: 'https://formspree.io/f/xgogydzp',
  // Mettez le fichier dans public/ puis indiquez son chemin. Tant que c'est null, rien de cassé ne s'affiche.
  photo: '/photo.jpg', // ex. '/photo.jpg'
  cv: '/cv-nadia-soleil.pdf', // ex. '/cv-nadia-soleil.pdf'
}

// code / demo : collez l'adresse du dépôt ou du site. Tant que c'est null, le bouton est masqué.
// shot : ajoutez '/nom.png' (fichier dans public/) pour montrer une vraie capture à l'intérieur du bâtiment
export const projects = [
  {
    id: 'e-mairie',
    title: 'e-Mairie Douala',
    kind: { fr: 'Services municipaux en ligne', en: 'Online municipal services' },
    year: '2025 – 2026',
    role: { fr: 'Développeuse full-stack', en: 'Full-stack developer' },
    summary: {
      fr: 'Portail web permettant aux citoyens de Douala de demander et suivre leurs documents administratifs municipaux.',
      en: 'Web portal where Douala residents request and track municipal administrative documents.',
    },
    highlights: {
      fr: ['Authentification sécurisée par JWT', 'Assistant conversationnel via l’API Groq', 'Suivi des demandes'],
      en: ['Secure JWT authentication', 'Conversational assistant powered by the Groq API', 'Request tracking'],
    },
    tech: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Groq API', 'JWT', 'Tailwind CSS'],
    flow: ['React', 'Express + JWT', 'PostgreSQL'],
    side: 'Groq API',
    code: null,
    demo: null,
  },
  {
    id: 'taskflow',
    title: 'TaskFlow Pro',
    kind: { fr: 'Gestion collaborative des tâches', en: 'Collaborative task management' },
    year: '2026',
    role: { fr: 'Développeuse full-stack', en: 'Full-stack developer' },
    summary: {
      fr: 'Application collaborative de gestion des tâches, déployée en production sur Render.',
      en: 'Collaborative task management app, deployed to production on Render.',
    },
    highlights: {
      fr: ['Assignation des tâches aux utilisateurs', 'Suivi de la progression', 'Interface responsive'],
      en: ['Task assignment across users', 'Progress tracking', 'Responsive interface'],
    },
    tech: ['Python', 'Flask', 'SQLAlchemy', 'PostgreSQL', 'Jinja2', 'Render'],
    flow: ['Jinja2', 'Flask + SQLAlchemy', 'PostgreSQL'],
    side: 'Render',
    code: null,
    demo: null,
  },
  {
    id: 'obsidian',
    title: 'Obsidian Club',
    kind: { fr: 'Plateforme multi-jeux', en: 'Multi-game platform' },
    year: '2026',
    role: { fr: 'Développeuse frontend', en: 'Frontend developer' },
    summary: {
      fr: 'Sept jeux classiques réunis dans une seule application React.',
      en: 'Seven classic games gathered in a single React application.',
    },
    highlights: {
      fr: ['Pong, Snake, 2048, Flappy Bird, Tic Tac Toe et plus', 'Algorithmes de jeu écrits en JavaScript', 'Rendu avec l’API Canvas'],
      en: ['Pong, Snake, 2048, Flappy Bird, Tic Tac Toe and more', 'Game logic written in JavaScript', 'Rendering with the Canvas API'],
    },
    tech: ['React', 'Vite', 'JavaScript', 'Canvas API', 'Lucide React', 'Tailwind CSS'],
    flow: ['React + Vite', 'Game loop', 'Canvas API'],
    side: { fr: '7 jeux', en: '7 games' },
    code: null,
    demo: null,
  },
  {
    id: 'ai-stack',
    title: 'Local AI Stack',
    kind: { fr: 'Infrastructure d’IA locale', en: 'Local AI infrastructure' },
    year: '2026',
    role: { fr: 'Backend et infrastructure', en: 'Backend and infrastructure' },
    summary: {
      fr: 'Exploration d’une architecture complète d’IA exécutée en local, structurée en deux phases.',
      en: 'Exploration of a complete, locally run AI architecture, built in two phases.',
    },
    highlights: {
      fr: ['Conteneurisation avec Docker', 'Modèles de langage exécutés en local avec Ollama', 'API FastAPI et exploration d’une architecture RAG'],
      en: ['Containerised with Docker', 'Language models run locally with Ollama', 'FastAPI service and exploration of a RAG architecture'],
    },
    tech: ['Docker', 'Ollama', 'FastAPI', 'Python', 'RAG', 'Linux'],
    flow: ['FastAPI', 'RAG', 'Ollama'],
    side: 'Docker',
    code: null,
    demo: null,
  },
]

export const skills = [
  { icon: 'code', title: 'Frontend', items: ['React', 'JavaScript', 'HTML/CSS', 'Vite', 'Tailwind CSS'] },
  { icon: 'server', title: 'Backend', items: ['Node.js', 'Express', 'Python', 'Flask', 'FastAPI'] },
  { icon: 'database', title: { fr: 'Données', en: 'Data' }, items: ['PostgreSQL', 'SQL', 'Prisma ORM', { fr: 'Conception de bases', en: 'Database design' }] },
  { icon: 'cloud', title: 'DevOps', items: ['Git', 'Docker', 'Linux', 'Vercel', 'Render'] },
  { icon: 'spark', title: { fr: 'IA appliquée', en: 'Applied AI' }, items: ['Groq API', 'Ollama', 'RAG', { fr: 'Intégration de LLM', en: 'LLM integration' }, 'Prompt engineering'] },
]

export const timeline = [
  { year: '2023 – 2024', title: { fr: 'Baccalauréat C', en: 'Baccalauréat C (science track)' }, text: { fr: 'Mathématiques et sciences physiques.', en: 'Mathematics and physical sciences.' } },
  { year: '2024', title: { fr: 'Début du DUT en Génie Informatique', en: 'Started a DUT in Computer Engineering' }, text: { fr: 'IUT de Douala.', en: 'University Institute of Technology (IUT), Douala.' } },
  { year: { fr: 'Janv. – juin 2026', en: 'Jan – Jun 2026' }, title: { fr: 'Stagiaire développeuse full-stack, DIGIPLUS Consulting', en: 'Full-stack developer intern, DIGIPLUS Consulting' }, text: { fr: 'Composants web dynamiques pour la transformation digitale des clients, en équipe agile.', en: 'Dynamic web components for clients’ digital transformation, in an agile team.' } },
  { year: '2026', title: { fr: 'DUT obtenu', en: 'DUT awarded' }, text: { fr: 'Projet de fin d’études : e-Mairie Douala, avec authentification et IA.', en: 'Final project: e-Mairie Douala, with authentication and AI.' } },
]

// La section reste masquée si la liste est vide. Ajoutez url: 'https://...' pour rendre une ligne cliquable.
const cisco = 'Cisco Networking Academy'
export const certifications = [
  { title: { fr: 'Cybercriminalité', en: 'Cybercrime' }, issuer: 'UNODC e-learning', year: '2026' },
  { title: 'Python Essentials 2', issuer: cisco, year: '2026' },
  { title: 'Python Essentials 1', issuer: cisco, year: '2026' },
  { title: { fr: 'Créer de la valeur métier avec l’IA (badge)', en: 'Creating business value with AI (badge)' }, issuer: 'Microsoft Learn', year: '2026' },
  { title: 'HTML Essentials', issuer: cisco, year: '2026' },
]

export const ui = {
  fr: {
    nav: { work: 'Projets', skills: 'Compétences', about: 'Parcours', contact: 'Contact', certs: 'Certifications' },
    skip: 'Aller au contenu', theme: 'Changer de thème', menu: 'Menu', lang: 'EN, switch to English',
    role: 'Développeuse full-stack',
    headline: ['Des expériences numériques ', 'élégantes', ', du code à l’IA.'],
    intro: 'Diplômée en Génie Informatique de l’IUT de Douala, je conçois des applications web complètes avec React, Node.js, Python et PostgreSQL.',
    see: 'Voir les projets', write: 'Me contacter', cv: 'Télécharger mon CV',
    facts: [['Diplôme', 'DUT Génie Informatique, IUT de Douala (2026)'], ['Expérience', 'Full-stack chez DIGIPLUS Consulting (janv. – juin 2026)'], ['Stack', 'React, Node.js, Python, PostgreSQL'], ['Basée à', 'Douala, Cameroun']],
    workTitle: 'Projets', workLead: 'Quatre réalisations, avec leur architecture.',
    archi: 'Architecture', code: 'Code', demo: 'Voir en ligne', replay: 'Voir dans le jeu',
    skillsTitle: 'Compétences', skillsLead: 'Les outils avec lesquels je construis, de l’interface au déploiement.',
    aboutTitle: 'À propos',
    about: [
      'Passionnée par la technologie, je crée des solutions web qui allient code soigné, architecture réfléchie et design raffiné.',
      'Ma méthode est itérative : je valide chaque étape avant de passer à la suivante, et chaque ligne de code comme chaque pixel doit avoir une raison d’être.',
      'L’IA me fascine, en particulier les architectures RAG et les LLM. Je veux contribuer à l’écosystème tech africain avec des solutions de niveau international.',
    ],
    quote: 'Le code n’est pas juste de la logique, c’est de l’art. Chaque projet est une occasion de créer quelque chose de beau.',
    path: 'Mon parcours',
    certsTitle: 'Certifications',
    contactTitle: 'Travaillons ensemble', contactLead: 'Projet full-stack, conseil technique, intégration d’IA ou mission freelance : écrivez-moi, je réponds sous 24 à 48 heures.',
    copy: 'Copier', copied: 'Copié',
    form: {
      name: 'Nom', email: 'Email', type: 'Type de projet', message: 'Message', choose: 'Sélectionnez', send: 'Envoyer', sending: 'Envoi…',
      types: { 'full-stack': 'Application full-stack', consultation: 'Consultation technique', 'ai-integration': 'Intégration IA', freelance: 'Freelance / mission', other: 'Autre' },
      ok: 'Message envoyé. Je vous répondrai sous 24 à 48 heures.',
      fail: 'L’envoi a échoué. Votre texte est conservé : réessayez ou écrivez-moi à ',
    },
    top: 'Haut de page',
    game: { play: 'Jouer', playSound: 'Jouer avec le son', sound: 'Son', how: 'Fais défiler, ou utilise les flèches et le saut, pour parcourir mon histoire. Ramasse mes outils en chemin.', skip: 'Passer le jeu', more: 'Voir la fiche', items: 'Outils', stage: 'Étape', start: 'Départ', left: 'Reculer', right: 'Avancer', jump: 'Sauter', all: 'Bravo, tous les outils sont ramassés.', enter: 'Entrer', exit: 'Sortir', unlocked: 'DÉBLOQUÉ', illustration: 'Illustration animée' },
  },
  en: {
    nav: { work: 'Work', skills: 'Skills', about: 'About', contact: 'Contact', certs: 'Certifications' },
    skip: 'Skip to content', theme: 'Toggle theme', menu: 'Menu', lang: 'FR, passer en français',
    role: 'Full-stack developer',
    headline: ['Building ', 'elegant', ' digital experiences with code, design and AI.'],
    intro: 'Computer Engineering graduate from IUT Douala. I build complete web applications with React, Node.js, Python and PostgreSQL.',
    see: 'View projects', write: 'Get in touch', cv: 'Download my résumé',
    facts: [['Degree', 'DUT in Computer Engineering, IUT Douala (2026)'], ['Experience', 'Full-stack at DIGIPLUS Consulting (Jan – Jun 2026)'], ['Stack', 'React, Node.js, Python, PostgreSQL'], ['Based in', 'Douala, Cameroon']],
    workTitle: 'Selected work', workLead: 'Four projects, each with its architecture.',
    archi: 'Architecture', code: 'Code', demo: 'Live site', replay: 'See it in the game',
    skillsTitle: 'Skills', skillsLead: 'The tools I build with, from interface to deployment.',
    aboutTitle: 'About',
    about: [
      'I love technology and build web products that combine careful code, considered architecture and refined design.',
      'I work iteratively: each step is validated before the next, and every line of code and every pixel needs a reason to be there.',
      'AI fascinates me, especially RAG architectures and LLMs. I want to contribute to the African tech ecosystem with world-class products.',
    ],
    quote: 'Code is not just logic, it is art. Every project is a chance to make something beautiful.',
    path: 'My journey',
    certsTitle: 'Certifications',
    contactTitle: 'Let’s work together', contactLead: 'Full-stack project, technical advice, AI integration or freelance work: write to me, I reply within 24 to 48 hours.',
    copy: 'Copy', copied: 'Copied',
    form: {
      name: 'Name', email: 'Email', type: 'Project type', message: 'Message', choose: 'Select', send: 'Send message', sending: 'Sending…',
      types: { 'full-stack': 'Full-stack application', consultation: 'Technical consulting', 'ai-integration': 'AI integration', freelance: 'Freelance / contract', other: 'Other' },
      ok: 'Message sent. I will reply within 24 to 48 hours.',
      fail: 'Sending failed. Your text is kept: try again or email me at ',
    },
    top: 'Back to top',
    game: { play: 'Play', playSound: 'Play with sound', sound: 'Sound', how: 'Scroll, or use the arrows and jump, to walk through my story. Collect my tools on the way.', skip: 'Skip the game', more: 'Details', items: 'Tools', stage: 'Stage', start: 'Start', left: 'Move back', right: 'Move forward', jump: 'Jump', all: 'Well done, you collected every tool.', enter: 'Go inside', exit: 'Leave', unlocked: 'UNLOCKED', illustration: 'Animated illustration' },
  },
}
