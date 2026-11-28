# Read Along: asset list

Brief: `docs/creative/read-along/brand.md` (ground rules, lore bible, narrators, palettes). Catalogue shape: `docs/specs/read-along.design.md` (`ReadAlongWorld`, `NarratorArt`, `ReadAlongPassage`).

Order: copy-voice writes the passages, then gets level review, then renders audio with the bake-off voices. image-artist works in parallel. Creative-director runs the Mode B review (`review.md`, max 2 redo loops), then the OWNER GATE.

## A. Passages (owner: copy-voice)

The same rules apply to all 12:
- Retell in our own French words from the lore bible. **No verbatim or translated in-game text.**
- B1: about 90–130 words, 6–9 sentences, mostly present / passé composé / imparfait, concrete vocabulary, one idea per sentence.
- B2: about 130–180 words, 7–10 sentences, adds passé simple (narrative register, matching the narrator tone), subjunctive, relative clauses (dont, lequel), and abstract nouns.
- Each passage ships with: `id`, `title` (FR), `level`, sentence list (one sentence per `ReadAlongSentence`), English `gloss`, and 3–5 `comprehensionPoints` (EN, short, checkable).
- Keep sentences under about 25 words so highlighting is readable and the timings stay clean.
- Narrated in the third person by the world's narrator ("On raconte que…" framing is welcome).
- Acceptance: word count in range; level checked (a CEFR self-check plus one pass by a second reader); no sentence matches a known in-game line; every name/fact traces to a lore-bible item.

| id | World | Level | Topic | Key vocabulary (target) |
|---|---|---|---|---|
| `er-b1-erdtree` | Elden Ring | B1 | The Lands Between and the golden Erdtree; grace calls the Tarnished home | l'arbre, la lumière, l'exil, revenir, guider, la grâce, le royaume |
| `er-b1-godrick` | Elden Ring | B1 | Godrick at Stormveil: the lord who grafts the strength of others onto himself | le château, le seigneur, voler, la force, faible, avoir peur, le pont |
| `er-b2-shattering` | Elden Ring | B2 | Marika shatters the Elden Ring; the demigods fight over the Great Runes | briser, l'éclat, la guerre, s'emparer de, l'héritier, l'ordre, bien que + subj. |
| `er-b2-caelid` | Elden Ring | B2 | Radahn and Malenia's battle; the Scarlet Rot ruins Caelid | la bataille, la pourriture, se répandre, les étoiles, la fleur, dévaster, passé simple |
| `ds-b1-asylum` | Dark Souls | B1 | The Darksign: an Undead escapes the Asylum and sets out for Lordran | la malédiction, la prison, mourir, se réveiller, le voyage, le feu, oublier |
| `ds-b1-anorlondo` | Dark Souls | B1 | Anor Londo, the city of the gods, and its sunlight that is not what it seems | la cité, le soleil, briller, vide, les dieux, en réalité, le mensonge |
| `ds-b2-firstflame` | Dark Souls | B2 | The Age of Ancients, the First Flame, the Lord Souls and the fall of the dragons | la flamme, l'âme, la disparité, trahir, l'écaille, naître, il fallut que + subj. |
| `ds-b2-gwyn` | Dark Souls | B2 | Gwyn links the Fire, then the final choice between Fire and Dark | s'éteindre, se sacrifier, prolonger, la cendre, l'âge, le choix, à moins que |
| `tg-b1-avalon` | Tainted Grail | B1 | Avalon: a cursed island, the Wyrdness mist and the standing stones | l'île, la brume, la pierre, protéger, malade, la terre, se perdre |
| `tg-b1-prisoner` | Tainted Grail | B1 | The hero wakes as a prisoner and hears a voice inside | le cachot, se réveiller, la voix, chercher, s'enfuir, étrange, la clé |
| `tg-b2-arthur` | Tainted Grail | B2 | Arthur's war against the Wyrdness and his fall, centuries ago | le roi, la tyrannie, le siècle, la chute, combattre, la légende, quoique + subj. |
| `tg-b2-menhirs` | Tainted Grail | B2 | The menhirs fail, Camelot decays and the quest for the Grail | s'effondrer, la décadence, la quête, le Graal, corrompu, la loyauté, dont |

## B. Audio (owner: copy-voice, after the Milestone 1 voice gate)

| Asset | Path | Format | Acceptance |
|---|---|---|---|
| 12 narrations | `public/audio/read-along/<world>/<id>.mp3` (or `.webm` opus) | mono, 48–64 kbps, 24 kHz+, -16 LUFS ±1, ≤ about 1 MB each, ≤ about 15 MB total | Voice is the one the owner's wife picked for that world; Whisper WER ≤ 10% against the text; no clipping or artefacts; 300–500 ms of silence at the head and tail |
| Sentence timings | in the catalogue entry (`startMs`/`endMs`) | integers in ms | Sorted, no overlap, within `durationMs`; from Whisper/forced alignment, then spot-checked by ear |

## C. Images (owner: image-artist)

All files go in `public/images/read-along/<world>/`, where world is one of `elden-ring`, `dark-souls`, `tainted-grail`.

