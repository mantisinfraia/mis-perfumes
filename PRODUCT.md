# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: Fausti, a fragrance collector in Argentina who buys mostly Arabic clones (Afnan, Lattafa, Armaf, Rayhaan) and some designer perfumes. He opens the app from the iPhone home screen (installed PWA), one-handed, to check his collection, plan his next purchase and compare perfumes he is considering.

## Product Purpose

A personal perfume collection and wishlist. It answers three questions fast: what do I own, what do I want, and which one should I buy next. Success means finding any perfume in a couple of taps, comparing two perfumes side by side, and adding a new perfume by typing only its name.

## Positioning

Unlike Fragrantica or Parfumo, it is about his own shelf: his collection, his wishlist ranked by his priority, and a suggestion of what each wished perfume would add to what he already owns. Perfume data (accords, longevity, projection, notes) is filled in by an AI agent that looks it up on Fragrantica, so he never types it by hand.

## Operating Context

- Installed on an iPhone home screen; used in short sessions, thumb-first.
- Data is local to the device (IndexedDB). There is no login.
- Published on GitHub Pages (public repo mantisinfraia/mis-perfumes); new versions are announced in-app with an update banner (`publicar.sh`).
- The AI lookup runs on a small Vercel function that holds the Claude API key; the browser never sees the key.

## Capabilities and Constraints

- Two lists: wishlist ("Deseados") and collection ("Mi colección"); a perfume moves from one to the other when bought.
- Wishlist is ranked by priority; the first is the next purchase. The app shows what each candidate adds to the collection (missing accords, longevity).
- Side-by-side comparison of perfumes.
- Add by name: the agent fills brand, type (Árabe / Diseñador / Nicho), accords with strength, longevity (1–5) and projection (1–4) on Fragrantica's scales, and the note pyramid. He can still edit anything.
- Bottle photos: 18 built-in PNGs in `img/`; new ones from a photo with automatic white-background removal.
- Plain static HTML/CSS/JS, no build step, no framework.
- UI copy is in Spanish (Argentina, voseo).

## Evidence on Hand

- 18 built-in perfumes with Fragrantica data read on 18/12/2026 (in `index.html`, `FACTS` and `SEED`).
- Bottle images in `img/`.
- No prices: removed on purpose by the user.

## Product Principles

1. Finding and comparing beats decorating: every screen answers a question in one glance.
2. Never ask him to type what an agent can look up.
3. His priority decides; the app only advises.
4. Data must be readable without a legend: words next to every meter.

## Accessibility & Inclusion

Large touch targets for one-handed use, respect `prefers-reduced-motion`, readable contrast in all states.
