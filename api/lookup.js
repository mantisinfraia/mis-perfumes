// POST /api/lookup — looks a perfume up on the web (Fragrantica first) with Claude
// and returns the data the app needs. The Claude key and the passcode live only
// in Vercel environment variables: ANTHROPIC_API_KEY and LOOKUP_PASSCODE.
// Body: { query, fresh? }.
import Anthropic from "@anthropic-ai/sdk";
import { guard, sendError, fragranticaUrl } from "./_lib/http.js";
import { savePerfume, findSimilar } from "./_lib/db.js";
import { KNOWLEDGE } from "./_lib/knowledge.js";

// Perfume data from Fragrantica: reading search results into a strict schema, Sonnet 5.5 does it as well as Opus for half.
const MODEL = "claude-sonnet-5-5";
const MAX_ROUNDS = 8;

const SYSTEM = `You fill in perfume data for a personal collection app used in Argentina. Write every text field in Spanish (Argentina, voseo, natural and clear).
Given a perfume name, find it on Fragrantica (www.fragrantica.com) with web search and read its page with web fetch when possible, including the reviews.
If Fragrantica cannot be read, use Parfumo, Basenotes, Reddit (r/fragrance, r/DesiFragranceAddicts) or other fragrance sources and lower the confidence.

Rules:
- Identify the exact perfume (brand, name and flanker). If the query is ambiguous, pick the most popular match and say which one in "summary".
- Main accords: up to 8, using Fragrantica's English accord names in lowercase (for example "sweet", "warm spicy", "fresh spicy", "white floral", "amber"), each with its bar width from 1 to 100, strongest first.
- Longevity and sillage votes: copy the vote counts from Fragrantica's longevity and sillage charts when you can see them. If you cannot, set every count to 0 and estimate the 1-5 longevity and 1-4 sillage scores from reviews.
- hours_min / hours_max: realistic duration on skin in hours according to the votes and reviews. projection_hours: how long it projects noticeably before sitting close to the skin.
- Note pyramid: each note with its Spanish name ("es") and Fragrantica's English name ("en"). If the perfume has a flat list of notes, put them all in "heart".
- occasions: the situations reviewers and votes recommend it for.
- synthesis: 4 to 6 sentences that explain the perfume well: how it opens, how it dries down, its character, how it is perceived by others, its performance in practice and how it compares to its reference if it is a clone. Base it on the consensus of reviews.
- likes / dislikes: up to 4 short points each that reviewers repeat.
- tips: 3 to 5 practical tips for this specific perfume (number of sprays, where to apply, season and time of day, what to avoid, maceration, layering).
- similar: up to 5 perfumes it is commonly compared to (brand + name).
- kind: "arabe" for Middle Eastern houses, "nicho" for niche houses, "disenador" for designer brands.
- inspired_by: the perfume it is commonly compared to or cloned from, or an empty string.
- summary: one short sentence describing how it smells and when to wear it.
- Never invent numbers you did not see or could not reasonably estimate: lower "confidence" instead.
When you are done, call save_perfume exactly once. If you cannot identify the perfume at all, call save_perfume with found=false.`;

const NOTE = {
  type: "object",
  additionalProperties: false,
  required: ["es", "en"],
  properties: { es: { type: "string" }, en: { type: "string" } },
};
const STRINGS = { type: "array", items: { type: "string" } };

