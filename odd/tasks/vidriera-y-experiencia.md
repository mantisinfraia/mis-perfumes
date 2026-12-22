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

- S8 «no solo para los 72 parecidos atuales si no para todos los q vengan en un futuro, debemos tener lista esa base»
- S9 «elimina la abrra de scroll horizontal q se ve , recuerda q es una app de cleular»
- S10 «mejoremos la estética, la hagamos más minimalista y más tipo vidrio líquido de lo que es el menú de navegación.»
- S11 «y por algun motivo no se escucha la voz de perfumito»
- S12 «sigue sin escucharse»
- S13 «cuando se selecciona en el menú de navegación la opción de comparar. Es como que el globito líquido se sobresale de la barra.»
- S14 «queiro que tanto mis deseados como mi coleccion tengan una vista "vitrina" ademas de la vista lsita y q se pudeas switchear entre ellas, en la vista vitrina se debe lucir muchisimo mas cada perfume indicvidualemnte  como iluminado por un reflector algo asi mas istrionico y cuidadno los detalles, con animacion entre las trasnsiciones de cada uno sumamente delicadas y suaves . tiene q sre una experiencia total UX UI»
- S15 «a perfumito integralo  a la derechadel navbar para poptimizar espacio y eso permitira que en la vista vidriera el carrousel donde se ven todos los perfume s este mas bajo y evitara la superposiicion de texto entre el contedor "5/9" y el texto relativo al perfume , ademas estaria bueno que los fondos de los perfumes sean invisibles quedando el perfume solo, seria mas imapctante»
- S16 «cambiemosle elnombre a la app pro que "Mis perfumes" confunde con el apartado de mi coleccion» → interview: «Perfumito»
- S17 «le hablo al agente para uqe me agregue un perfume a desaeados , me musesra un boton que dice agragrr e el chat,pero dicho otn no ahace nada» + «quiero que qeude pulida esa funcionaliadd»
- S18 «los perfumes erlacionados taran muchisismos en cargar, auilizemso eso»
- S19 «salta un texto que dice buscando, pero al mismo tiempo te manda un mensaje que dice listo, mandé el 9 PM Rebel [...] a tu lista de deseados, cuando realmente todavía no está en la lista. Eso tiene que ser más interactivo, más realista. Hay que buscar la forma de que quede más estético en el chat con perfumito también. Aplícalo ya.»
- S20 «Necesito que mejoremos drásticamente el transcriptor de voz a texto. Anda bastante mal, entiende muy mal las cosas. ¿Cómo podemos hacer?»

