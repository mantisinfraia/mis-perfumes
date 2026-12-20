# Experience v2: fresh data, whole bottles, notes library, living Perfumito with voice

Objective: refresh every perfume with the new lookup, show whole bottle photos, ship a pre-built notes library (photo + explanation, no AI cost to open), a visual interactive notes pyramid, a living Perfumito (Listito-style states and gestures) you can talk to by voice, and a more immersive navigation. Branch: main (publicar.sh). Delivery: ask-on-risk. Checks: node --check, Playwright 390 px light/dark, real calls on the deployed API.

## Specs

- S1 Fresh data. "dadas las nuevas skills y el nuevo conocimiento, tú dejes todos los datos de los perfumes actualizados con todos estos nuevos conocimientos que tenemos, porque quedaron viejos". Every built-in perfume is refreshed with the new lookup and the app merges it on update; perfumes the user added can be refreshed in bulk from the app.
- S2 Whole photos. "ojo, porque las imágenes de los perfumes se están cortando, no parecen completas." Bottle photos are shown complete, without cropping or eroded glass.
- S3 Living Perfumito. "Quiero que Perfumito sea mucho más elaborado, o sea, que se tenga movilidad, que se mueva, que reaccione, al igual que como lo hacen en los otros proyectos que tenemos en Mantis" / "que la burbuja del agente tenga mas movimiento fluido y animaciones, al estilo de listito o menta". Reference: Tito's Gota in mantis-factura (states, irregular blink, breathing, eyes that follow, random gestures, pause when hidden).
- S4 Voice. "que también se pueda hablar con él por audio."
- S5 Notes library. "que salgan absolutamente todas las imágenes de las notas. Capaz que lo correcto sería tener en nuestra base de datos todas las imágenes previamente y toda la info de las notas, para que la información inicial no tenga que implicar un gasto para la IA, sino que ya tenga la base y cualquier cosa cuando se abre el detalle de una nota ahí se le puede preguntar a Perfumito sobre ella, pero es importante que estén toda la información de las notas y todas las imágenes y que se vean bien las imágenes de las notas, tanto en la preview como en el detalle." Decision: Wikimedia photos for natural materials, own illustrations for synthetics.
- S6 Notes pyramid. "que sea un poco más visual el árbol de notas, en esta parte donde digamos de cada perfume, donde se explica la salida, el corazón y la base, que sea un poco más visual, más interactivo, más estético."
- S7 Experience. "recuerda es una app de perfumes, debe ser toda una experiencia su navegacion, asique estas autorizado a hacer todos los cambios para mejorar aun mas la estetica"

## Tasks

- [ ] T1 S5: notes library: note list + one-off batch descriptions + Wikimedia images -> data/notes.json (inline)
- [ ] T2 S1: refresh the 18 built-in perfumes with the deployed lookup -> data/perfumes.json + whole bottle photos; in-app "Actualizar todos" (inline)
- [ ] T3 S2: no white-cut on bottle photos; light tile + multiply blend (inline)
- [ ] T4 S6: visual pyramid with time slider (inline)
- [ ] T5 S3: living Perfumito (states, gestures, reactions) (inline)
- [ ] T6 S4: voice: speech recognition + spoken replies + conversation mode (inline)
- [ ] T7 S7: navigation experience (view transitions, ambient tint, polish) (inline)
- [ ] T8 Publish, deploy, verify (all S)

## Log

- L1 (20/12/2026) User, verbatim: «Necesito que, primero que todo, que dadas las nuevas skills y el nuevo conocimiento, tú dejes todos los datos de los perfumes actualizados con todos estos nuevos conocimientos que tenemos, porque quedaron viejos de la gente anterior. Además, ojo, porque las imágenes de los perfumes se están cortando, no parecen completas. Quiero que Perfumito sea mucho más elaborado, o sea, que se tenga movilidad, que se mueva, que reaccione, al igual que como lo hacen en los otros proyectos que tenemos en Mantis, y que también se pueda hablar con él por audio. También me gustaría que salgan absolutamente todas las imágenes de las notas. Capaz que lo correcto sería tener en nuestra base de datos todas las imágenes previamente y toda la info de las notas, para que la información inicial no tenga que implicar un gasto para la IA, sino que ya tenga la base y cualquier cosa cuando se abre el detalle de una nota ahí se le puede preguntar a Perfumito sobre ella, pero es importante que estén toda la información de las notas y todas las imágenes y que se vean bien las imágenes de las notas, tanto en la preview como en el detalle. Además me gustaría que sea un poco más visual el árbol de notas, en esta parte donde digamos de cada perfume, donde se explica la salida, el corazón y la base, que sea un poco más visual, más interactivo, más estético.»
- L2 (20/12/2026) Interview: note photos from Wikimedia + own illustrations (bulk-copying Fragrantica's notes list would bypass its block; the permission system refused it). Perfumito reference: «me refiero a que la burbuja del agente tenga mas movimiento fluido y animaciones, al estilo de listito o menta». User, verbatim: «recuerda es una app de perfumes, debe ser toda una experiencia su navegacion, asique estas autorizado a hacer todos los cambios para mejorar aun mas la estetica». Cause of cut photos: the bundled seed images are tightly cropped at the source and the white-background removal erodes clear glass.
