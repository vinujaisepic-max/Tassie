# Tasmania 2026 trip site

Stack: Vite + React + TypeScript + Tailwind, Three.js (space intro), MapLibre (map). Free end to end.

## Deploy without running npm yourself
1. Put this folder in a free GitHub repository (GitHub website: Add file > Upload files; do NOT upload node_modules).
2. In Netlify: Add new project > Import from Git > pick the repo. Build settings come from netlify.toml.
3. In Netlify > Project configuration > Environment variables add:
   - SITE_PASSCODE  (the passcode for the site)
   - VITE_MAPTILER_KEY  (your MapTiler key, restricted to your Netlify address)
   - TRIP_KEY  (the passcode for the shared expense tracker; never put it in the code)
Netlify builds in the cloud, so nothing needs installing on your PC. Each deploy uses 15 of the free 300 monthly credits.

## Local (optional)
    npm install
    copy .env.example .env.local
    npm run dev

- Itinerary (days, stays, activities, route): src/data/trip.ts
- Preview a trip date: add ?day=2026-12-26 to the address. Force the intro: add ?intro
- Passcode gate: netlify/edge-functions/gate.ts (needs SITE_PASSCODE; only runs on Netlify)
- Map provider is isolated in src/components/RouteMap3D.tsx

## Shared expense tracker
- public/expenses.html is the tracker (unedited). The Expenses tab (/tracker) shows it in a frame under the navbar.
- netlify/functions/trip-expenses.mts is the shared store (Netlify Blobs) at /api/trip-expenses. It needs the TRIP_KEY environment variable.
- After setting TRIP_KEY, redeploy. Check it while logged in to the site: open the browser console and run
  fetch('/api/trip-expenses',{headers:{'x-trip-key':'YOUR_PASSCODE'}}).then(r=>r.json()).then(console.log)
  (expect {expenses: [], meta: null, serverTime: ...}; a wrong passcode gives 401, a missing TRIP_KEY gives 503)

## Under the map (Trip facts and Trip life)
- src/components/BelowMap.tsx: ferry countdown (then "Day X of 12"), totals, and today's plan card.
- Preview any date with ?day=YYYY-MM-DD, e.g. /?day=2026-12-26.

## Security (what is in place)
- netlify/edge-functions/gate.ts: passcode gate for every page and /api route (SITE_PASSCODE). Signed, expiring login cookie (14 days); wrong guesses are slowed and blocked per IP after 5; no off-site redirects.
- netlify.toml: security headers on every response; a Content-Security-Policy on the home page and Expenses tab (only this site plus MapTiler); the tracker file only gets frame-ancestors.
- Secrets live in Netlify environment variables, never in the code: SITE_PASSCODE, TRIP_KEY, VITE_MAPTILER_KEY (this one is a browser key by design: restrict it to your site address in MapTiler).
