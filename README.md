# Imantha Ushan - Portfolio

React + Vite + Framer Motion. Sections: Hero, Skills (orbit), Projects (fan showcase), Connect footer (3D icons).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in /dist
```

Needs Node 18 or newer.

## Make it yours (no component edits needed)

| What | Where |
| --- | --- |
| Name, role, intro, stats, email, nav | `src/data/site.js` |
| Skills in the orbit | `src/data/skills.js` (icons in `public/icons`) |
| Projects (exactly one `featured: true`) | `src/data/projects.js` |
| Social links, colours, rotation speed | `src/data/socials.js` |
| Photos | replace `public/images/profile.svg` and `skills-photo.svg` (then update the paths in `site.js`) |
| Project screenshots | replace `public/images/project-1.svg` ... `project-5.svg` (720 x 920 works best) |

## Notes

- Fonts (Italiana, Urbanist) load from Google Fonts in `index.html`.
- All animation respects `prefers-reduced-motion`.
- Brand icons: Devicon (MIT) and Simple Icons (CC0). Use them only to link to your own profiles and keep their proportions and colours.
- Before launch: replace the placeholder URLs and email, and add a privacy note if you collect any personal data (Sri Lanka's PDPA takes effect 1 January 2027 for key parts).
