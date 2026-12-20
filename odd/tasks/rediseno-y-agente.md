# Redesign, next purchase and AI lookup

Objective: rebuild the UX/UI of the perfumes app, add a next-purchase system and an AI agent that fills perfume data from Fragrantica. Branch: main (personal static site, published with `publicar.sh`). Delivery: single slices committed and published per task. Test runner: none (static page); functional checks in the deployed page and a test call to the function.

## Specs

- S1 Redesign: «necesito que le hagas un refactor completo a la ux ui de la app de los perfumes, es sumamente difícil de usar, no es nada moderna ni estética, y quitale esa colorimetría horrible, usá las skills ux ui que tenemos en el workspace de mantis». Pain points chosen by the user: finding a perfume, comparing perfumes, adding/editing, understanding the data. Main use: iPhone, installed on the home screen.
- S2 Next purchase: «quiero un sistema para seleccionar cuál quiero que sea mi próxima compra». Chosen: ranking + suggestion. He orders the wishlist by priority by dragging; the first is «Próxima compra»; the app marks what each one adds to his collection (what is missing) and how long it lasts.
- S3 AI lookup: «no quiero estar teniendo que dar de alta yo a mano los perfumes con sus características, duración, notas, etc. ... con un agente que complete todo eso basándose en Fragrantica». Chosen: a Vercel function holds the key (never on the phone or in the code), works on any device, and is protected with a passcode. He sets the key in Vercel.
- S4 Key: «podemos usar una key de mi workspace de mantis, puedo crear un nuevo espacio de trabajo para esta app y una nueva key». The key is created and pasted by the user; it never goes into a tracked file.

## Tasks

- [x] T1 PRODUCT.md and this document (S1–S4), inline.
- [ ] T2 Visual direction chosen with the user (S1), inline.
- [ ] T3 New UI: list, detail, compare, add/edit (S1), inline.
- [ ] T4 Next purchase ranking and suggestion (S2), inline.
- [ ] T5 Vercel function `api/lookup` with Claude + web search, passcode (S3, S4), inline. Risk: item 2 (credentials).
- [ ] T6 Add-by-name in the app wired to the function; settings for function URL and passcode (S3), inline.
- [ ] T7 Publish and verify on the deployed page and the deployed function (S1–S3).

## Log

- L1 (20/12/2026) User request, verbatim: «neceisot que le hagas un reffactor completo a la ux ui de la app de los perfuimes, es sumamente dificil de usar, no es nada moderna ni estetica, y quitale esa colrimetria horrible, usa las skills ux ui que tiemos ene l workspace de amtnis por ejemplo par ahacerlo mucho mejor,n ademas quiero un sistema para selecdiconar cual quiero que sea mi proxima compra y no quiero estar teneindo q dar de atla yo a mano los perfumes con sus caracteristicas , duracion, notas, etc. para lo cual se me ocurrio q quizas convenga hacerlo con IA a eso, con un agente q complete todo eso basandose en fragantica, podemos usar una key de mi worlkpace de mantis  puedo crear un nuevo espacio de trabajo para esta app y una nueva key»
- L2 (20/12/2026) Interview answers: Vercel function (recommended); ranking + suggestion; all four pain points; iPhone installed.
