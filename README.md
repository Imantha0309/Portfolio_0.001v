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

## Admin page

The content editor lives at `#/admin` (e.g. `http://localhost:5173/#/admin`). It is not linked from the public site.

1. Generate a password hash:

   ```bash
   node scripts/hash-password.mjs "your password"
   ```

2. Paste the printed hash into `PASSWORD_HASH` in `src/admin/config.js` (it ships empty, so the admin stays locked until you do this).
3. Open `#/admin`, unlock, and edit. Changes are saved in this browser only.
4. While running `npm run dev`, the **Save** button writes the generated files straight into `src/data/`; **Save & deploy** also commits and pushes them so Vercel redeploys. On a deployed build these buttons are hidden, so use the Export tab: copy or download the generated files into `src/data/`, then redeploy.

**Security note:** this is a client-side gate on a static site. The hash is shipped in the public JavaScript bundle, so a short password can be cracked offline from it. Use a long passphrase, and don't treat it as real access control.

## Notes

- Fonts (Italiana, Urbanist) load from Google Fonts in `index.html`.
- All animation respects `prefers-reduced-motion`.
- Brand icons: Devicon (MIT) and Simple Icons (CC0). Use them only to link to your own profiles and keep their proportions and colours.
- Before launch: replace the placeholder URLs and email, and add a privacy note if you collect any personal data (Sri Lanka's PDPA takes effect 1 January 2027 for key parts).
