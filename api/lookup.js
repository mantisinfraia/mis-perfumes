// POST /api/lookup — looks a perfume up on the web (Fragrantica first) with Claude
// and returns the data the app needs. The Claude key and the passcode live only
// in Vercel environment variables: ANTHROPIC_API_KEY and LOOKUP_PASSCODE.
import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";

const ALLOWED_ORIGINS = ["https://mantisinfraia.github.io"];
const MODEL = "claude-opus-5-5";
const MAX_ROUNDS = 8;

const SYSTEM = `You fill in perfume data for a personal collection app used in Argentina.
Given a perfume name, find it on Fragrantica (www.fragrantica.com) with web search and read its page with web fetch when possible.
If Fragrantica cannot be read, use Parfumo or other fragrance databases and lower the confidence.

Rules:
- Identify the exact perfume (brand, name and flanker). If the query is ambiguous, pick the most popular match and say which one in "summary".
- Main accords: up to 8, using Fragrantica's English accord names in lowercase (for example "sweet", "warm spicy", "fresh spicy", "white floral", "amber"), each with its bar width from 1 to 100, strongest first.
- Longevity: Fragrantica's 1-5 scale (1 very weak, 2 weak, 3 moderate, 4 long lasting, 5 eternal). When vote counts are visible, use the vote-weighted average with one decimal. Otherwise estimate from reviews.
- Sillage (projection): Fragrantica's 1-4 scale (1 intimate, 2 moderate, 3 strong, 4 enormous), same method.
- Note pyramid: note names translated to Spanish. If the perfume has a flat list of notes, put them all in "heart".
- kind: "arabe" for Middle Eastern houses (Lattafa, Afnan, Armaf, Rasasi, Al Haramain, French Avenue, Maison Alhambra, Rayhaan, Riiffs...), "nicho" for niche houses, "disenador" for designer brands.
- inspired_by: the perfume it is commonly compared to or cloned from, or an empty string.
- summary: one short sentence in Spanish (Argentina) describing how it smells and when to wear it.
- Never invent numbers you did not see or could not reasonably estimate: lower "confidence" instead.
When you are done, call save_perfume exactly once. If you cannot identify the perfume at all, call save_perfume with found=false.`;

const SAVE_TOOL = {
  name: "save_perfume",
  description: "Save the perfume data you found. Call it exactly once, at the end.",
  strict: true,
  input_schema: {
    type: "object",
    additionalProperties: false,
    required: ["found", "name", "brand", "kind", "year", "accords", "longevity", "sillage", "notes", "seasons", "inspired_by", "summary", "fragrantica_url", "sources", "confidence"],
    properties: {
      found: { type: "boolean" },
      name: { type: "string", description: "Perfume name without the brand" },
      brand: { type: "string" },
      kind: { type: "string", enum: ["arabe", "disenador", "nicho"] },
      year: { type: "integer", description: "Launch year, 0 if unknown" },
      accords: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "strength"],
          properties: { name: { type: "string" }, strength: { type: "integer" } },
        },
      },
      longevity: { type: "number", description: "1-5, 0 if unknown" },
      sillage: { type: "number", description: "1-4, 0 if unknown" },
      notes: {
        type: "object",
        additionalProperties: false,
        required: ["top", "heart", "base"],
        properties: {
          top: { type: "array", items: { type: "string" } },
          heart: { type: "array", items: { type: "string" } },
          base: { type: "array", items: { type: "string" } },
        },
      },
      seasons: {
        type: "array",
        description: "When it is most voted for",
        items: { type: "string", enum: ["invierno", "primavera", "verano", "otono", "dia", "noche"] },
      },
      inspired_by: { type: "string" },
      summary: { type: "string" },
      fragrantica_url: { type: "string", description: "Fragrantica page URL, or empty" },
      sources: { type: "array", items: { type: "string" } },
      confidence: { type: "string", enum: ["alta", "media", "baja"] },
    },
  },
};

const clamp = (v, lo, hi) => (typeof v === "number" && isFinite(v) && v > 0 ? Math.min(hi, Math.max(lo, Math.round(v * 10) / 10)) : null);

// Failed attempts per IP, per warm instance. The real defence is a long random passcode
// (enforced below) plus a spend limit on the Anthropic workspace.
const failures = new Map();
const MAX_FAILURES = 5, WINDOW_MS = 15 * 60 * 1000;
function blocked(ip) {
  const f = failures.get(ip);
  return f && Date.now() - f.since < WINDOW_MS && f.count >= MAX_FAILURES;
}
function fail(ip) {
  const f = failures.get(ip);
  if (!f || Date.now() - f.since >= WINDOW_MS) failures.set(ip, { count: 1, since: Date.now() });
  else f.count++;
}

const MIN_PASSCODE = 24;
function passcodeOk(given) {
  const want = process.env.LOOKUP_PASSCODE || "";
  if (want.length < MIN_PASSCODE || typeof given !== "string") return false;
  const a = Buffer.from(given), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Bottle photo from Fragrantica's image host, returned inline so the app can process it.
function fragranticaUrl(u) {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && /(^|\.)fragrantica\.com$/.test(url.hostname) ? url.href : "";
  } catch {
    return "";
  }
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
      system: SYSTEM,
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
    if (response.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: response.content });
      continue;
    }
    // Ended without saving: ask once more for the tool call.
    messages.push({ role: "assistant", content: response.content });
    messages.push({ role: "user", content: "Call save_perfume now with what you found." });
  }
  throw new Error("no result");
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Passcode");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  if (!process.env.ANTHROPIC_API_KEY || (process.env.LOOKUP_PASSCODE || "").length < MIN_PASSCODE) return res.status(500).json({ error: "not_configured" });
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (blocked(ip)) return res.status(429).json({ error: "rate_limit" });
  if (!passcodeOk(req.headers["x-passcode"])) {
    fail(ip);
    return res.status(401).json({ error: "passcode" });
  }
  failures.delete(ip);

  const query = String(req.body?.query || "").trim().slice(0, 120);
  if (query.length < 3) return res.status(400).json({ error: "query" });

  try {
    const d = await lookup(query);
    const url = fragranticaUrl(d.fragrantica_url);
    if (!d.found) return res.status(404).json({ error: "not_found" });
    const accords = (d.accords || [])
      .filter((a) => a && a.name)
      .slice(0, 8)
      .map((a) => [String(a.name).toLowerCase().trim(), Math.max(1, Math.min(100, Math.round(a.strength) || 1))]);
    return res.status(200).json({
      name: d.name,
      brand: d.brand,
      kind: d.kind,
      year: d.year || null,
      accords,
      lon: clamp(d.longevity, 1, 5),
      sil: clamp(d.sillage, 1, 4),
      pyramid: d.notes,
      seasons: d.seasons || [],
      inspiredBy: d.inspired_by || "",
      summary: d.summary || "",
      url,
      confidence: d.confidence,
      image: await bottleImage(url),
    });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "bad_key" });
    if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limit" });
    if (err instanceof Anthropic.APIError) return res.status(502).json({ error: "upstream", status: err.status });
    return res.status(502).json({ error: String(err.message || err) });
  }
}
