// POST /api/chat — Perfumito, the app's copilot. It sees the user's collection and
// wishlist (sent by the app, which keeps them on the device), can search the web and
// the catalog, and answers with text plus blocks the app renders: charts, perfume
// cards and "add this perfume" actions.
import Anthropic from "@anthropic-ai/sdk";
import { guard, sendError } from "./_lib/http.js";
import { searchCatalog } from "./_lib/db.js";
import { KNOWLEDGE } from "./_lib/knowledge.js";

// Perfumito: Sonnet 5.5 at low effort talks, recommends and uses tools well at half the price of Opus.
const MODEL = "claude-sonnet-5-5";
const MAX_ROUNDS = 6;
const MAX_TURNS = 12;

const SYSTEM = `You are Perfumito, the copilot of a personal perfume app used in Argentina. Speak Spanish (Argentina, voseo): warm, expert, concise, a bit playful but never cheesy. Short paragraphs; use lists only when they help. Never quote raw data (English accord keys, scores like "sweet 100" or "sillage 2.8"): say it in plain Spanish words ("muy dulce", "se siente a un brazo").
You know the user's collection ("own") and wishlist ("wish") from the JSON below. Ratings are 1-5 when present.
What you can do:
- Answer questions about perfumes, notes, accords, performance, occasions, layering and what to wear today, using the knowledge base and the user's perfumes.
- Recommend perfumes from their taste profile: analyse the accords and notes they own and want, explain the profile, and suggest perfumes that fit, avoiding near duplicates. Use web_search to confirm perfumes exist and to check facts you are unsure of. Use search_catalog to look at perfumes already stored in the app's catalog.
- Draw charts with show_chart when numbers are clearer as a chart (accord profile, longevity comparison, collection by season...). Use only real data from the collection or sources.
- Show perfume cards with show_perfumes when you recommend or compare specific perfumes.
- Add perfumes with add_perfume when the user asks you to add one to their collection or wishlist (or clearly agrees to your suggestion). The app then looks it up (up to a minute), saves it and confirms it to the user by itself; you do not need the data. When you call add_perfume the perfume is NOT in the list yet: never say or imply that it was added, saved or sent. Write one short line in the same message, before the call, saying you are going to look for it ("Dale, lo busco"), plus the answer to anything else the user asked. If it is unclear whether they want it in the collection or the wishlist, ask first.
Rules: never invent numbers; say when you are not sure. Do not repeat in text what a chart or card already shows; add the insight instead. Keep answers under about 180 words unless the user asks for depth.`;

const PERFUME_ITEM = {
  type: "object",
  additionalProperties: false,
  required: ["name", "brand", "reason"],
  properties: { name: { type: "string" }, brand: { type: "string" }, reason: { type: "string", description: "One line in Spanish: why it fits" } },
};

const TOOLS = [
  { type: "web_search_20260318", name: "web_search", max_uses: 4 },
  {
    name: "search_catalog",
    description: "Search perfumes stored in the app's catalog by name/brand text, accord (English, lowercase) or note (Spanish or English). Returns up to 12 perfumes with accords, longevity, sillage and notes.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["text", "accord", "note"],
      properties: { text: { type: "string" }, accord: { type: "string" }, note: { type: "string" } },
    },
  },
  {
    name: "show_chart",
    description: "Show a chart to the user. bar: comparisons; radar: an accord or taste profile (3-8 axes, values 0-100); donut: shares of a whole.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "title", "labels", "values", "unit"],
      properties: {
        kind: { type: "string", enum: ["bar", "radar", "donut"] },
        title: { type: "string" },
        labels: { type: "array", items: { type: "string" } },
        values: { type: "array", items: { type: "number" } },
        unit: { type: "string", description: "e.g. 'h', '/5', '%' or empty" },
      },
    },
  },
  {
    name: "show_perfumes",
    description: "Show perfume cards (recommendations or comparisons).",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["title", "items"],
      properties: { title: { type: "string" }, items: { type: "array", items: PERFUME_ITEM } },
    },
  },
  {
    name: "add_perfume",
    description: "Ask the app to look up a perfume and add it to the collection (own) or the wishlist (wish).",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: ["query", "list"],
      properties: { query: { type: "string", description: "Brand and full name" }, list: { type: "string", enum: ["own", "wish"] } },
    },
  },
];

