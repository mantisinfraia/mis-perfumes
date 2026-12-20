// Perfume catalog in Postgres (Neon through Vercel). Every lookup and every
// resolved note is stored, so the catalog and its relations grow with use.
// Without DATABASE_URL every function returns null/[] and the app keeps working.
import { neon } from "@neondatabase/serverless";
import { slug, simKey } from "./http.js";

let sql = null, ready = null;
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

export async function db() {
  if (!url()) return null;
  sql ??= neon(url());
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS perfumes (
      slug text PRIMARY KEY, name text NOT NULL, brand text NOT NULL,
      data jsonb NOT NULL, accords jsonb NOT NULL DEFAULT '[]', updated_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS notes (
      slug text PRIMARY KEY, es text NOT NULL, en text NOT NULL, family text NOT NULL DEFAULT '',
      description text NOT NULL DEFAULT '', image text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now())`;
    await sql`CREATE TABLE IF NOT EXISTS perfume_notes (
      perfume text NOT NULL REFERENCES perfumes(slug) ON DELETE CASCADE,
      note text NOT NULL, layer text NOT NULL, PRIMARY KEY (perfume, note, layer))`;
    await sql`CREATE TABLE IF NOT EXISTS perfume_similar (
      perfume text NOT NULL REFERENCES perfumes(slug) ON DELETE CASCADE,
      other text NOT NULL, PRIMARY KEY (perfume, other))`;
    await sql`ALTER TABLE notes ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT ''`;
    // bottle photo (data URL) and every name a perfume was looked up with, for the similar-perfumes showcase
    await sql`ALTER TABLE perfumes ADD COLUMN IF NOT EXISTS image text NOT NULL DEFAULT ''`;
    await sql`CREATE TABLE IF NOT EXISTS perfume_alias (alias text PRIMARY KEY, perfume text NOT NULL REFERENCES perfumes(slug) ON DELETE CASCADE)`;
    // The user's own collection (what lives in the phone's IndexedDB), one row per perfume.
    // "updated" is the client's millisecond clock: the newest write wins; deletions are kept as tombstones.
    await sql`CREATE TABLE IF NOT EXISTS collection (
      id text PRIMARY KEY, data jsonb NOT NULL, updated bigint NOT NULL, deleted boolean NOT NULL DEFAULT false)`;
  })().catch((e) => {
    ready = null;
    throw e;
  });
  await ready;
  return sql;
}

export const noteSlug = (n) => slug(n?.en || n?.es || n);

export async function savePerfume(p, extra = {}) {
  try {
    const s = await db();
    if (!s) return;
    const key = slug(`${p.brand} ${p.name}`);
    await s`INSERT INTO perfumes (slug, name, brand, data, accords, updated_at)
      VALUES (${key}, ${p.name}, ${p.brand}, ${JSON.stringify(p)}, ${JSON.stringify(p.accords || [])}, now())
      ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, brand = EXCLUDED.brand,
        data = EXCLUDED.data, accords = EXCLUDED.accords, updated_at = now()`;
    if (extra.image && extra.image.length < 400_000) await s`UPDATE perfumes SET image = ${extra.image} WHERE slug = ${key}`;
    for (const a of new Set([simKey(`${p.brand} ${p.name}`), simKey(extra.query)])) {
      if (a.length >= 4) await s`INSERT INTO perfume_alias (alias, perfume) VALUES (${a}, ${key}) ON CONFLICT (alias) DO UPDATE SET perfume = EXCLUDED.perfume`;
    }
    await s`DELETE FROM perfume_notes WHERE perfume = ${key}`;
    for (const layer of ["top", "heart", "base"]) {
      for (const n of p.pyramid?.[layer] || []) {
        const ns = noteSlug(n);
        if (!ns) continue;
        await s`INSERT INTO notes (slug, es, en) VALUES (${ns}, ${n.es || n}, ${n.en || n.es || n}) ON CONFLICT (slug) DO NOTHING`;
        await s`INSERT INTO perfume_notes (perfume, note, layer) VALUES (${key}, ${ns}, ${layer}) ON CONFLICT DO NOTHING`;
      }
    }
    for (const o of p.similar || []) {
      await s`INSERT INTO perfume_similar (perfume, other) VALUES (${key}, ${String(o).slice(0, 120)}) ON CONFLICT DO NOTHING`;
    }
  } catch (e) {
    console.error("savePerfume", e.message);
  }
}

export async function getNotes(slugs) {
  try {
    const s = await db();
    if (!s || !slugs.length) return [];
    return await s`SELECT slug, es, en, family, description, image FROM notes WHERE slug = ANY(${slugs}) AND description <> ''`;
  } catch (e) {
    console.error("getNotes", e.message);
    return [];
  }
}

export async function saveNote(n) {
  try {
    const s = await db();
    if (!s) return;
    await s`INSERT INTO notes (slug, es, en, family, description, image, updated_at)
      VALUES (${n.slug}, ${n.es}, ${n.en}, ${n.family}, ${n.description}, ${n.image}, now())
      ON CONFLICT (slug) DO UPDATE SET es = EXCLUDED.es, en = EXCLUDED.en, family = EXCLUDED.family,
        description = EXCLUDED.description, image = EXCLUDED.image, updated_at = now()`;
  } catch (e) {
    console.error("saveNote", e.message);
  }
}

// Read-only catalog search for Perfumito: perfumes that share accords or notes.
export async function searchCatalog({ text = "", accord = "", note = "", limit = 12 }) {
  try {
    const s = await db();
    if (!s) return { available: false, perfumes: [] };
    const t = `%${String(text).toLowerCase()}%`;
    const rows = await s`
      SELECT p.slug, p.name, p.brand, p.accords, p.data->>'lon' AS lon, p.data->>'sil' AS sil,
        p.data->>'summary' AS summary,
        COALESCE((SELECT array_agg(DISTINCT n.es) FROM perfume_notes pn JOIN notes n ON n.slug = pn.note WHERE pn.perfume = p.slug), '{}') AS notes
      FROM perfumes p
      WHERE (${text} = '' OR lower(p.name || ' ' || p.brand) LIKE ${t})
        AND (${accord} = '' OR p.accords::text ILIKE ${"%" + accord + "%"})
        AND (${note} = '' OR EXISTS (SELECT 1 FROM perfume_notes pn JOIN notes n ON n.slug = pn.note
              WHERE pn.perfume = p.slug AND (lower(n.es) LIKE ${"%" + String(note).toLowerCase() + "%"} OR lower(n.en) LIKE ${"%" + String(note).toLowerCase() + "%"})))
      ORDER BY p.updated_at DESC LIMIT ${Math.min(30, limit)}`;
    return { available: true, perfumes: rows };
  } catch (e) {
    console.error("searchCatalog", e.message);
    return { available: false, perfumes: [] };
  }
}

export async function pullCollection() {
  const s = await db();
  if (!s) return null;
  return await s`SELECT id, data, updated, deleted FROM collection`;
}

// Upserts only rows newer than what is stored, so an old device can never overwrite newer data.
export async function pushCollection(rows) {
  const s = await db();
  if (!s) return null;
  let n = 0;
  for (const r of rows) {
    const res = await s`INSERT INTO collection (id, data, updated, deleted)
      VALUES (${r.id}, ${JSON.stringify(r.data || {})}, ${r.updated}, ${!!r.deleted})
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated = EXCLUDED.updated, deleted = EXCLUDED.deleted
      WHERE collection.updated < EXCLUDED.updated RETURNING id`;
    n += res.length;
  }
  return n;
}

// One-off load of the shipped library (data/notes.json) into the catalog.
export async function importNotes(notes) {
  const s = await db();
  if (!s) return null;
  for (const n of notes) {
    await s`INSERT INTO notes (slug, es, en, family, kind, description, image, updated_at)
      VALUES (${n.s}, ${n.es}, ${n.en}, ${n.f || ""}, ${n.k || ""}, ${n.d || ""}, ${n.i || ""}, now())
      ON CONFLICT (slug) DO UPDATE SET es = EXCLUDED.es, en = EXCLUDED.en, family = EXCLUDED.family, kind = EXCLUDED.kind,
        description = EXCLUDED.description, image = EXCLUDED.image, updated_at = now()`;
  }
  return notes.length;
}

// Similar-perfumes showcase: stored perfumes (with photo) for a list of loose names. No AI involved.
export async function findSimilar(names) {
  const s = await db();
  if (!s) return null;
  const keys = [...new Set(names.map(simKey).filter((k) => k.length >= 4))];
  if (!keys.length) return [];
  return await s`SELECT a.alias, p.data, p.image FROM perfume_alias a JOIN perfumes p ON p.slug = a.perfume WHERE a.alias = ANY(${keys})`;
}
