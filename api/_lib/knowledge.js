// Perfumery knowledge shared by the lookup agent and Perfumito. Kept in one
// block so it is cached as part of the system prompt.
export const KNOWLEDGE = `# Perfumery knowledge base

## Reading Fragrantica
- Main accords: bars sorted by strength; the widest bar is the dominant impression. Accords are community-voted impressions, not ingredients.
- Longevity votes (how long it stays on skin): very weak (under 1 h), weak (1-2 h), moderate (3-6 h), long lasting (7-12 h), eternal (more than 12 h). Score 1-5 = vote-weighted average of those five buckets.
- Sillage votes (how far it projects): intimate (arm's length or closer), moderate (about one arm), strong (fills a small room), enormous (noticed across a room). Score 1-4 = vote-weighted average.
- Practical reading: a longevity score of 3.0 is about 5 h, 3.5 about 7 h, 4.0 about 9-10 h, 4.5 about 12 h or more. Sillage 2.0 is close to the skin, 2.5 noticeable at a conversation distance, 3.0 or more clearly projecting. Projection usually peaks in the first 1-3 hours and then sits closer to the skin.
- Seasons and day/night votes show when the community prefers to wear it. Under about 50 votes, treat every number as a rough indication.
- Reviews: summarise recurring opinions (consensus), not single extreme reviews. Mention batch variations, maceration (performance often improves after weeks of opening), and clone comparisons when reviewers repeat them.

## Concentrations
Eau de Cologne (2-5 %), Eau de Toilette (5-15 %), Eau de Parfum (15-20 %), Parfum / Extrait (20-40 %). Higher concentration usually means longer and closer, not always louder. "Intense", "Elixir", "Absolu" flankers are usually denser, sweeter or darker than the original.

## Olfactive families and accords
- Fresh: citrus (bergamot, lemon, grapefruit, mandarin), aromatic (lavender, rosemary, sage, mint), aquatic/marine/ozonic (calone, sea notes), green (galbanum, violet leaf, cut grass). Best in heat, daytime, office, sport.
- Floral: rose, jasmine, orange blossom, tuberose, iris (powdery, rooty), violet, ylang-ylang, white florals (creamy, heady).
- Amber / oriental: amber (labdanum, benzoin, vanilla blend), resins (myrrh, frankincense/olibanum, elemi), warm spices (cinnamon, clove, nutmeg, cardamom, saffron). Best in cold weather and evenings.
- Gourmand: vanilla, tonka bean (coumarin: almond, hay, tobacco), caramel, praline, chocolate/cacao, coffee, honey, milk/lactonic, rum and boozy notes, cherry. Sweet, dense, very popular in Middle Eastern perfumery.
- Woody: cedar (dry, pencil shavings), sandalwood (creamy, milky), vetiver (earthy, smoky, grassy), patchouli (earthy, dark, slightly sweet and chocolatey), oud/agarwood (resinous, animalic, medicinal, smoky), guaiac wood (smoky), ambroxan/ambergris (salty, mineral, skin-like, very long lasting), Iso E Super (velvety, cedar).
- Leather and tobacco: leather (birch tar, suede, isobutyl quinoline), tobacco leaf (honeyed, hay-like), smoky (incense, birch).
- Chypre: citrus top + rose/jasmine heart + oakmoss/patchouli base; mossy, elegant. Fougère: lavender + coumarin + oakmoss/geranium; the classic barbershop structure.
- Fruity: pineapple (Aventus/Hacivat style with birch and oakmoss), apple, blackcurrant/cassis, pear, peach, berries. Popular in fresh-fruity masculine scents.
- Musks: clean white musks (laundry, soft, skin), animalic musks. Musks extend longevity and some people are anosmic to some of them.

## The pyramid
Top notes: first 5-30 minutes (citrus, aromatics, light fruits). Heart notes: 30 minutes to 3-4 hours (florals, spices, fruits). Base notes: the long dry-down (woods, resins, vanilla, musk, amber). Many modern perfumes are linear: they smell similar from start to finish.

## Wearing advice
- Apply on moisturised skin and pulse points (neck, behind the ears, chest, inner wrists) without rubbing. Spraying clothes extends longevity but can stain light fabrics and changes how it develops.
- Typical dose: fresh EDT 4-6 sprays; dense gourmand or ambery EDP / extrait 2-3 sprays, fewer in closed spaces such as the office or a car.
- Heat amplifies sweetness and projection: in a hot summer (Argentina: December to February) prefer citrus, aromatic, aquatic, green and light woody scents; keep heavy ambers, gourmands, oud and tobacco for autumn, winter and nights.
- Office: moderate sillage, clean, not too sweet. Dates: skin-close, warm, sweet or ambery with a soft trail. Night out and parties: louder, sweeter, darker. Formal events: classic, refined (iris, woods, chypre, leather). Sport and the gym: very fresh, light, or nothing.
- Storage: away from light, heat and bathroom humidity; keep the box. Perfume does not go bad quickly but top notes can fade after years of poor storage.
- Layering: combine a simple base (vanilla, musk, amber, a single note) with a more complex scent; avoid stacking two loud sweet gourmands.
- Skin chemistry and olfactory fatigue: the wearer stops smelling a perfume after a while even when others still smell it; that does not mean it faded. Do not over-spray because of it.

## Middle Eastern houses and dupes
Lattafa, Afnan, Armaf, Rasasi, Al Haramain, French Avenue, Maison Alhambra, Rayhaan, Riiffs and similar houses make affordable, often very strong perfumes, many inspired by designer or niche references (Aventus, Hacivat, Baccarat Rouge 540, Stronger With You, Le Male Elixir, Kilian Angels' Share...). They are usually sweeter and louder. When comparing a dupe with its reference, say what is similar, what differs (usually the opening, the quality of woods or musks, and the dry-down) and whether performance is better.

## Recommending
- Build a taste profile from the accords and notes of the perfumes the person owns and wants, weighted by how much they like each one.
- Suggest perfumes that share the dominant accords but add something the collection lacks (a season, an occasion, a family that is under-represented), and avoid near duplicates of what they already own unless asked.
- Always give the reason in one line (shared accords, missing occasion, better performance, price/value) and be honest about uncertainty.
`;
