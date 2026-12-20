// POST /api/notes {notes:[{es,en}]} — what each note is, with Fragrantica's note photo.
// Notes already explained come from the catalog; new ones are resolved once with
// Claude and stored, so each note costs a single lookup ever.
import Anthropic from "@anthropic-ai/sdk";
import { guard, sendError } from "./_lib/http.js";
import { getNotes, saveNote, noteSlug } from "./_lib/db.js";
import { KNOWLEDGE } from "./_lib/knowledge.js";

// A short note description is simple work: Haiku 5.5 costs a fortieth of Opus. It has no server-side
// refusal fallback, so the request carries no fallbacks beta.
const MODEL = "claude-haiku-5-5";
const MAX_NOTES = 16;

const SYSTEM = `You explain perfume notes for a perfume app used in Argentina. Write in Spanish (Argentina, voseo), warm and precise.
For each note: what it is (plant, resin, animal-derived or synthetic molecule, and where it comes from), how it smells in plain words a beginner understands, and what it usually brings to a perfume. 2 or 3 sentences.
Also give its olfactive family and the numeric id of its page on Fragrantica's notes section (https://www.fragrantica.com/notes/<Name>-<id>.html). Use web search to find the ids you do not know; use 0 if you cannot find it.
Call save_notes exactly once with every note you were given, in the same order.`;

const SAVE_TOOL = {
  name: "save_notes",
  description: "Save the explanation of every note. Call it exactly once.",
  strict: true,
  input_schema: {
    type: "object",
    additionalProperties: false,
    required: ["notes"],
    properties: {
      notes: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["en", "es", "family", "description", "fragrantica_id"],
          properties: {
            en: { type: "string" },
            es: { type: "string" },
            family: { type: "string", description: "Spanish family name, e.g. Cítricos, Maderas, Resinas, Especias, Flores blancas, Gourmand, Almizcles" },
            description: { type: "string" },
            fragrantica_id: { type: "integer" },
          },
        },
      },
    },
  },
};

async function imageFor(id) {
  if (!id || id < 1) return "";
  const url = `https://fimgs.net/mdimg/sastojci/t.${id}.jpg`;
  try {
    const r = await fetch(url, { method: "HEAD", headers: { "User-Agent": "Mozilla/5.0" } });
    return r.ok ? url : "";
  } catch {
    return "";
  }
}

async function resolve(list) {
  const client = new Anthropic();
  const messages = [{ role: "user", content: "Notes:\n" + list.map((n) => `- ${n.en} (${n.es})`).join("\n") }];
  for (let round = 0; round < 6; round++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 8000,
      output_config: { effort: "low" },
      system: [{ type: "text", text: KNOWLEDGE }, { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 4 }, SAVE_TOOL],
      messages,
    });
    if (response.stop_reason === "refusal") throw new Error("refused");
    const save = response.content.find((b) => b.type === "tool_use" && b.name === "save_notes");
    if (save) return save.input.notes || [];
    messages.push({ role: "assistant", content: response.content });
    if (response.stop_reason !== "pause_turn") messages.push({ role: "user", content: "Call save_notes now." });
  }
  throw new Error("no result");
}

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const asked = (Array.isArray(req.body?.notes) ? req.body.notes : [])
    .filter((n) => n && (n.en || n.es))
    .slice(0, MAX_NOTES)
    .map((n) => ({ es: String(n.es || n.en).slice(0, 60), en: String(n.en || n.es).slice(0, 60) }))
    .map((n) => ({ ...n, slug: noteSlug(n) }));
  if (!asked.length) return res.status(400).json({ error: "query" });

  try {
    const known = await getNotes(asked.map((n) => n.slug));
    const bySlug = new Map(known.map((n) => [n.slug, n]));
    const missing = asked.filter((n) => !bySlug.has(n.slug));
    if (missing.length) {
      const found = await resolve(missing);
      await Promise.all(
        missing.map(async (n, i) => {
          const f = found.find((x) => noteSlug(x) === n.slug) || found[i];
          if (!f) return;
          const note = { slug: n.slug, es: f.es || n.es, en: n.en, family: f.family || "", description: f.description || "", image: await imageFor(f.fragrantica_id) };
          bySlug.set(n.slug, note);
          await saveNote(note);
        }),
      );
    }
    return res.status(200).json({ notes: asked.map((n) => bySlug.get(n.slug)).filter(Boolean) });
  } catch (err) {
    return sendError(res, err);
  }
}