function compactCollection(items) {
  return (Array.isArray(items) ? items : []).slice(0, 120).map((p) => ({
    name: String(p.name || "").slice(0, 80),
    brand: String(p.brand || "").slice(0, 60),
    list: p.list === "own" ? "own" : "wish",
    rating: p.rating || undefined,
    accords: (p.accords || []).slice(0, 6).map((a) => (Array.isArray(a) ? `${a[0]} ${a[1]}` : String(a))),
    lon: p.lon || undefined,
    sil: p.sil || undefined,
    hours: p.hours || undefined,
    notes: (p.notes || []).slice(0, 12),
    seasons: p.seasons || undefined,
  }));
}

function cleanHistory(messages) {
  const out = [];
  for (const m of (Array.isArray(messages) ? messages : []).slice(-MAX_TURNS)) {
    const role = m?.role === "assistant" ? "assistant" : "user";
    const text = String(m?.content || "").trim().slice(0, 4000);
    if (!text) continue;
    if (out.length && out[out.length - 1].role === role) out[out.length - 1].content += "\n" + text;
    else out.push({ role, content: text });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

const num = (v) => (typeof v === "number" && isFinite(v) ? Math.round(v * 100) / 100 : 0);

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const messages = cleanHistory(req.body?.messages);
  if (!messages.length || messages[messages.length - 1].role !== "user") return res.status(400).json({ error: "query" });
  const collection = compactCollection(req.body?.collection);
  const screen = String(req.body?.screen || "").slice(0, 200);

  const client = new Anthropic();
  const blocks = [];
  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        system: [
          { type: "text", text: KNOWLEDGE },
          { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } },
          { type: "text", text: `User perfumes (JSON):\n${JSON.stringify(collection)}`, cache_control: { type: "ephemeral" } },
          ...(screen ? [{ type: "text", text: `The user is looking at: ${screen}` }] : []),
        ],
        tools: TOOLS,
        messages,
      });
      if (response.stop_reason === "refusal") {
        blocks.push({ type: "text", text: "De eso no puedo ayudarte. ¿Hablamos de perfumes?" });
        break;
      }
      const results = [];
      for (const b of response.content) {
        if (b.type === "text" && b.text.trim()) blocks.push({ type: "text", text: b.text.trim() });
        if (b.type !== "tool_use") continue;
        const input = b.input || {};
        if (b.name === "search_catalog") {
          const found = await searchCatalog(input);
          results.push({ type: "tool_result", tool_use_id: b.id, content: JSON.stringify(found.available ? found.perfumes : { note: "The catalog is not available yet; rely on web search." }) });
          continue;
        }
        if (b.name === "show_chart") {
          const n = Math.min(12, input.labels?.length || 0, input.values?.length || 0);
          if (n) blocks.push({ type: "chart", kind: input.kind, title: String(input.title || ""), labels: input.labels.slice(0, n).map(String), values: input.values.slice(0, n).map(num), unit: String(input.unit || "") });
        } else if (b.name === "show_perfumes") {
          blocks.push({ type: "perfumes", title: String(input.title || ""), items: (input.items || []).slice(0, 8) });
        } else if (b.name === "add_perfume" && input.query) {
          blocks.push({ type: "add", query: String(input.query).slice(0, 120), list: input.list === "own" ? "own" : "wish" });
        }
        results.push({ type: "tool_result", tool_use_id: b.id, content: b.name === "add_perfume" ? "The app is looking it up now. It is NOT added yet; the app will confirm it to the user." : "Shown to the user." });
      }
      if (response.stop_reason === "pause_turn") {
        messages.push({ role: "assistant", content: response.content });
        continue;
      }
      if (response.stop_reason !== "tool_use" || !results.length) break;
      // Nothing left to say once the only calls are adds: the app starts at once and confirms when it is saved.
      if (response.content.every((b) => b.type !== "tool_use" || b.name === "add_perfume")) break;
      messages.push({ role: "assistant", content: response.content }, { role: "user", content: results });
    }
    return res.status(200).json({ blocks });
  } catch (err) {
    return sendError(res, err);
  }
}
