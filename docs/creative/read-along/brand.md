# Read Along: creative brief (brand)

Feature: Read Along (À l'Oreille) · Spec: `docs/specs/read-along.md` · Design: `docs/specs/read-along.design.md` · Intake: `docs/intake/a-loreille/a-loreille-20261112-1-read-along.md`

## Ground rules (read before writing or generating anything)

Owner decision 2026-11-12: this is for personal and family use and is never sold. Passages retell the lore of Elden Ring, Dark Souls and Tainted Grail: The Fall of Avalon. They use real names, places and events, written **in our own French words** from public lore write-ups.

- **Text:** never copy in-game text verbatim, including item descriptions, dialogue, the opening narration and loading-screen lines. Paraphrase from the summaries below. Do not translate a famous line word for word either (for example the Elden Ring or Dark Souls opening narrations). Retell the event instead.
- **Art and audio:** no ripped or traced game art, screenshots, music or voice clips. No game logos, title wordmarks, sigils copied from the games (for example the Elden Ring ring-glyph or the Dark Souls bonfire-with-sword), UI chrome or font lookalikes.
- **Narrators (owner exception, 2026-11-12):** the studio's originality rule normally forbids imitating another brand's characters. The owner has made a written exception **for À l'Oreille Read Along only**, because the app is free, family-only and never sold: the narrators may be **small cute cartoon/chibi versions of real characters** from Elden Ring, Dark Souls and Tainted Grail, recognisable by costume, colours and silhouette. The limits still apply. Every sprite is **newly generated** from text prompts. No ripped, traced or img2img'd game art, and no screenshots or official renders as image inputs (no IP-Adapter or ControlNet references from game images either). No logos, title wordmarks or sigils, no text in images, and no in-game text copied verbatim. The exception does not extend to any other app or asset, including this app's store listing, if it ever has one.
- **Prompts:** no living artists' names, no "in the style of FromSoftware / Questline / Awaken Realms", no real people's likenesses (that includes the voice or face actors behind these characters). Describe the costume in words. The character name can go in the prompt as a hint, but the description has to carry the likeness on its own.
- **Text in images:** none. All titles, labels and captions are real UI text.

## Shared look (all three worlds)

- **App palette** (spec UX; there is no `docs/design-tokens.md` in this repo): paper `#FFF9F0`, card `#FFFFFF`, ink `#263238`, muted `#64748B`, line `#E8DED0`. Each world adds one accent (below), used for the world card border, the sentence highlight and the play button.
- **Type:** the app's existing font stack. Body 16px, supporting 14px, section 20px, page 28px. No display or "gothic" fonts. Readability comes first, because this is a reading exercise.
- **Narrator sprite style (common prompt core):** `small cute cartoon character, chibi proportions (head about 1/3 of body height), bust-to-knees framing, facing three-quarters toward the viewer, thick clean dark outlines, flat cel shading with one soft shadow tone, limited palette, simple readable face with large eyes and a clearly visible mouth, centered, plain flat light-grey background, no text, no logo`. Dark fantasy, but friendly. The family is the audience, so no gore and no horror faces.
- **Backdrop style (common prompt core):** `painterly dark-fantasy landscape, soft atmospheric perspective, muted values, low detail in the lower-left area where the narrator stands, wide 16:9, no characters, no text, no logo`. The backdrop sits behind a light card, so keep it low-contrast and not busy.
- **Negative prompt (all):** `text, letters, watermark, signature, logo, emblem, UI, frame, extra fingers, malformed hands, extra limbs, gore, blood, photorealistic, 3d render, busy background`.

---

## World 1: Elden Ring (`elden-ring`)

**Accent:** `#B8862B` (tarnished gold). Highlight tint: the accent at 18% over card.

### Lore bible

1. **The Lands Between:** the realm where the story takes place, ruled from the capital Leyndell under the golden Erdtree. [1][2]
2. **Queen Marika the Eternal:** the god-queen who held the Elden Ring. She shattered it, and that act began the age of chaos. [1][3]
3. **The Elden Ring and the Shattering:** the Ring embodies the order of the world (the Golden Order). Once it was broken, Marika's demigod children seized its fragments, the Great Runes, and went to war with one another. [1][4]
4. **The Erdtree and Grace:** the colossal golden tree of the Golden Order. Its "guidance of grace" calls the exiled Tarnished back. [1][2]
5. **The Tarnished:** warriors who had lost grace and been banished. After the Shattering they are called home to become Elden Lord. The player is one of them. [1]
6. **Godrick the Grafted:** the lord of Stormveil Castle who grafts the limbs of the defeated onto his own body. He is the first great obstacle. [5]
7. **Ranni the Witch:** a Carian princess who turns away from the Golden Order, takes her own path and follows the cold moon. [6]
8. **Radahn and Malenia at Caelid:** the general who held back the stars faces Malenia, Blade of Miquella. The Scarlet Rot she unleashes ruins the province of Caelid. [7][8]
9. **Raya Lucaria Academy:** the academy of sorcerers in Liurnia of the Lakes, a land of mists and sorcery. [2]
10. **Night of the Black Knives:** assassins kill a demigod (Godwyn) using stolen Rune of Death. It is the first death of a demigod and the first crack in the Order. [9]

### Narrator: Melina (alternate: Ranni the Witch)

- **Why Melina:** she is the Tarnished's guide, met at a Site of Grace, and she talks about the Erdtree and the Lands Between. That makes her a natural in-world storyteller for the Erdtree and Shattering passages.
- **Recognisable by:** a deep hood that frames the face, a long dusty brown-and-charcoal travelling cloak and dress, pale skin, one eye always closed (the other open and amber), a calm half-smile and a faint golden grace glow. Her silhouette is a slim, hooded, robed figure.
- **Voice:** game narrator, grave, French. Soft, solemn and slightly wistful, like someone keeping vigil at a grace. Pick the voice from the bake-off (owner's wife).
- **Sprite prompt (idle, mouth closed):** `[common core], chibi cartoon Melina from Elden Ring, a small hooded maiden, deep dark charcoal hood framing a pale gentle face, wisps of light hair at the brow, one eye closed and the other eye open with an amber iris, long dusty brown travelling cloak over a dark layered dress, hands softly clasped at the waist, faint golden glow particles drifting around her like small leaves of light, warm golden rim light, palette of charcoal, dusty brown, bone white and tarnished gold, mouth gently closed in a calm small smile`
- **Mouth frames (Qwen-Image-Edit, from the chosen base):** half = `change only the mouth: lips slightly parted, as if mid-word; keep the closed eye closed and everything else identical`; open = `change only the mouth: mouth open in a soft rounded "a" shape, small and cute; keep everything else identical`.
- **Keep out:** no ring-glyph or Erdtree emblem on the cloth, no text, no weapon, and no torrent/horse in frame.
- **Alternate: Ranni the Witch.** Use her if Melina's closed eye reads as an artefact at 96px, or if the owner prefers her. She is a Carian princess with pale blue skin, a tall wide-brimmed pointed witch hat, a white fur-collared cape over a dark blue gown, and faint doll-joint lines on the cheeks. Her palette is midnight blue, icy white and moonlight silver. Prompt: `[common core], chibi cartoon Ranni the Witch from Elden Ring, a small witch with pale blue skin, oversized tall pointed wide-brimmed dark blue witch hat, long silver-white hair, thick white fur collar cape over a dark midnight blue gown, faint thin doll-joint seam lines on the cheeks, cool moonlight rim light, small glowing pale blue moon motes, palette of midnight blue, icy white and silver, mouth gently closed in a calm small smile`. Keep her eyes open and both visible. Show two arms only (the extra pair reads as an artefact at chibi size).
- **Backdrop prompt:** `[backdrop core], vast golden-hour plains with ruined stone arches, a distant colossal glowing golden tree on the horizon, drifting golden leaves, hazy sky, palette of ochre, olive and soft gold`

## World 2: Dark Souls (`dark-souls`)

**Accent:** `#C2562A` (ember orange).

### Lore bible

1. **The Age of Ancients:** a grey world of fog, ruled by the everlasting dragons, before fire existed. [10]
2. **The First Flame and the Lord Souls:** fire appears, and with it disparity (heat and cold, light and dark). Gwyn, Nito, the Witch of Izalith and the Furtive Pygmy find Lord Souls in the flame. [10]
3. **The war against the dragons:** Gwyn's forces overthrow the dragons, helped by Seath the Scaleless's betrayal. The Age of Fire begins. [10][11]
4. **Gwyn, Lord of Sunlight:** as the Flame fades, he links himself to it to prolong the age. He burns out and becomes a shell of himself in the Kiln of the First Flame. [12]
5. **The Darksign and the Undead:** the curse of undeath marks humans. They come back after death and slowly go Hollow, losing their minds. [13]
6. **The Undead Asylum and the chosen Undead:** the hero escapes from the Asylum in the north to fulfil an old prophecy in Lordran. [10]
7. **Anor Londo:** Gwyn's city of the gods, still bathed in sunlight, though that light is an illusion kept up by Gwynevere's image. [14]
8. **Izalith and the Chaos Flame:** the Witch tries to create a new First Flame. She fails and gives birth to the Bed of Chaos and to demons. [15]
9. **Artorias and the Abyss:** the knight Artorias tries to stop the spreading darkness of the Abyss in Oolacile and is consumed by it. [16]
10. **The choice at the end:** link the Fire and prolong the Age of Fire, or let it die and begin an Age of Dark. [10][12]

### Narrator: the Fire Keeper (alternate: Kingseeker Frampt)

- **Why the Fire Keeper:** she tends the flame and speaks to the Undead about the fire and the Age of Fire, so she can tell the Darksign, First Flame and Gwyn passages with a gentle voice.
- **Recognisable by:** a smooth silver mask band that covers the eyes (the lower face and mouth stay visible, which suits lip sync), a long layered grey-blue hooded robe-dress with a soft feather-like shawl at the shoulders, a slim upright posture and hands folded calmly. Her mood is serene and kind.
- **Voice:** game narrator, grave, French. Low, hushed and kind, with long pauses, like the last voice at a dying fire.
- **Sprite prompt (idle, mouth closed):** `[common core], chibi cartoon Fire Keeper from Dark Souls, a small serene maiden, smooth silver mask band covering her eyes, pale face with a visible small calm mouth, long layered grey-blue hooded robe dress, soft dark feather-like shawl over the shoulders, hands folded at the waist, warm ember-orange glow lighting her from below as if beside a small fire, a few drifting ember sparks, palette of slate grey-blue, ash white and ember orange, mouth gently closed in a calm small smile`
- **Mouth frames:** as for Melina (half = lips slightly parted; open = soft rounded "a"). Keep the mask band identical in every frame.
- **Keep out:** no coiled sword or bonfire (the glow comes from off-frame), no skulls, no text, no logo.
- **Alternate: Kingseeker Frampt.** He is the primordial serpent who guides the Chosen Undead toward Gwyn's Lordvessel, which makes him a talkative, slightly comic lore-teller. Use him if the owner wants a less solemn Dark Souls voice. Recognisable by a long grey serpentine body, a broad head with a huge toothy grin, a wide flat nose, sleepy heavy-lidded eyes and long whiskers. For the family audience, make the teeth small, rounded and friendly. Prompt: `[common core], chibi cartoon Kingseeker Frampt from Dark Souls, a small friendly primordial serpent, long coiled pale grey body with a soft wrinkled texture, broad head with a wide grin of small rounded friendly teeth, wide flat nose, sleepy heavy-lidded kind eyes, two long thin whiskers, head tilted curiously, soft warm ember rim light, palette of pale stone grey, dusty beige and ember orange, mouth closed in a wide gentle smile`. Frame him bust-up (head and coil) so the face fills the sprite. Mouth frames: half = `jaw slightly dropped`; open = `jaw open in a round "a"`.
- **Backdrop prompt:** `[backdrop core], crumbling gothic stone ruins and a long bridge disappearing into ash-grey fog, a faint orange ember glow at the horizon, dead trees, palette of slate grey, umber and dim ember orange`

## World 3: Tainted Grail: The Fall of Avalon (`tainted-grail`)

**Accent:** `#4F8A6B` (menhir moss green). On a light card, use the accent for borders and buttons. Darken to `#3E6E55` for text-on-white if needed (AA).

### Lore bible

Source note: public lore write-ups for this game are thinner than for the other two. Copy-voice should verify each point against at least one source below before writing, and leave out anything that can't be confirmed.

1. **Avalon:** a cursed island of Celtic/Arthurian legend, cut off from the mainland, where the game takes place. [17][18]
2. **King Arthur's fall:** Arthur once led a brutal war against the Wyrdness. He is gone, and his reign ended centuries before the story. [18][19]
3. **The Wyrdness:** a corrupting magical mist and plague that twists land, beasts and people. [18][19]
4. **The Menhirs:** standing stones that held the Wyrdness back. As they fail, the dark spreads. [17][20]
5. **The Fore-Dwellers:** an ancient people/power tied to the island's distant past. Treat them carefully: the sources are uncertain, so keep claims general. [20]
6. **The hero:** a plague-stricken prisoner in an island asylum, freed by Caradoc and bound to a fragment of Arthur's soul, who then hunts the other fragments. [18][21][23]
7. **Camelot / Kamelot:** the ruined seat of Arthur's realm, now a place of decay and broken loyalties. [19][21]
8. **The Grail:** the sacred, corrupted relic of the title. The quest for it is central to the legend. [17][19]
9. **Factions and choices:** the endings depend on the hero's choices about Avalon's fate (see endings write-up). Summarise at the level of themes only. [22]

### Narrator: Archdruid Orrin (alternate: Caradoc)

- **Choice and reasoning:** the game has no bard or storyteller NPC that public sources confirm. Searches for one turned up nothing, and the "Sybil" guess is not a character in this game. Orrin is the best fit:
  - Wikipedia's plot summary names him **Archdruid Orrin**. He is the one who tells the player about the last piece of Arthur, his humanity, and he is one side of the main ending choice [23].
  - A quest guide says Orrin is the real mastermind behind the prison break. Caradoc is only his messenger. You find Orrin as a **ghost in his old tower** west of Cuanacht, where he leaves messages on each floor that reveal the truth about Arthur [24]. A spectral keeper of lore who tells the past in instalments is a storyteller in all but name.
  - A community post calls him Merlin's apprentice from the board game [25]. That is unofficial, so don't state it in copy.
  - Druids also fit the Celtic setting, where they keep the oral tradition, and the menhirs were Merlin's work [23]. So Orrin can tell the Avalon, Arthur and menhir passages from the inside.
- **Recognisable by** (verify against public reference pages, not screenshots fed to the model): an elderly druid with a long grey beard, a hooded earth-toned druid robe with Celtic knotwork, a gnarled wooden staff, and a translucent pale-green **ghostly glow**, because he appears as a spirit. Costume details for Orrin are thinly documented in text sources. Image-artist should match colours and silhouette to what the owner recognises, and the owner should confirm the base sprite before the mouth frames are made.
- **Voice:** game narrator, grave, French. Measured and earthy, an old teacher's voice with a hint of warning.
- **Sprite prompt (idle, mouth closed):** `[common core], chibi cartoon Archdruid Orrin from Tainted Grail, a small elderly druid spirit, long braided grey beard, kind wise eyes under bushy brows, hooded moss-green and peat-brown druid robe with a simple knotwork border, leather cord belt with small charms, gnarled wooden staff, the whole figure softly translucent at the edges with a pale green ghostly glow, faint mist at the feet, palette of moss green, peat brown, pale stone grey and spectral pale green, mouth gently closed in a small smile visible through the beard`
- **Mouth frames:** half = `lips slightly parted inside the beard`; open = `mouth open in a rounded "a", clearly visible in the beard`. Trim the moustache over the lips if the mouth doesn't read at 128px.
- **Keep out:** no Excalibur, no crown, no grail held by the narrator, no publisher or developer logo, no text.
- **Alternate: Caradoc.** He is the undying warrior who frees the player from the asylum, and he lived through Arthur's war and Merlin's experiments [23]. He works as a grimmer, first-hand witness voice. Prompt: `[common core], chibi cartoon Caradoc from Tainted Grail, a small weathered warrior, short dark hair and stubble, tired serious eyes, battered dark leather and mail armour with a worn travelling cloak in faded red-brown, a sword sheathed at the hip, subtle pale scars, overcast cool rim light with a faint green mist, palette of iron grey, faded red-brown and moss green, mouth closed in a stern small line`. His look is the least documented of the six, so the owner must confirm it before mouth frames.
- **Backdrop prompt:** `[backdrop core], misty moorland with a ring of tall ancient standing stones, faint sickly violet-green fog creeping between them, ruined castle silhouette far away, overcast sky, palette of moss green, slate and muted violet`

---

## Words to avoid (in copy and prompts)

- Any verbatim game quote or translated catchphrase.
- In prompts: "FromSoftware", "Miyazaki", "Questline", "Awaken Realms", "Elden Ring style", "Dark Souls style", "official art", "screenshot", "game render", any living artist name or voice/face actor. Character names are allowed only for the six narrators above, under the owner exception.
- Gore and horror wording for the family audience: "blood", "corpse", "rotting flesh", "gore". Use "fallen", "ruin", "decay" instead.
- Marketing hype in UI copy ("epic!", "legendary experience").

## Sources

1. Elden Ring Wiki (Fextralife), Lore: https://eldenring.wiki.fextralife.com/Lore
2. Elden Ring Wiki (Fextralife), Locations / The Lands Between: https://eldenring.wiki.fextralife.com/Locations
3. Fextralife, Queen Marika the Eternal: https://eldenring.wiki.fextralife.com/Queen+Marika+the+Eternal
4. Fextralife, Great Runes: https://eldenring.wiki.fextralife.com/Great+Runes
5. Fextralife, Godrick the Grafted: https://eldenring.wiki.fextralife.com/Godrick+the+Grafted
6. Fextralife, Ranni the Witch: https://eldenring.wiki.fextralife.com/Ranni+the+Witch
7. Fextralife, Starscourge Radahn: https://eldenring.wiki.fextralife.com/Starscourge+Radahn
8. Fextralife, Malenia Blade of Miquella: https://eldenring.wiki.fextralife.com/Malenia+Blade+of+Miquella
9. Fextralife, Night of the Black Knives: https://eldenring.wiki.fextralife.com/Night+of+the+Black+Knives
10. Dark Souls Wiki (Fextralife), Lore: https://darksouls.wiki.fextralife.com/Lore
11. Dark Souls Wiki (Fandom), Seath the Scaleless: https://darksouls.fandom.com/wiki/Seath_the_Scaleless
12. Dark Souls Wiki (Fandom), Gwyn, Lord of Cinder: https://darksouls.fandom.com/wiki/Gwyn,_Lord_of_Cinder
13. Dark Souls Wiki (Fandom), Hollow / Undead: https://darksouls.fandom.com/wiki/Undead
14. Dark Souls Wiki (Fandom), Anor Londo: https://darksouls.fandom.com/wiki/Anor_Londo
15. Dark Souls Wiki (Fandom), Witch of Izalith: https://darksouls.fandom.com/wiki/Witch_of_Izalith
16. Dark Souls Wiki (Fandom), Knight Artorias: https://darksouls.fandom.com/wiki/Knight_Artorias
17. Wikipedia mirror, Tainted Grail: The Fall of Avalon: https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/Tainted_Grail%3A_The_Fall_of_Avalon (prefer the live en.wikipedia.org article)
18. RPG Site review: https://www.rpgsite.net/review/17874-tainted-grail-the-fall-avalon-review
19. Slant Magazine review: https://slantmagazine.com/games/tainted-grail-the-fall-of-avalon-review
20. Steam discussion (lore notes, Conquest wiki pointer): https://steamcommunity.com/app/1466060/discussions/0/591758483838318330
21. Loot Level Chill review: https://lootlevelchill.com/reviews/tainted-grail-the-fall-of-avalon-review/
22. Broken Builds, endings guide: https://brokenbuilds.gg/tainted-grail/guides/endings-guide

23. Wikipedia, Tainted Grail: The Fall of Avalon (plot: Archdruid Orrin, Caradoc, Merlin's menhirs; fetched 2026-11-12): https://en.wikipedia.org/wiki/Tainted_Grail:_The_Fall_of_Avalon
24. Guide, where to find Orrin's old tower (Orrin as the prison-break mastermind, ghost messages): https://zestico.pages.dev/posts/where-to-find-orrin-old-tower-in-tainted-grail-the-fall-of-avalon
25. Steam discussion (community claim that Orrin is Merlin's apprentice in the board game; unofficial): https://steamcommunity.com/app/1199030/discussions/0/3191362948572835664
26. Sportskeeda, all endings explained (Orrin/Caradoc ending choices): https://www.sportskeeda.com/esports/tainted-grail-the-fall-avalon-all-endings-explained

Sources 1–16 are standard community wiki pages and were cited from known structure, not fetched this session. Copy-voice should open each one before relying on it. Sources 17–26 came from web searches on 2026-11-12 (23 was fetched and read; 24–26 are search snippets, so open them before relying on them).
