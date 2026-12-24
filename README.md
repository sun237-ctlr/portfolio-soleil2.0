# Portfolio de Nadia Soleil

React + Vite, pré-rendu en HTML statique, FR/EN, thème clair et sombre.

```bash
npm install
npm run dev      # développement
npm run build    # production (dans dist/)
npm run preview
```

## Modifier le contenu
Tout est dans `src/content.js`.

- **Photo** : ajouter `public/photo.jpg` puis `photo: '/photo.jpg'`
- **CV** : ajouter `public/cv-nadia-soleil.pdf` puis `cv: '/cv-nadia-soleil.pdf'`
- **Liens des projets** : renseigner `code` et `demo`
- **Certifications** : remplir la liste `certifications` (la section apparaît seule)

Si vous changez de domaine, remplacez l'adresse dans `index.html`, `public/robots.txt` et `public/sitemap.xml`.
