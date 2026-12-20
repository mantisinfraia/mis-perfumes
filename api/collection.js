// POST /api/collection — the user's collection in Postgres, so it survives a lost or reset phone
// and is the same on every device.
//   {op:"pull"}                      -> {available, rows:[{id,data,updated,deleted}]}
//   {op:"push", rows:[...]}          -> {available, saved}   (newest "updated" wins per perfume)
//   {op:"notes", notes:[...]}        -> {available, imported} (one-off load of data/notes.json)
// Without DATABASE_URL it answers {available:false} and the app keeps working on the phone only.
import { guard } from "./_lib/http.js";
import { pullCollection, pushCollection, importNotes } from "./_lib/db.js";

const MAX_ROWS = 25;
const MAX_ROW_BYTES = 900_000;

const validRow = (r) =>
  r && typeof r.id === "string" && r.id.length <= 80 && Number.isFinite(r.updated) &&
  typeof r.data === "object" && JSON.stringify(r.data).length <= MAX_ROW_BYTES;

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const op = req.body?.op;
  try {
    if (op === "pull") {
      const rows = await pullCollection();
      return res.status(200).json(rows ? { available: true, rows } : { available: false, rows: [] });
    }
    if (op === "push") {
      const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
      if (rows.length > MAX_ROWS || !rows.every(validRow)) return res.status(400).json({ error: "query" });
      const saved = await pushCollection(rows);
      return res.status(200).json(saved == null ? { available: false } : { available: true, saved });
    }
    if (op === "notes") {
      const notes = (Array.isArray(req.body.notes) ? req.body.notes : []).filter((n) => n && n.s && n.es && n.en).slice(0, 600);
      const imported = await importNotes(notes);
      return res.status(200).json(imported == null ? { available: false } : { available: true, imported });
    }
    return res.status(400).json({ error: "query" });
  } catch (err) {
    console.error("collection", err.message);
    return res.status(502).json({ error: "db" });
  }
}