## Tasks
- [ ] T22 S20: replace the phone's speech recognition (no custom vocabulary) with recorded audio sent to a server transcription endpoint that receives the perfume, brand and note names as key terms. DEFERRED by the user on 22/12/2026 («lo dejemos así por ahora»). Researched: ElevenLabs Scribe (key terms list, about US$ 0.27 per hour, recommended) or OpenAI gpt-transcribe (about US$ 0.27 per hour); both need a new account and key. Risk to check first on the user's iPhone: recording from the installed app.
- [x] T21 S19 inline: the chat API told the model "Shown to the user" when it asked for an add, so it announced it as done; now the result says it is not added yet and the turn ends there. The app drops early "listo" sentences, shows a live card (a bottle fills while the stage text advances, then turns into the real photo) and Perfumito confirms from the saved data. Quitar / Ver ficha on the card, honest error state, toast if the chat is closed, "+ Deseados" skips the model, old messages no longer re-animate.
- [x] T18 S17 inline: the handler tested `d.addq`, an empty attribute ('' is falsy), so Agregar and Reintentar did nothing; now `'addq' in d`. Add intent understands accents and answers to Perfumito's question, and no longer fires on "falta"; owned or known perfumes skip the lookup; interrupted adds can be retried. RED/GREEN in a browser with a stubbed API.
- [x] T19 S18 inline: missing similar perfumes looked up 3 at a time (was 1), started when a perfume is added, warmed from the database on open, kept on the phone (Cache Storage), shimmer on the pending card, only changed cards redrawn; /api/lookup answers stored perfumes without AI unless `fresh`. Daily cap 8 -> 20 (user's choice).
- [x] T20 S17, S18: app published (v20261222113105, commit 15963ef) and API deployed (dpl_2fT1NAv1X5xzMxsbDWt8g9ZqjbGV, READY). Pushes to main now deploy the API automatically. Not checked: a real lookup with the passcode.
- [x] T1 S1 inline: tappable stat tiles, radar labels, family bars, season donut, repeated-notes cloud, longest-lasting bars; drill-down sheet with filter, strength bars, links to detail, note and Perfumito.
- [x] T2 S2 inline: toast and status pill use width:max-content (a fixed box at left:50% only had half the screen).
- [x] T3 S3 inline: no automatic re-listen, 12 s mic safety stop, stop on hide/close; speech split by sentence, iOS unlock on tap, per-reply "Escuchar" button; speaker toggle reads every reply.
- [x] T4 S4 inline: chat kept in sessionStorage only (fresh on every app open), last 12 messages sent.
- [x] T5 S5 inline: chat and lookup on Sonnet 5.5, notes on Haiku 5.5; collection block cached in chat.
- [x] T6 S6, S8 inline: build the similar-perfumes catalog (unique names from seeds + collection), resolve each with /api/lookup once, store in Postgres (perfumes table) and ship data/similar.json + img/sim/ so opening a detail costs no AI.
- [x] T7 S6 inline: showcase carousel in the detail (lit glass shelf, bottle photo, match, accords, tap for a quick-compare sheet with add-to-wishlist and ask Perfumito).
- [x] T9 S9 inline: scrollbars hidden app-wide, html overflow-x clip.
- [x] T10 S8 inline: every lookup stores photo + search aliases (perfumes.image, perfume_alias); /api/similar serves them without AI; the app fills unknown showcase names from the DB and looks up the rest in the background (max 8 a day).
- [x] T11 S10 inline: tab bar as a floating liquid-glass capsule (blur + saturation, specular rim, tint glow) with a glass lens that slides and squashes under the active tab; dark-mode variant; bubble raised above it.
- [x] T12 S11 inline: Safari drops speech queued right after cancel(); speak() now cancels, waits 220 ms (600 ms after the mic) and only then queues; unlock uses a real silent word; stale end events ignored.
- [x] T13 S12 inline: navigator.audioSession 'playback' (sounds with the silent switch on, iOS 17+; 'play-and-record' while listening), a notice when speech never starts (3 s), and Ajustes › Probar la voz with diagnostics (Spanish voices, audio mode, installed app). User test result: «voces en espanol: 0 modo audio playback appistalada» → the installed app has no voices. Interview: «Sin voz por ahora» → speaker toggle, Escuchar buttons and voice test removed; reading code dormant behind SPEAK_OUT; dictation kept.
- [x] T14 S13 inline (hotfix): at rest the lens fits (measured 5 px inside); the overshoot easing grows with distance, so the two-slot jump to Comparar plus the 1.22 squash spilled past the edge. Lens clipped by the capsule (overflow:hidden), overshoot 1.35→1.12, squash 1.22→1.1.
- [x] T17 S16 inline: app renamed to Perfumito (title, manifest name/short_name, iOS home-screen title, splash, header, settings signature).
- [x] T16 S15 inline: Perfumito docked right of the tab bar (one centred row, drag removed; floats only on the detail page), counter moved to the stage's top corner, stage ends above the dock, white photo backgrounds turned transparent (canvas colour-to-alpha), cream light disc → soft halo.
- [x] T15 S14 inline: list/vitrina switch (persisted) for Deseados and Colección; vitrina = dark stage, one perfume per slide, spotlight beam + light pool + dust, glass plinth with reflection, multiply-blended bottle, scroll-linked parallax (bottle, light, text), light-on and letter reveal on settle, ambient tint follows the centred perfume, counter + thumbnail strip, arrows, view transition between modes.
- [x] T8 S7 inline: Tips as illustrated cards by topic; "Lo que dice la gente" with a sentiment meter and quote cards; staggered reveal.

## Log
- L1 (20/12/2026) User requests S1–S7 verbatim above, sent during one session.
- L2 T1–T5 published as version 20261220191403; API deploy and live model checks running.
- L3 Models: chat Sonnet 5.5 (checked live, ~8 s), lookup Sonnet 5.5, notes Haiku 5.5 with web search (checked live, ~10 s). Haiku has no server-side refusal fallback, so no fallbacks beta there.
- L4 Toast root cause: position:fixed with left:50% and no width shrinks to half the viewport; fixed with width:max-content.
- L5 Similar catalog: 72 unique names (variants merged, compound "A / B" split, own perfumes excluded) looked up once through /api/lookup; published v20261220192027 with showcase UI, DB endpoint deployed dpl_D9DzLZVmbx4SMfX6r8MtQbSwJUYw.
- L6 Catalog built: 72 perfumes, 69 with photo (img/sim, 1.8 MB), data/similar.json 194 KB; backfilled into Postgres with photos and aliases (saved 72); /api/similar resolves "Creed Aventus" and "By Kilian Angels Share". Published v20261220192644, API dpl_J2FNjyJjNostCySFxDtFDHBSemnX.
- L7 (22/12/2026) User requests S17 and S18 verbatim above. Stubbed browser run: before, Agregar and Reintentar added nothing and lookups ran one by one; after, all checks pass. Interview: publish everything; daily cap of 20.
- L8 (22/12/2026) User request S19 verbatim above. Stubbed browser run (light and dark): the previous version said "listo" before saving; the new one confirms only after it. Regression run of T18/T19 passes.