const SAVE_TOOL = {
  name: "save_perfume",
  description: "Save the perfume data you found. Call it exactly once, at the end.",
  strict: true,
  input_schema: {
    type: "object",
    additionalProperties: false,
    required: ["found", "name", "brand", "kind", "year", "gender", "concentration", "accords", "longevity_votes", "sillage_votes", "longevity", "sillage", "hours_min", "hours_max", "projection_hours", "notes", "seasons", "occasions", "synthesis", "likes", "dislikes", "tips", "inspired_by", "similar", "summary", "fragrantica_url", "sources", "confidence"],
    properties: {
      found: { type: "boolean" },
      name: { type: "string", description: "Perfume name without the brand" },
      brand: { type: "string" },
      kind: { type: "string", enum: ["arabe", "disenador", "nicho"] },
      year: { type: "integer", description: "Launch year, 0 if unknown" },
      gender: { type: "string", enum: ["masculino", "femenino", "unisex"] },
      concentration: { type: "string", description: "EDT, EDP, Parfum, Extrait... or empty" },
      accords: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "strength"],
          properties: { name: { type: "string" }, strength: { type: "integer" } },
        },
      },
      longevity_votes: {
        type: "object",
        additionalProperties: false,
        required: ["very_weak", "weak", "moderate", "long_lasting", "eternal"],
        properties: { very_weak: { type: "integer" }, weak: { type: "integer" }, moderate: { type: "integer" }, long_lasting: { type: "integer" }, eternal: { type: "integer" } },
      },
      sillage_votes: {
        type: "object",
        additionalProperties: false,
        required: ["intimate", "moderate", "strong", "enormous"],
        properties: { intimate: { type: "integer" }, moderate: { type: "integer" }, strong: { type: "integer" }, enormous: { type: "integer" } },
      },
      longevity: { type: "number", description: "1-5, 0 if unknown" },
      sillage: { type: "number", description: "1-4, 0 if unknown" },
      hours_min: { type: "number" },
      hours_max: { type: "number" },
      projection_hours: { type: "number" },
      notes: {
        type: "object",
        additionalProperties: false,
        required: ["top", "heart", "base"],
        properties: { top: { type: "array", items: NOTE }, heart: { type: "array", items: NOTE }, base: { type: "array", items: NOTE } },
      },
      seasons: {
        type: "array",
        description: "When it is most voted for",
        items: { type: "string", enum: ["invierno", "primavera", "verano", "otono", "dia", "noche"] },
      },
      occasions: {
        type: "array",
        items: { type: "string", enum: ["oficina", "cita", "salida nocturna", "fiesta", "casual", "evento formal", "deporte", "facultad"] },
      },
      synthesis: { type: "string" },
      likes: STRINGS,
      dislikes: STRINGS,
      tips: STRINGS,
      inspired_by: { type: "string" },
      similar: STRINGS,
      summary: { type: "string" },
      fragrantica_url: { type: "string", description: "Fragrantica page URL, or empty" },
      sources: STRINGS,
      confidence: { type: "string", enum: ["alta", "media", "baja"] },
    },
  },
};

const clamp = (v, lo, hi) => (typeof v === "number" && isFinite(v) && v > 0 ? Math.min(hi, Math.max(lo, Math.round(v * 10) / 10)) : null);
const hours = (v) => (typeof v === "number" && isFinite(v) && v > 0 ? Math.min(48, Math.round(v * 2) / 2) : null);

// Vote-weighted score from the chart counts: precise when the counts are known.
function fromVotes(votes, keys) {
  const counts = keys.map((k) => Math.max(0, Math.round(votes?.[k] || 0)));
  const total = counts.reduce((a, b) => a + b, 0);
  if (total < 5) return { score: null, total, counts };
  const score = counts.reduce((a, c, i) => a + c * (i + 1), 0) / total;
  return { score: Math.round(score * 100) / 100, total, counts };
}

async function bottleImage(url) {
  const id = /-(\d+)\.html/.exec(url || "")?.[1];
  if (!id) return null;
  try {
    const r = await fetch(`https://fimgs.net/mdimg/perfume/375x500.${id}.jpg`, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!r.ok || !(r.headers.get("content-type") || "").startsWith("image/")) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    return buf.length < 400_000 ? `data:${r.headers.get("content-type")};base64,${buf.toString("base64")}` : null;
  } catch {
    return null;
  }
}

