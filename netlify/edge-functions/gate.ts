// Passcode gate for the whole site. Free on Netlify.
// Set the passcode in the Netlify env var SITE_PASSCODE. If it is missing, the site stays locked.

declare const Netlify: { env: { get(key: string): string | undefined } };
interface Ctx {
  next(): Promise<Response>;
}

const COOKIE = "tassie_gate";
const MAX_AGE = 60 * 60 * 24 * 30;

async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function page(message: string, status: number): Response {
  const alert = message ? `<p role="alert">${message}</p>` : "";
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Tasmania 2026</title>
<style>
:root{color-scheme:light dark}
body{margin:0;min-height:100dvh;display:grid;place-items:center;font-family:Inter,system-ui,sans-serif;background:#F7F5F0;color:#1B2622}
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
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

export default async (request: Request, context: Ctx): Promise<Response> => {
  const passcode = Netlify.env.get("SITE_PASSCODE");
  if (!passcode) return page("This site is locked until a passcode is set.", 503);

  const token = await sha256(`tassie-gate:${passcode}`);
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`));
  if (match && match[1] === token) return context.next();

  if (request.method === "POST") {
    const form = await request.formData();
    const given = String(form.get("passcode") ?? "");
    if ((await sha256(`tassie-gate:${given}`)) === token) {
      const url = new URL(request.url);
      return new Response(null, {
        status: 303,
        headers: {
          location: url.pathname + url.search,
          "set-cookie": `${COOKIE}=${token}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
          "cache-control": "no-store",
        },
      });
    }
    return page("Wrong passcode. Try again.", 401);
  }
  return page("", 401);
};

export const config = { path: "/*" };
