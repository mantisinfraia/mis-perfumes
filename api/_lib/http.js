// Shared request guard for every endpoint: CORS for the app only, passcode check,
// and a per-IP lockout after repeated wrong passcodes (per warm instance).
import Anthropic from "@anthropic-ai/sdk";
import { timingSafeEqual } from "node:crypto";

const ALLOWED_ORIGINS = ["https://mantisinfraia.github.io"];
const MIN_PASSCODE = 8;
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
function passcodeOk(given) {
  const want = process.env.LOOKUP_PASSCODE || "";
  if (want.length < MIN_PASSCODE || typeof given !== "string") return false;
  const a = Buffer.from(given), b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Returns true when the request may go on; otherwise it already answered.
export function guard(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Passcode");
  }
  if (req.method === "OPTIONS") return res.status(204).end(), false;
  if (req.method !== "POST") return res.status(405).json({ error: "method" }), false;
  if (!process.env.ANTHROPIC_API_KEY || (process.env.LOOKUP_PASSCODE || "").length < MIN_PASSCODE) {
    return res.status(500).json({ error: "not_configured" }), false;
  }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (blocked(ip)) return res.status(429).json({ error: "rate_limit" }), false;
  if (!passcodeOk(req.headers["x-passcode"])) {
    fail(ip);
    return res.status(401).json({ error: "passcode" }), false;
  }
  failures.delete(ip);
  return true;
}

export function sendError(res, err) {
  if (err instanceof Anthropic.AuthenticationError) return res.status(500).json({ error: "bad_key" });
  if (err instanceof Anthropic.RateLimitError) return res.status(429).json({ error: "rate_limit" });
  if (err instanceof Anthropic.APIError) return res.status(502).json({ error: "upstream", status: err.status });
  return res.status(502).json({ error: String(err?.message || err) });
}

export const slug = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

export function fragranticaUrl(u) {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && /(^|\.)fragrantica\.com$/.test(url.hostname) ? url.href : "";
  } catch {
    return "";
  }
}

// Loose perfume key shared with the app (index.html simKey): "By Kilian Angels' Share" and
// "Kilian Angels Share" meet on the same key, so a similar name finds the stored perfume.
export const simKey = (s) =>
  String(s || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(by|giorgio|for men|eau de parfum|edp)\b/g, " ")
    .replace("9 pm", "9pm")
    .replace("absolu aventus", "aventus absolu")
    .replace("emporio armani", "armani")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .slice(0, 120);
