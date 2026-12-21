import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

// Shared store for the Tasmania trip expense tracker.
// One blob per expense ("exp/<id>") so two people adding at once never overwrite each other,
// plus one "meta" blob for accounts + budget. Access requires the TRIP_KEY passcode.

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function cleanExpense(x: any) {
  if (!x || typeof x !== "object" || !ID_RE.test(String(x.id))) return null;
  const amount = Number(x.amount);
  if (!Number.isFinite(amount) || Math.abs(amount) > 1e7) return null;
  return {
    id: String(x.id),
    date: str(x.date, 10),
    day: str(x.day, 20),
    title: str(x.title, 300),
    category: str(x.category, 60),
    amount,
    currency: str(x.currency, 5) || "AUD",
    paidBy: str(x.paidBy, 80),
    loggedBy: str(x.loggedBy, 80),
    splitType: str(x.splitType, 30),
    splitBetween: Array.isArray(x.splitBetween) ? x.splitBetween.slice(0, 40).map((s: unknown) => str(s, 80)) : [],
    status: str(x.status, 20),
    notes: str(x.notes, 1000),
    createdAt: str(x.createdAt, 10),
    updatedAt: new Date().toISOString(),
  };
}

function cleanMeta(m: any) {
  if (!m || typeof m !== "object" || !Array.isArray(m.accounts)) return null;
  const accounts = m.accounts.slice(0, 40).map((a: any) => ({
    id: str(a?.id, 64), name: str(a?.name, 80), email: str(a?.email, 120), pin: str(a?.pin, 12),
    group: str(a?.group, 80), color: str(a?.color, 9), createdAt: str(a?.createdAt, 10),
  })).filter((a: any) => a.id && a.name);
  const budgetAud = Number(m.budgetAud);
  if (!accounts.length) return null;
  return { accounts, budgetAud: Number.isFinite(budgetAud) ? budgetAud : 0, updatedAt: new Date().toISOString() };
}

async function snapshot(store: ReturnType<typeof getStore>) {
  const { blobs } = await store.list({ prefix: "exp/" });
  const expenses: unknown[] = [];
  for (let i = 0; i < blobs.length; i += 25) {
    const chunk = await Promise.all(
      blobs.slice(i, i + 25).map((b) => store.get(b.key, { type: "json", consistency: "strong" })),
    );
    for (const e of chunk) if (e) expenses.push(e);
  }
  const meta = await store.get("meta", { type: "json", consistency: "strong" });
  return { expenses, meta: meta ?? null, serverTime: new Date().toISOString() };
}

function keyOk(provided: string, expected: string) {
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

export default async (req: Request) => {
  const expected = Netlify.env.get("TRIP_KEY");
  if (!expected) return json({ error: "TRIP_KEY is not set on this site." }, 503);
  if (!keyOk(req.headers.get("x-trip-key") ?? "", expected)) return json({ error: "Wrong passcode." }, 401);

  const store = getStore({ name: "trip-expenses", consistency: "strong" });

  try {
    if (req.method === "GET") return json(await snapshot(store));

    if (req.method === "POST") {
      const raw = await req.text();
      if (raw.length > 500_000) return json({ error: "Request too large." }, 413);
      const body = JSON.parse(raw);
      const ops = Array.isArray(body?.ops) ? body.ops.slice(0, 200) : [];
      for (const op of ops) {
        if (op?.type === "upsert") {
          const e = cleanExpense(op.expense);
          if (e) await store.setJSON(`exp/${e.id}`, e);
        } else if (op?.type === "delete" && ID_RE.test(String(op.id))) {
          await store.delete(`exp/${op.id}`);
        } else if (op?.type === "meta") {
          const m = cleanMeta(op.meta);
          if (m) await store.setJSON("meta", m);
        }
      }
      return json(await snapshot(store));
    }
    return json({ error: "Method not allowed." }, 405);
  } catch (err) {
    console.error("trip-expenses failed", err);
    return json({ error: "Server error." }, 500);
  }
};

export const config: Config = { path: "/api/trip-expenses" };
