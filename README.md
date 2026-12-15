# Tasmania 2026 trip site

Stack: Vite + React + TypeScript + Tailwind, Three.js (space intro), MapLibre (map). Free end to end.

## Deploy without running npm yourself
1. Put this folder in a free GitHub repository (GitHub website: Add file > Upload files; do NOT upload node_modules).
2. In Netlify: Add new project > Import from Git > pick the repo. Build settings come from netlify.toml.
3. In Netlify > Project configuration > Environment variables add:
   - SITE_PASSCODE  (the passcode for the site)
   - VITE_MAPTILER_KEY  (your MapTiler key, restricted to your Netlify address)
Netlify builds in the cloud, so nothing needs installing on your PC. Each deploy uses 15 of the free 300 monthly credits.

## Local (optional)
    npm install
    copy .env.example .env.local
    npm run dev

- Trip stops: src/data/route.ts (placeholders until real stops are added)
- Passcode gate: netlify/edge-functions/gate.ts (needs SITE_PASSCODE; only runs on Netlify)
- Map provider is isolated in src/components/RouteMap3D.tsx
