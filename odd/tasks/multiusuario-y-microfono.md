# Microphone fix and multi-user accounts
Objective: the chat microphone works every time, and other people can use the app with their own account and their own Anthropic key.
Branch: main (publicar.sh flow). Delivery: single-pr, microphone published first. Tests: node --test for the API, stubbed browser run for the app.

MOVED: new work continues in the private repository `mantis-perfumito`. Until the switch, this one only gets urgent fixes.

## Specs
- S1 «el asistente de inteligencia artificial Perfumito que solamente te permite mandar un audio, y cuando querés hablar de nuevo, si salís del chat o querés mandar otro audio, ya como que no se capta el micrófono. Necesito que arregles eso urgente.»
- S2 «quiero que lo hagamos multiusuario, Obviamente que los otros usuarios que ingresen no tendrán la key nuestra de Anthropic, pero tendrán el input para poder ingresarla, para alimentar a su agente.»
- S3 (interview) Sign-in: «Usuario y contraseña». Sign-up: «Con código de invitación». Own key: «Solo en su teléfono» (sent with each request, never stored on the server). Publish the microphone at once.
- S4 «lo pensemos como tipo red social en la cual se puedan buscar otros perfiles, los cuales podrán seleccionar avatares para ponerse de perfil. Estaría bueno que estos avatares provengan de los perfumes que tienen en su colección y que se pueda ver la colección de cada usuario, así como también la lista de deseos, siempre manteniendo la estética de la UX UI.»
- S5 «sería bueno evaluar costos, y si no implica costos, ya hacerlo en Cloudflare directamente.»
- S6 «Pero antes, capaz que lo más correcto sería migrar todo el proyecto al workspace de Mantis, con las nomenclaturas y convenciones correspondientes.»

## Tasks
- [x] T1 S1 inline: the recognizer could hang without any end event and the app waited for it forever; every tap only asked the dead one to stop. Each turn now has its own recognizer, a hung one is replaced once, and the turn always closes. No silent speech or audio-session switch before listening. RED/GREEN in a browser with a simulated recognizer (old: stuck after one hang; new: 7 of 7 scenarios). Pending: check on the user's iPhone.
- [x] T0 S6: move the project to the Mantis workspace (goes before T2).
- [ ] T2 S2, S3 inline: accounts, sessions and per-user collection in the API.
- [ ] T3 S2, S3 inline: sign-in, sign-up and key screens in the app; local data kept apart per account.
- [ ] T5 S4: profile search, avatars from the owner's perfumes, public collection and wishlist.
- [ ] T6 S5: cost comparison and move to Cloudflare if it is free.
- [ ] T4 S2 independent verification (high risk: auth and stored data), then publish.

## Log
- L1 (22/12/2026) User request verbatim: S1 + S2, one message.
- L2 (22/12/2026) User message while T1 was in progress, verbatim: S4 + S5 + S6. Order changed: move the project first, then accounts and social.
