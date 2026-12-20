# Design

Recorded from the built `index.html` (20/12/2026). The world is a warm consumer app: a tinted ground, white soft-cornered cards and one saturated action color.

## Color (Restrained: neutrals and one action color)

| Token | Value | Use |
|---|---|---|
| `--ground` | `#f8f1e8` | Page and sheet background |
| `--surface` | `#f1e7da` | Segmented track, secondary buttons |
| `--card` | `#ffffff` | Cards, list group, inputs |
| `--border` / `--line` | `#e8dccd` / `#efe5d8` | Input borders / row dividers, meter tracks |
| `--ink` / `--ink2` / `--ink3` | `#2a2420` / `#6b6058` / `#8c8077` | Text, secondary text, hints and icons |
| `--act` / `--act-press` / `--act-soft` | `#c2410c` / `#9a3412` / `#fde8dc` | Action color only: primary buttons, FAB, links, active tab, selected choice |
| `--data` | `#3b2f28` | Meter fills (longevity, projection) |
| `--good` / `--good-soft` | `#2f7a4f` / `#e1f1e7` | "Le suma", "La tenés" and comparison winners |

Rules:
- The action orange appears only on things you can press, or on the selected state of a control.
- Accord colors (the `ACC` map) are data colors: they appear only in accord bars, dots and chips, never as UI chrome.
- A bottle photo sits on a pale wash of its own juice color: `color-mix(in oklab, var(--t) 26%, #fff)`.

## Type

Figtree is the only family. Weights are 500 for body, 600 for labels, 700 for titles and buttons and 800 for the page title.

| Role | Size |
|---|---|
| Page title | 30px / 800, tracking -0.02em |
| Sheet title, perfume in the hero | 22–26px / 800 |
| Section title | 18px / 700 |
| Body, inputs | 16px |
| Secondary | 13–14px |

## Shape and depth

- Radii: 24px for cards and the list group, 18px for photo holders, 14px for buttons and inputs, 12px for choice chips, and 99px for badges, tags and pills.
- One shadow for cards: `0 1px 2px #2a24200d, 0 6px 20px #2a24200f`.

## Components

- **Bottom bar**: Perfumes, a center FAB (+ Agregar) and Comparar. It stays fixed and clears the safe area.
- **Segmented control**: Deseados and Colección with counts. The selected segment is a white pill.
- **Next-purchase card**: photo, status badge, name, meters, a "Le suma a tu colección" box and two buttons (Ver ficha, La compré).
- **List group**: one white card with rows (rank, photo, name, brand, accord dots, longevity word, "+ new accord") and dividers inset past the photo. In sorting mode each row gets up/down buttons and a drag handle.
- **Meters**: segmented pills, always with a word and a plain-language range ("Duradera · 7 a 12 h").
- **Bottom sheets** (`<dialog>`): detail, add with AI, edit, settings and the compare picker. Content sits in white panels on the ground color.
- **Compare**: chips of the chosen perfumes, a verdict box with Fragrantica numbers, and columns per perfume with sections for Duración, Proyección, Acordes, Notas and Cuándo usarlo, plus "En común".

## Motion

150–320ms with `cubic-bezier(.22,1,.36,1)`. Sheets slide up, buttons give press feedback, and buying a perfume sets off a small burst. Everything is disabled under `prefers-reduced-motion`.

Not canonized: the "Próxima compra" badge above the perfume name is a status marker for that one card, not a pattern for labels above headings.
