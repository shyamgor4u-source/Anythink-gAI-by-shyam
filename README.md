# Anythink/g AI

A click-driven, cinematic story site (F00–F14, ending with a free AI skills pack at /#gift). Vite + React 19 + TypeScript + Tailwind CSS v4 + Three.js (custom GLSL liquid shader) + Web Audio foley. Design contract: [DESIGN.md](./DESIGN.md).

```bash
npm install
npm run dev        # local dev server
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

- Rename the assistant: `src/config/brand.ts` → `ASSISTANT_NAME`.
- Scene copy and order: `src/data/scenes.ts`.
- Verify (needs Chrome): `npm run preview` then `node scripts/verify.mjs` (writes screenshots to `shots/`).

Deploy: it's a static site. Vercel / Netlify / Cloudflare Pages: build command `npm run build`, output directory `dist`. Deep links use URL hashes, so no rewrite rules are needed.