| File (per world) | Size / format | Notes |
|---|---|---|
| `narrator-idle.webp` | 512×512, WebP with alpha (lossless or q90), ≤ 120 KB | Base pose, mouth gently closed, eyes open. This is also the reduced-motion and static fallback. |
| `narrator-mouth-closed.webp` | 512×512, WebP alpha | Same as idle, pixel-aligned. Can be a duplicate of idle if they are identical. |
| `narrator-mouth-half.webp` | 512×512, WebP alpha | Only the mouth changes, half open. |
| `narrator-mouth-open.webp` | 512×512, WebP alpha | Only the mouth changes, open (vowel "a"). |
| `backdrop.webp` | 1600×900, WebP q80, ≤ 250 KB (plus `backdrop-800.webp` 800×450 for phones) | No characters or text; low contrast; quiet lower-left area. |

That makes 15 core files plus 3 phone backdrops. `NarratorArt.alt` text (FR+EN) comes from copy-voice, for example "Melina, une jeune femme encapuchonnée, en version miniature".

**Narrators (owner exception, see brand.md ground rules):** one shipped narrator per world, each a chibi version of a real game character:

| World | Primary | Alternate |
|---|---|---|
| elden-ring | Melina | Ranni the Witch |
| dark-souls | the Fire Keeper | Kingseeker Frampt |
| tainted-grail | Archdruid Orrin | Caradoc |

Image-artist generates base-sprite candidates (idle, mouth closed) for **both** primary and alternate in each world. The owner picks one per world before any mouth frames are made. Only the picked character gets the four sprite files above. Candidates stay in `assets/read-along/<world>/candidates/` and do not ship.

### ComfyUI pipeline notes (local GPU, run one job at a time)

0. **Text-to-image only.** No game screenshots, official renders or fan art go in as inputs. That rules out img2img, IP-Adapter and ControlNet references. Image edits (step 2) only ever start from our own generated base.
1. **Base sprite with Z-Image-Turbo.** 1024×1024, the character's idle sprite prompt from brand.md plus the common core and the negative prompt, few-step turbo settings per the model card (about 8 steps, low CFG). Generate 6–8 seeds per world and pick one. Record the seed and the full prompt in `assets/read-along/prompts.md`. Mouth must be clearly visible and the face front-lit.
2. **Mouth frames with Qwen-Image-Edit**, from the chosen base. Use the per-character mouth-frame prompts in brand.md (closed = the base; half; open as if saying "a"), always adding "keep everything else identical". Masks (Fire Keeper), closed eyes (Melina) and beards (Orrin) must not change between frames. Then check alignment: overlay the frames at 50%; anything except the mouth must not move. If the edit drifts, composite only the mouth region back onto the base (mask the head area) so the frames are pixel-identical apart from the mouth.
3. **Background removal with rembg** (isnet-general-use or birefnet). Clean alpha on the outline, no grey halo, and no holes in glows, ghostly translucency (Orrin) or the hat brim (Ranni). Apply the same alpha mask to all four frames so the edges don't flicker.
4. **Downscale** to 512×512 (Lanczos) and **export WebP** with alpha. The backdrop goes straight from Z-Image-Turbo at 1600×896, then is cropped or padded to 900, upscaled if needed, and exported.
5. Masters (PNG) go in `assets/read-along/<world>/` (not shipped). Only the WebP files go in `public/`.

### Acceptance (Mode B review checks)
- On-brand: the palette and accent match brand.md, the friendly chibi read comes across, and the world's mood is recognisable.
- **Owner exception compliance:** the narrator is recognisably the chosen character from costume, colours and silhouette, and reads as a small cute chibi rather than a realistic render. It was generated from text only (the seed and prompt in `prompts.md` show no image inputs besides our own base). No game logo, glyph, sigil or wordmark, no text, and no traced or copied game art. Applies to Read Along in À l'Oreille only.
- No artefacts: hands (count the fingers), eyes, mask band, hat, staff and serpent-coil geometry; no garbled pseudo-text anywhere.
- Mouth frames: pixel-aligned (no jitter when cycled at 10 fps), clearly distinct at 128px display size.
- Legible at real size: the sprite reads at 96–160px on phone, and the backdrop does not lower transcript contrast (the text sits on the card, but check the edges).
- Exact dimensions, alpha present, file-size budgets met.

## D. Not needed for this feature
No app icon, store screenshots, promo video or onboarding art. Read Along is a section inside the existing app.

## Owner picks (2026-11-12)

All six characters narrate; per world each narrator reads one B1 and one B2 passage.

| World | Narrator (candidate) | Voice | Fixes |
|---|---|---|---|
| Elden Ring | Melina 3 | Kokoro ff_siwis (female) | add signature closed eye; pink hair (owner note "pink hard", read as pink hair) |
| Elden Ring | Ranni 2 | Kokoro ff_siwis (female) | none |
| Dark Souls | Fire Keeper 2 | Kokoro ff_siwis (female) | remove campfire |
| Dark Souls | Frampt 2 | Chatterbox Damien (male) | none |
| Tainted Grail | Orrin 1 | Chatterbox Damien (male) | none |
| Tainted Grail | Caradoc 2 | Chatterbox Damien (male) | none |
