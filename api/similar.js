// POST /api/similar {names:[...]} -> {available, found:{name: perfume+image}, missing:[names]}
// Reads the perfumes already stored by earlier lookups; the app looks up the missing ones itself.
import { guard, simKey } from "./_lib/http.js";
import { findSimilar } from "./_lib/db.js";

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const names = (Array.isArray(req.body?.names) ? req.body.names : []).map((n) => String(n || "").slice(0, 120)).filter(Boolean).slice(0, 12);
  if (!names.length) return res.status(400).json({ error: "query" });
  try {
    const rows = await findSimilar(names);
    if (rows == null) return res.status(200).json({ available: false, found: {}, missing: names });
    const byKey = new Map(rows.map((r) => [r.alias, r]));
    const found = {}, missing = [];
    for (const n of names) {
      const r = byKey.get(simKey(n));
      if (r) found[n] = { ...r.data, image: r.image || "" };
      else missing.push(n);
    }
    return res.status(200).json({ available: true, found, missing });
  } catch (err) {
    console.error("similar", err.message);
    return res.status(502).json({ error: "db" });
  }
}
