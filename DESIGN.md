# Design

A warm, native-feeling iPhone app (installed PWA). The bottles and their colours are the decoration; the chrome stays quiet and follows iOS conventions. Mode: Operate. Platform guidance: impeccable `ios.md`.

## Brand

- Name: "Mis perfumes" with an orange full stop as the wordmark (`Mis perfumes.`), set in the serif display face.
- Mark: the app icon (`icons/icon.svg`): a cream glass bottle with amber liquid, dark cap and two sparkles on a burnt-orange radial ground. Used in the large title, the collapsed nav title, the launch splash and the Settings signature.
- Mascot: Perfumito is the same bottle with a face (`#pf` symbol): blinking eyes, mist puffs and moving pupils while it thinks. It lives in the floating bubble, the chat header and the empty states.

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
- Charts (SVG, animated on entry): radar for taste profiles, horizontal bars for comparisons, donut for shares. Shared by "Para vos" and Perfumito.
- Perfumito chat: user bubbles in tint, Perfumito text cards, chart cards, perfume cards with "+ Deseados"/"Ver", add cards with live status.

## Motion

Press feedback (scale .97) on every control; push 450 ms and sheets 500 ms on the iOS curve; bars grow from the left; radar pops in; launch splash 0.75 s. `prefers-reduced-motion` turns all of it into instant changes and stops the bubble's bob.
