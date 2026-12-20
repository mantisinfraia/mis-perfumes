# Redesign, next purchase and AI lookup

Objective: rebuild the UX/UI of the perfumes app, add a next-purchase system and an AI agent that fills perfume data from Fragrantica. Branch: main (personal static site, published with `publicar.sh`). Delivery: single slices committed and published per task. Test runner: none (static page); functional checks in the deployed page and a test call to the function.

## Specs

- S1 Redesign: «necesito que le hagas un refactor completo a la ux ui de la app de los perfumes, es sumamente difícil de usar, no es nada moderna ni estética, y quitale esa colorimetría horrible, usá las skills ux ui que tenemos en el workspace de mantis». Pain points chosen by the user: finding a perfume, comparing perfumes, adding/editing, understanding the data. Main use: iPhone, installed on the home screen.
- S2 Next purchase: «quiero un sistema para seleccionar cuál quiero que sea mi próxima compra». Chosen: ranking + suggestion. He orders the wishlist by priority by dragging; the first is «Próxima compra»; the app marks what each one adds to his collection (what is missing) and how long it lasts.
- S3 AI lookup: «no quiero estar teniendo que dar de alta yo a mano los perfumes con sus características, duración, notas, etc. ... con un agente que complete todo eso basándose en Fragrantica». Chosen: a Vercel function holds the key (never on the phone or in the code), works on any device, and is protected with a passcode. He sets the key in Vercel.
- S4 Key: «podemos usar una key de mi workspace de mantis, puedo crear un nuevo espacio de trabajo para esta app y una nueva key». The key is created and pasted by the user; it never goes into a tracked file.

## Tasks

- [x] T1 PRODUCT.md and this document (S1–S4), inline.
- [x] T2 Visual direction chosen with the user (S1), inline. Chosen: warm consumer app (decision page, seed 6affe817).
- [x] T3 New UI: list, detail, compare, add/edit (S1), inline. Commit 08801f6 (local).
- [x] T4 Next purchase ranking and suggestion (S2), inline. Commit 08801f6.
- [x] T5 Vercel function `api/lookup` with Claude + web search, passcode (S3, S4), inline. Risk: item 2 (credentials). Deployed: Vercel project mis-perfumes (prj_dfY6ItF3HUosXR23rYijySNCtmFV, team Mantis), production https://mis-perfumes-nine.vercel.app. Env vars set.
- [x] T6 Add-by-name in the app wired to the function; settings for function URL and passcode (S3), inline. Commit 08801f6.
- [x] T7 Publish and verify on the deployed page and the deployed function (S1–S3).

## Log

- L1 (20/12/2026) User request, verbatim: «neceisot que le hagas un reffactor completo a la ux ui de la app de los perfuimes, es sumamente dificil de usar, no es nada moderna ni estetica, y quitale esa colrimetria horrible, usa las skills ux ui que tiemos ene l workspace de amtnis por ejemplo par ahacerlo mucho mejor,n ademas quiero un sistema para selecdiconar cual quiero que sea mi proxima compra y no quiero estar teneindo q dar de atla yo a mano los perfumes con sus caracteristicas , duracion, notas, etc. para lo cual se me ocurrio q quizas convenga hacerlo con IA a eso, con un agente q complete todo eso basandose en fragantica, podemos usar una key de mi worlkpace de mantis  puedo crear un nuevo espacio de trabajo para esta app y una nueva key»
- L2 (20/12/2026) Interview answers: Vercel function (recommended); ranking + suggestion; all four pain points; iPhone installed.
- L4 (20/12/2026) Security review fixes: Fragrantica URL validated on server and client; passcode must be 24+ chars; 5 failed attempts per IP lock it for 15 minutes (per warm instance). Guard paths checked with a local harness: not_configured, 401, 429 after 5 failures, 400 short query, bad_key, CORS only for mantisinfraia.github.io.
- L3 (20/12/2026) Built and checked locally with Playwright screenshots (mobile 390 and desktop 1280): home, next-purchase insight, detail, compare, sorting, add, edit. No JS errors besides version.json over file://. Impeccable detector: 0 findings. Finish reviewer and documenter ran inline (no subagent type available). Fragrantica pages answer 403 to direct fetches; bottle images on fimgs.net answer 200, so the agent falls back to search snippets or Parfumo and the function downloads the image itself. Structured outputs are incompatible with web-search citations, so the agent returns its data through a strict `save_perfume` tool.
- L5 (20/12/2026) Vercel project created linked to mantisinfraia/mis-perfumes; it was created with git deployments disabled (createDeployments: disabled), so the first deploy was triggered through the Vercel API (dpl_7kX6ZyD3DRi86in9gmbzaf1XoqAg, READY). mis-perfumes.vercel.app belongs to someone else: the production alias is mis-perfumes-nine.vercel.app. Probe: OPTIONS 204 with CORS, POST without env vars → 500 not_configured. Changes to api/ need a manual deploy until git deployments are turned on in the dashboard.
- L6 (20/12/2026) The user asked Claude to set the key and a passcode of their choice in Vercel and leave everything ready (secret values deliberately not recorded here: this repo is public). Both were set as sensitive Production env vars through the Vercel API; the passcode minimum was lowered to 8 and the passcode field now appears inside the add sheet. The key was pasted in chat, so rotating it is recommended. Redeploy dpl_2Sjh3uLhV4h3tKRdu29hexEkadDC READY. Real lookup «Afnan Supremacy Not Only Intense»: 200 in 28 s, 8 accords, lon 3.8, sil 2.8, pyramid, seasons, Fragrantica URL and bottle image; confidence media.