async function lookup(query) {
  const client = new Anthropic();
  const messages = [{ role: "user", content: `Perfume: ${query}` }];
  for (let round = 0; round < MAX_ROUNDS; round++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium" },
      system: [{ type: "text", text: KNOWLEDGE }, { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      tools: [
        { type: "web_search_20260318", name: "web_search", max_uses: 6 },
        { type: "web_fetch_20260318", name: "web_fetch", max_uses: 4 },
        SAVE_TOOL,
      ],
      messages,
    });
    if (response.stop_reason === "refusal") throw new Error("refused");
    const save = response.content.find((b) => b.type === "tool_use" && b.name === "save_perfume");
    if (save) return save.input;
    messages.push({ role: "assistant", content: response.content });
    if (response.stop_reason !== "pause_turn") messages.push({ role: "user", content: "Call save_perfume now with what you found." });
  }
  throw new Error("no result");
}

const cleanList = (a, n) => (Array.isArray(a) ? a.map((s) => String(s).trim()).filter(Boolean).slice(0, n) : []);
const cleanNotes = (a) =>
  (Array.isArray(a) ? a : []).filter((n) => n && n.es).slice(0, 12).map((n) => ({ es: String(n.es).trim(), en: String(n.en || n.es).trim() }));

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const query = String(req.body?.query || "").trim().slice(0, 120);
  if (query.length < 3) return res.status(400).json({ error: "query" });

  try {
    // A perfume stored by an earlier lookup answers at once, without AI; { fresh: true } reads the web again.
    if (req.body?.fresh !== true) {
      const [hit] = (await findSimilar([query]).catch(() => null)) || [];
      if (hit) return res.status(200).json({ ...hit.data, image: hit.image || null });
    }
    const d = await lookup(query);
    if (!d.found) return res.status(404).json({ error: "not_found" });
    const url = fragranticaUrl(d.fragrantica_url);
    const lv = fromVotes(d.longevity_votes, ["very_weak", "weak", "moderate", "long_lasting", "eternal"]);
    const sv = fromVotes(d.sillage_votes, ["intimate", "moderate", "strong", "enormous"]);
    const accords = (d.accords || [])
      .filter((a) => a && a.name)
      .slice(0, 8)
      .map((a) => [String(a.name).toLowerCase().trim(), Math.max(1, Math.min(100, Math.round(a.strength) || 1))]);
    let hMin = hours(d.hours_min), hMax = hours(d.hours_max);
    if (hMin && hMax && hMin > hMax) [hMin, hMax] = [hMax, hMin];
    const perfume = {
      name: d.name,
      brand: d.brand,
      kind: d.kind,
      year: d.year || null,
      gender: d.gender,
      concentration: d.concentration || "",
      accords,
      lon: lv.score ? Math.min(5, Math.max(1, lv.score)) : clamp(d.longevity, 1, 5),
      sil: sv.score ? Math.min(4, Math.max(1, sv.score)) : clamp(d.sillage, 1, 4),
      lonVotes: lv.total ? lv.counts : null,
      silVotes: sv.total ? sv.counts : null,
      hours: hMin || hMax ? [hMin || hMax, hMax || hMin] : null,
      projHours: hours(d.projection_hours),
      pyramid: { top: cleanNotes(d.notes?.top), heart: cleanNotes(d.notes?.heart), base: cleanNotes(d.notes?.base) },
      seasons: d.seasons || [],
      occasions: cleanList(d.occasions, 8),
      synthesis: d.synthesis || "",
      likes: cleanList(d.likes, 4),
      dislikes: cleanList(d.dislikes, 4),
      tips: cleanList(d.tips, 5),
      inspiredBy: d.inspired_by || "",
      similar: cleanList(d.similar, 5),
      summary: d.summary || "",
      url,
      confidence: d.confidence,
    };
    const image = await bottleImage(url);
    await savePerfume(perfume, { image, query });
    return res.status(200).json({ ...perfume, image });
  } catch (err) {
    return sendError(res, err);
  }
}
