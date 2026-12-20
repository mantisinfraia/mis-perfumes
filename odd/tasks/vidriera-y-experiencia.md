# Showcase of similar perfumes and detail experience
Objective: interactive "Para vos" stats, chat fixes and cheaper models (done), then a catalog of similar perfumes with photos stored in the database and shown as a showcase, plus richer Tips and "Lo que dice la gente". Branch: main (publicar.sh flow). Delivery: single-pr, auto-published. Tests: node --check plus a live Playwright run on Pages.

## Specs
- S1 «en el apartado de para vos. Me gustaría poder hacer clic en las estadísticas como dulces, ámbar especiado, fresco, etc. O también en el gráfico de torta tu colección por estación en las distintas estaciones. O también lo que sea, digamos, para agregar valor. Y poder ver cuáles son los que están dentro de esas estadísticas. De manera interactiva, dinámica, estética»
- S2 «ojo con los modales que aparecen, porque por ahí se colapsa todo el texto y queda muy angostito y largo y se rompe el modal... cuando Perfumito agregó un perfume, en este caso Liquid Brown»
- S3 «el micrófono como que queda habilitado después de hablar con Perfumito. Y la opción de escuchar a Perfumito, creo que no funciona directamente.»
- S4 «el chat con perfumito se debería reiniciar solo cada vez que se ingresa a la aplicación, para no engrosar el contexto»
- S5 «pienses bien en qué modelo setear para qué funcionalidades del sistema, y de perfumito también, para que no siempre se utilice el modelo más caro... lo más económico posible, pero sin perder calidad»
- S6 «que el sistema utilice una base de datos, así como tenemos el tema de las notas... En la parte donde te dice los parecidos, actualmente solamente dice el texto... tener una base con todos esos datos y con las imágenes de cada uno de los perfumes. y que se muestre su respectiva imagen en la parte de parecidos de una manera con mucho más calidad, estilo como vidriera. Necesito que sea más interactivo, mucho más vistoso.»
- S7 «La misma premisa de experiencia debería estar aplicada a todo. La parte de consejos, lo que dice la gente, todo tiene que ser una experiencia de uso.»

## Tasks
- [x] T1 S1 inline: tappable stat tiles, radar labels, family bars, season donut, repeated-notes cloud, longest-lasting bars; drill-down sheet with filter, strength bars, links to detail, note and Perfumito.
- [x] T2 S2 inline: toast and status pill use width:max-content (a fixed box at left:50% only had half the screen).
- [x] T3 S3 inline: no automatic re-listen, 12 s mic safety stop, stop on hide/close; speech split by sentence, iOS unlock on tap, per-reply "Escuchar" button; speaker toggle reads every reply.
- [x] T4 S4 inline: chat kept in sessionStorage only (fresh on every app open), last 12 messages sent.
- [x] T5 S5 inline: chat and lookup on Sonnet 5.5, notes on Haiku 5.5; collection block cached in chat.
- [ ] T6 S6 inline: build the similar-perfumes catalog (unique names from seeds + collection), resolve each with /api/lookup once, store in Postgres (perfumes table) and ship data/similar.json + img/sim/ so opening a detail costs no AI.
- [ ] T7 S6 inline: showcase carousel in the detail (lit glass shelf, bottle photo, match, accords, tap for a quick-compare sheet with add-to-wishlist and ask Perfumito).
- [ ] T8 S7 inline: Tips as illustrated cards by topic; "Lo que dice la gente" with a sentiment meter and quote cards; staggered reveal.

## Log
- L1 (20/12/2026) User requests S1–S7 verbatim above, sent during one session.
- L2 T1–T5 published as version 20261220191403; API deploy and live model checks running.
