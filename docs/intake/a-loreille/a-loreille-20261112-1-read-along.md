---
id: a-loreille-20261112-1
project: a-loreille
type: feature
priority: P2
route: full
status: approved
flags: [games-ip, assets]
duplicate-of: none
---

## Original request

Source: feedback export (`fb-5ac65a39b57b`); date: 2026-11-12; submitter role: learner.

> I would like a complete new section called "Read Along" where you have paragraphs at a B1 and B2 level that are read aloud and I follow along reading and listening and then write what I think the dialog was about. It a easier version than the listening version we are working on but would help me learn words in context. Maybe make it lore derived from Elden Ring, Dark Souls, or Tainted Grail.

## Problem

The learner wants a gentler way to practise B1–B2 French than the listening drills: hear a passage, follow the text, then write what it was about. She asked for lore in the mood of Elden Ring / Dark Souls / Tainted Grail. Agreed design (docs/superpowers/specs/2026-11-12-language-app-integration-design.md in AIDevCompanyHQ): three worlds, one per game (Elden Ring, Dark Souls, Tainted Grail), with passages retelling each game's lore, with game-narrator-style French voices and a small talking cartoon narrator on screen. All audio and images are generated ahead of time on the studio PC and committed; nothing calls a model live from the site.
IP: owner decision 2026-11-12: personal/family use, never sold. Passages retell each game's lore (real names, places, characters, events) in our own French words, written from public lore summaries. Do not copy in-game text (item descriptions, dialogue) verbatim, and do not use ripped game audio, art or music. Narrator sprites are newly generated cartoon versions of real characters from each game (owner decision 2026-11-12).

## Acceptance criteria

- Voice bake-off: Kokoro, XTTS-v2, F5-TTS French, Chatterbox Multilingual, Fish Speech and an OpenAI control each read the same B1 and B2 sample; a Whisper WER check filters out unintelligible ones; the owner's wife picks 2–3 narrator voices per world. If no local voice wins, OpenAI voices are used (pre-baked, not live).
- Given a learner opens Read Along (new `readalong` view), they can pick one of 3 games and one of 12 passages (per world: 2 B1 + 2 B2).
- Given a passage plays, the full text is visible and the current sentence is highlighted; the world's narrator sprite's mouth moves with the audio loudness (Web Audio), idle when paused.
- Given playback ends, the learner writes a summary and it is graded by the existing `/api/comprehension` endpoint (no new AI service).
- Audio lives in `public/audio/read-along/`, images in `public/images/read-along/`; total added size stays reasonable (opus/webm or mp3 at speech bitrates).
- Loading/missing-audio states show a clear message and a way back; `npm run typecheck`, `npm test`, `npm run lint:baseline` pass.

## Team

Team: creative-director, copy-voice, image-artist, frontend-dev, qa-engineer, code-reviewer.

## Work order

### Milestone 1: Voice bake-off (creative, local GPU)

- copy-voice: write a B1 and B2 sample paragraph; render it with each candidate engine; run Whisper WER; output `docs/creative/read-along/voice-bakeoff.md` + sample clips. depends-on: none.
- creative-director: shortlist and package a listening page for the owner's wife. Checkpoint: OWNER GATE: wife picks 2–3 voices per world (or OpenAI fallback).

### Milestone 2: Worlds, passages and narrators (parallel)

- creative-director: lore bible per game (key characters, places, events, sourced from public lore write-ups) + narrator character briefs in each game's style (`docs/creative/read-along/brand.md`).
- copy-voice: 12 French passages (2 B1 + 2 B2 per game, retelling that game's lore in our own words) with English gloss, reviewed for level; then render audio with the chosen voices + sentence timings. depends-on: lore bible, Milestone 1.
- image-artist: per-world narrator sprites (ComfyUI Z-Image-Turbo, Qwen-Image-Edit for mouth frames closed/half/open, rembg) and a backdrop. parallel-with copy-voice.
- creative-director Mode B review of all assets (max 2 redo loops). Checkpoint: OWNER GATE: approve assets.

### Milestone 3: Read Along view

- frontend-dev: `readalong` view: world/passage picker, synced text highlight, loudness-driven sprite, summary box wired to `/api/comprehension`, empty/loading/error states. Keep changes out of `app/page.tsx` beyond a nav entry where possible.
- qa-engineer then code-reviewer over the milestone. PR labelled owner-review; the owner merges and publishes on chatgptsites.

## Start command

node tools/engine/engine.js start app-build --var workdir=C:/Users/goldg/LanguageLearningApp --var slug=read-along --var idea=docs/intake/a-loreille/a-loreille-20261112-1-read-along.md

## Open questions for the owner

- None blocking. Owner chose lore derived directly from the three games (personal use). My calls: web only (matches the current app), French only for the first release, transcript always visible with sentence highlight.
