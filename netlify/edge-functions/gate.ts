// Passcode gate for the whole site (free on Netlify). Same passcode, same env var: SITE_PASSCODE.
// If it is missing, the site stays locked.
//
// Hardening in this version (the passcode itself is unchanged):
// - the login cookie is signed (HMAC) and expires, instead of being a bare hash
// - passcode and cookie checks are constant-time
// - wrong guesses are slowed down and, after a few, temporarily blocked per IP (best effort: each edge
//   server keeps its own counter, so this slows guessing rather than making it impossible)
// - login can only redirect to a path on this site (no open redirect)
// - API calls without a login get a JSON 401 instead of an HTML page
// - the login page sends strict security headers

declare const Netlify: { env: { get(key: string): string | undefined } };
interface Ctx { next(): Promise<Response>; ip?: string }

const COOKIE = "tassie_gate";
const COOKIE_DAYS = 14;
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const FAIL_DELAY_MS = 700;

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(s: string): Promise<ArrayBuffer> {
  return crypto.subtle.digest("SHA-256", enc.encode(s));
}

function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

async function hmacHex(passcode: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", await sha256(`tassie-gate-key:${passcode}`), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

async function makeToken(passcode: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + COOKIE_DAYS * 86400;
  return `v2.${exp}.${await hmacHex(passcode, `tassie-gate-v2:${exp}`)}`;
}

async function tokenValid(token: string, passcode: string): Promise<boolean> {
  const m = /^v2\.(\d{1,12})\.([a-f0-9]{64})$/.exec(token);
  if (!m) return false;
  if (Number(m[1]) <= Math.floor(Date.now() / 1000)) return false;
  const expected = await hmacHex(passcode, `tassie-gate-v2:${m[1]}`);
  return sameBytes(enc.encode(expected), enc.encode(m[2]));
}

async function passcodeMatches(given: string, passcode: string): Promise<boolean> {
  return sameBytes(new Uint8Array(await sha256(`tassie-pw:${given}`)), new Uint8Array(await sha256(`tassie-pw:${passcode}`)));
}

// best-effort attempt limiter (per edge server)
const fails = new Map<string, { n: number; first: number; until: number }>();
function blockedFor(ip: string): number {
  const r = fails.get(ip);
  return r && r.until > Date.now() ? Math.ceil((r.until - Date.now()) / 1000) : 0;
}
function recordFail(ip: string) {
  const now = Date.now();
  let r = fails.get(ip);
  if (!r || now - r.first > WINDOW_MS) r = { n: 0, first: now, until: 0 };
  r.n++;
  if (r.n >= MAX_FAILS) r.until = now + WINDOW_MS;
  fails.set(ip, r);
  if (fails.size > 5000) for (const [k, v] of fails) if (now - v.first > WINDOW_MS) fails.delete(k);
}

const SECURITY = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

function page(message: string, status: number, extra: Record<string, string> = {}): Response {
  const alert = message ? `<p role="alert">${message}</p>` : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Tasmania 2026</title>
<style>
:root{color-scheme:light dark}
body{margin:0;min-height:100dvh;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;background:#E8E3D6;color:#2A322E}
@media(prefers-color-scheme:dark){body{background:#121816;color:#F2F0EA}input{background:#1B2421;color:#F2F0EA;border-color:#A3B0AA}}
form{width:min(22rem,88vw);display:grid;gap:.9rem}
h1{font-family:Fraunces,Georgia,serif;font-weight:600;font-size:2.2rem;margin:0}
p{margin:0;line-height:1.6}
input,button{font:inherit;padding:.8rem 1rem;border-radius:.6rem;border:1px solid #52605B}
button{background:#1F5E4B;color:#fff;border-color:#1F5E4B;cursor:pointer}
[role=alert]{color:#B3261E}
@media(prefers-color-scheme:dark){[role=alert]{color:#FFB4AB}}
</style></head><body>
<form method="post"><h1>Tasmania 2026</h1><p>Private trip site. Enter the passcode.</p>${alert}
<input type="password" name="passcode" autocomplete="current-password" aria-label="Passcode" required autofocus>
<button type="submit">Enter</button></form></body></html>`;
  return new Response(html, { status, headers: { ...SECURITY, ...extra } });
}

const apiDenied = (status: number, error: string, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", ...extra },
  });

export default async (request: Request, context: Ctx): Promise<Response> => {
  const passcode = Netlify.env.get("SITE_PASSCODE");
  const url = new URL(request.url);
  const isApi = url.pathname.startsWith("/api/") || url.pathname.startsWith("/.netlify/");
  if (!passcode) return isApi ? apiDenied(503, "Locked.") : page("This site is locked until it has been set up.", 503);

  const cookie = request.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (m && (await tokenValid(decodeURIComponent(m[1]), passcode))) return context.next();

  const ip = context.ip || request.headers.get("x-nf-client-connection-ip") || "unknown";
  const wait = blockedFor(ip);
  if (wait > 0) {
    const h = { "retry-after": String(wait) };
    return isApi ? apiDenied(429, "Too many attempts.", h) : page("Too many attempts. Please wait a few minutes and try again.", 429, h);
  }

  const type = request.headers.get("content-type") ?? "";
  const isForm = request.method === "POST" && /^(application\/x-www-form-urlencoded|multipart\/form-data)/i.test(type);
  if (isForm && !isApi) {
    let given = "";
    try { given = String((await request.formData()).get("passcode") ?? "").slice(0, 200); } catch { /* fall through as a failed attempt */ }
    if (given && (await passcodeMatches(given, passcode))) {
      fails.delete(ip);
      const to = url.pathname.startsWith("//") ? "/" : url.pathname + url.search; // never redirect off-site
      return new Response(null, {
        status: 303,
        headers: {
          location: to,
          "set-cookie": `${COOKIE}=${await makeToken(passcode)}; Path=/; Max-Age=${COOKIE_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
          "cache-control": "no-store",
        },
      });
    }
    recordFail(ip);
    await new Promise((r) => setTimeout(r, FAIL_DELAY_MS));
    return page("Wrong passcode. Try again.", 401);
  }
  return isApi ? apiDenied(401, "Not signed in.") : page("", 401);
};

export const config = { path: "/*" };
