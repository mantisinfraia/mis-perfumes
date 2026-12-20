// POST /api/notes-batch {notes:["Bergamot", ...]} — explains up to 40 notes at once from
// the model's own knowledge (no web search). Used to build the app's notes library
// (data/notes.json) once, so opening a note never costs an AI call.
import Anthropic from "@anthropic-ai/sdk";
import { guard, sendError } from "./_lib/http.js";
import { KNOWLEDGE } from "./_lib/knowledge.js";

// A short note description is simple work: Haiku 5.5 costs a fortieth of Opus. It has no server-side
// refusal fallback, so the request carries no fallbacks beta.
const MODEL = "claude-haiku-5-5";
const MAX_NOTES = 40;
const FAMILIES = ["Cítricos", "Frutas", "Flores", "Flores blancas", "Verdes y hierbas", "Aromáticas", "Especias", "Maderas", "Resinas y bálsamos", "Gourmand", "Almizcles y animales", "Ámbar", "Marinas y acuáticas", "Tabaco y cuero", "Bebidas", "Minerales y otros"];

const SYSTEM = `You write the notes library of a perfume app used in Argentina, in Spanish (Argentina, voseo), warm and precise.
For each note: its Spanish name; what it is (plant part, resin, animal-derived, mineral, or synthetic molecule, and where it comes from); how it smells in plain words a beginner understands; and what it brings to a perfume. 2 or 3 sentences, no fluff.
"wiki" is the exact title of the English Wikipedia article whose main photo shows the raw material (fruit, flower, plant, resin, wood...). For synthetic molecules, accords or abstract notes with no meaningful photo, use an empty string.
Call save_notes once with every note, in the same order.`;

const TOOL = {
  name: "save_notes",
  description: "Save every note. Call it exactly once.",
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
          required: ["en", "es", "family", "kind", "description", "wiki"],
          properties: {
            en: { type: "string" },
            es: { type: "string" },
            family: { type: "string", enum: FAMILIES },
            kind: { type: "string", enum: ["natural", "sintetica", "acorde"] },
            description: { type: "string" },
            wiki: { type: "string" },
          },
        },
      },
    },
  },
};

export default async function handler(req, res) {
  if (!guard(req, res)) return;
  const notes = (Array.isArray(req.body?.notes) ? req.body.notes : []).map((n) => String(n).trim().slice(0, 60)).filter(Boolean).slice(0, MAX_NOTES);
  if (!notes.length) return res.status(400).json({ error: "query" });
  try {
    const client = new Anthropic();
    const messages = [{ role: "user", content: "Notes:\n" + notes.map((n) => `- ${n}`).join("\n") }];
    for (let round = 0; round < 3; round++) {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        output_config: { effort: "low" },
        system: [{ type: "text", text: KNOWLEDGE }, { type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
        tools: [TOOL],
        messages,
      });
      if (response.stop_reason === "refusal") throw new Error("refused");
      const save = response.content.find((b) => b.type === "tool_use" && b.name === "save_notes");
      if (save) return res.status(200).json({ notes: save.input.notes || [] });
      messages.push({ role: "assistant", content: response.content }, { role: "user", content: "Call save_notes now." });
    }
    throw new Error("no result");
  } catch (err) {
    return sendError(res, err);
  }
}
