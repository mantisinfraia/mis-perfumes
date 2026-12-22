# Design

A warm, native-feeling iPhone app (installed PWA). The bottles and their colours are the decoration; the chrome stays quiet and follows iOS conventions. Mode: Operate. Platform guidance: impeccable `ios.md`.

## Brand

- Name: "Mis perfumes" with an orange full stop as the wordmark (`Mis perfumes.`), set in the serif display face.
- Mark: the app icon (`icons/icon.svg`): a cream glass bottle with amber liquid, dark cap and two sparkles on a burnt-orange radial ground. Used in the large title, the collapsed nav title, the launch splash and the Settings signature.
- Mascot: Perfumito is the same bottle with a face, drawn inline (`PF` in index.html) so each part can move. He breathes, blinks at irregular intervals (sometimes twice), follows the finger with his eyes and makes a random gesture every 5 to 11 s (hop, look, tilt, smile, stretch, spray, wink). States: idle, listen, think (mist puffs), talk, and sleep after 45 s alone. His liquid sloshes on a damped spring when he hops, is dragged or the page scrolls. He celebrates when a perfume is added or bought and looks sad on errors. The bubble can be dragged and snaps to either side. Same technique as Tito in mantis-factura.

## Color (one tint, semantic neutrals, light and dark)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | #f6f1ea | #100d0b | grouped background |
| `--card` | #fff | #1d1815 | cards, grouped lists, sheet content |
| `--label` / `--label2` / `--label3` | #1d1712 / 62% / 38% | #f6efe7 / 62% / 36% | text hierarchy |
| `--tint` | #c2410c | #ff7a3d | everything you can press; nothing decorative |
| `--good` | #2f7a4f | #5cc489 | owned, added, positive |
| `--bad` | #d1342f | #ff5a52 | delete, dislikes |
| `--mat` | 78% bg | 78% bg | blurred bars (tab bar, nav bar, composer) |

Accord colours (ACC map) are data colours: only in accord bars, dots and chips.

## Type

- UI: SF (`-apple-system`), body 17 px, captions 13 px, 11 px floor.
- Display: New York (`ui-serif`) for large titles, perfume names, note names and the wordmark.
- Numbers: tabular, bold, 30 px for performance scores ("3,8 / 5").

## Structure

- Tab bar (sections only): Perfumes, Para vos, Comparar. Actions live in the nav bar: Ajustes (left), + Agregar (right).
- Large titles collapse into a blurred nav bar after 44 px of scroll.
- Detail is a pushed screen (slides from the right, the list recedes 24 %), back button plus left-edge swipe.
- Sheets (add, edit, settings, passcode, note, pick, chat): grabber, Cancel / title / Done header, swipe down to dismiss, iOS curve `cubic-bezier(.32,.72,0,1)`.
- Inset grouped lists for perfumes and actions; segmented control with a sliding thumb.

## Components

- Next purchase card, perfume rows (rank, bottle, name, brand, accord dots, score), performance box (score, word, hours, vote distribution), accord bars, note tiles (round photo from Fragrantica, tap for the note sheet), chips for occasions and seasons, tips and likes/dislikes lists.
- Bottle photos: whole Fragrantica photos on a white background, multiplied onto a light porcelain tile tinted with the perfume's colour (`.ph.blend`). They are never cut out, because cutting ate clear glass. The user's own photos keep the old treatment.
- Notes: a library ships with the app (`data/notes.json`, about 440 notes) with a Spanish explanation, family and a Wikipedia photo (`img/notes/`). Notes without a meaningful photo (synthetic molecules, accords) get an illustrated orb in the family colour with its glyph (`g-*` symbols). The note sheet opens on a full-width photo hero with the name over a gradient, the explanation, "Preguntale a Perfumito" and your perfumes with that note.
- Notes pyramid: "Cómo evoluciona en tu piel". Three tiers (top 76 %, heart 89 %, base 100 % wide; amber, rose and brown) light up as a time slider moves from "Recién" to the perfume's last hour. It plays once on its own when it comes into view and states what you smell at that moment.
- Detail hero: an aura in the perfume's colour, a floating bottle with rising mist, and parallax on scroll. Opening a perfume from the list morphs its bottle into the hero (View Transitions, iOS 18+).
- Voice: dictation only. The mic in the composer uses the phone's speech recognition (es-AR); it listens only after a tap and stops by itself after 12 s. Perfumito does not read replies out loud: the installed iPhone app exposes no speech voices (checked on the user's phone: 0 Spanish voices). The reading code stays behind `SPEAK_OUT` for a future server voice service.
- Charts (SVG, animated on entry): radar for taste profiles, horizontal bars for comparisons, donut for shares. Shared by "Para vos" and Perfumito.
- Para vos drill-down: every number is tappable (stat tiles, radar labels, family bars, season donut, repeated-notes cloud, longest-lasting bars) and opens a sheet with the perfumes behind it: coloured orb header, Todos/La tenés/Deseados filter, strength bars, links to the detail, the note and Perfumito.
- Showcase ("Parecidos"): a dark glass shelf carousel; each card has a spotlight in the perfume's colour, the floating bottle, accord dots and a match % (accord cosine). Cards turn and shrink away from the centre as you swipe. Tapping one opens a quick-compare sheet (duration and projection side by side, shared and different accords, add to wishlist, ask Perfumito). Data comes from `data/similar.json` + `img/sim/`, then the database (`/api/similar`), then a background lookup that stores it for good.
- Tips: swipeable cards, each with an orb icon and a topic (Dosis, Dónde, Cuándo, Combiná, Paciencia, Ojo) detected from the text, plus page dots. "Lo que dice la gente": a mood bar (likes vs. criticisms) and quote cards that stagger in.
- Detail sections below the fold rise into place as they scroll in. No scrollbars anywhere (phone app).
- Perfumito chat: user bubbles in tint, Perfumito text cards, chart cards, perfume cards with "+ Deseados"/"Ver", add cards. An add card never announces what has not happened: a small bottle fills with amber liquid while the stage text advances, it turns into the real photo only once the perfume is saved, and then Perfumito confirms it in a reply.

## Motion

Press feedback (scale .97) on every control; push 450 ms and sheets 500 ms on the iOS curve; bars grow from the left; radar pops in; launch splash 0.75 s. `prefers-reduced-motion` turns all of it into instant changes and stops the bubble's bob, Perfumito's gestures, the pyramid autoplay, the aura and the bottle morph.
