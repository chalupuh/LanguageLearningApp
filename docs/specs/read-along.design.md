# Read Along — Design (Lite track)

Spec: `docs/specs/read-along.md` · Intake: `docs/intake/a-loreille/a-loreille-20261112-1-read-along.md`

```
Team: frontend-dev, qa-engineer, code-reviewer
Upstream (asset gate, not build roles): creative-director, copy-voice, image-artist — they deliver the 12 passages, audio, timings and narrator art
Not needed: mobile-dev (web/mobile-web only), backend-dev (no new route, no storage; reuses /api/comprehension), devops-engineer (static assets ship with the existing Sites publish)
```

## Stack
Same as the existing app (vinext/React 19 on a Cloudflare Worker, hand-written CSS). Nothing new is added, so no ADR. Building blocks: an `HTMLAudioElement` for playback, Web Audio `AnalyserNode` (through `createMediaElementSource`, same origin) for narrator loudness, and a `requestAnimationFrame` loop for sentence highlighting and mouth frames. The only network calls are static files and the existing `POST /api/comprehension`.

**Decisions on the spec's open questions:** Read Along stays **stateless** in the MVP. It does not change the progress blob, add journey events or XP, or create evidence records. Lore approval and voice choice belong to the upstream asset gate (owner and the owner's wife). The build does **not** wait for assets: it ships against the empty-catalogue state and fixture tests.

## Data model (static content, no DB)
`content/read-along.ts` holds the types and the catalogue. It is loaded with a dynamic `import()` so it stays out of the main bundle and the view has a real "Loading Read Along…" state.
- `ReadAlongWorld { id: "elden-ring"|"dark-souls"|"tainted-grail"; name; accent: string /* hex */; backdrop: string; narrator: NarratorArt; passages: ReadAlongPassage[] }`
- `NarratorArt { idle: string; mouth?: { closed: string; half: string; open: string }; alt: string }` (paths under `/images/read-along/<world>/`)
- `ReadAlongPassage { id; worldId; level: "B1"|"B2"; title; audio: string /* /audio/read-along/<world>/<id>.mp3|.webm */; durationMs; sentences: ReadAlongSentence[]; comprehensionPoints: string[]; gloss?: string }`
- `ReadAlongSentence { text: string; startMs: number; endMs: number }`. The transcript is the sentences joined together, so there is one source of truth.

Invariants, enforced by `lib/read-along.ts` `validateCatalogue()` and the tests: 3 worlds, 2 B1 + 2 B2 per world, sentence timings that are sorted, don't overlap and stay within `durationMs`, unique ids, and every referenced file existing under `public/`.

**API use (existing route, no changes):** `POST /api/comprehension` with `{ summary, passage: fullText, level, language: "fr", comprehensionPoints }` returns `{ score, understood[], missed[], misconception, listening_target, hint }`. Auth and the 60/hour quota come from the existing guards. The client shows the response fields as they are.

## Folder layout (owner: frontend-dev for all)
- `content/read-along.ts`: types and the catalogue (empty `worlds: []` until assets land)
- `lib/read-along.ts`: pure logic: `validateCatalogue`, `activeSentenceIndex(timeMs, sentences, playing)` (returns `-1` when paused or ended), `mouthFrame(rms, hasMouth, reducedMotion)`, `isSubmittableSummary(text)`
- `app/read-along.tsx` and `app/read-along.css`: selection screen, player, narrator and summary in one view component
- `app/use-read-along-audio.ts`: wraps the audio element, analyser and rAF loop, and exposes `{status, playing, timeMs, level, play, pause, retry}`
- `app/page.tsx` (small exact-substring edits only): add `"readalong"` to the view union, the hash whitelist, the French `navigation` array and the label map (both copies), and the render chain. `app/mobile-navigation.tsx` gets the entry in the More sheet. `app/first-time-tutorial.tsx` `Destination` stays untouched unless the tests require it.
- `public/audio/read-along/<world>/`, `public/images/read-along/<world>/`: assets
- `tests/read-along.test.mjs`: logic, catalogue invariants, file existence, source regexes (view wiring, no `fetch` to openai, reduced-motion branch)

## Milestone 1: Read Along opens and lists worlds
1. **[frontend]** Content types, `lib/read-along.ts` pure functions, and `tests/read-along.test.mjs` with inline fixtures (timing edges, paused → -1, whitespace summary, reduced-motion → idle). Depends on nothing.
2. **[frontend]** `readalong` view shell, wired into `page.tsx` (4 places, French only), the desktop nav and the mobile More sheet. Also: catalogue dynamic import with loading, empty ("Read Along is being prepared…") and error (**Try again** / **Back to Today**) states, the page intro copy, and world cards with B1/B2 passage groups. Update any nav-regex tests. Depends on 1.

## Milestone 2: Listen and follow the text
3. **[frontend]** Passage player: `use-read-along-audio`, Play/Pause passage, a transcript that is always visible with exactly one highlighted sentence (`aria-current`) while playing and none when paused or ended, "Preparing audio…" with disabled controls, and an audio error state (**Try again** / **Choose another passage**, selection kept). For development, use a temporary local fixture passage. Do not commit it to the catalogue. Depends on 2.
4. **[frontend]** Narrator: the analyser's RMS picks a closed/half/open frame and returns to idle when paused or ended. Static idle under `prefers-reduced-motion` or when no mouth frames exist. The world accent and backdrop are applied through a CSS custom property. Depends on 3.

## Milestone 3: Summarise, then ship the twelve passages
5. **[frontend]** Summary: labelled textarea, the prompt "Write a short summary in English or French.", **Check my summary** enabled after playback ends, inline guidance on empty submit with no request sent, a "Checking your understanding…" state, a failure message that keeps the text, and rendering of the feedback fields. Phone pass at ≤850/≤520px with no horizontal scroll. Depends on 3.
6. **[frontend]** Content drop, **after the upstream OWNER GATE**: add the 12 passages, timings and asset paths to the catalogue, extend the tests to pin 3 worlds / 12 passages and check that the files exist, and append a `content/releases.ts` entry. **Assets are ready (owner approved narrators 2026-11-12):** source data is `docs/creative/read-along/catalogue.json` (12 passages with sentence timings, 3 worlds). Shape change: each world has `narrators[]` (two per world: melina/ranni, fire-keeper/frampt, orrin/caradoc) and each passage has `narratorId`, so update the types: `ReadAlongWorld.narrators: NarratorArt[]` with an `id`, and the player shows the passage's narrator. Audio is in `public/audio/read-along/<world>/<id>.mp3`, sprites are `public/images/read-along/<world>/<character>-{idle,closed,half,open}.webp`, backdrops are `backdrop.webp` and `backdrop-phone.webp` (use the phone one at ≤520px). Do not commit `assets/read-along/` work folders (`_work`, `_base`, `_mouth`, `_fix`, `candidates`, `backdrops`); add them to .gitignore. Then qa-engineer (Playwright-style manual pass on desktop and phone) and code-reviewer. The PR is labelled owner-review. Depends on 1, 4, 5.

## Risks & trade-offs
- **Assets are the critical path.** Voice bake-off, lore writing and sprites run upstream. Tasks 1–5 don't wait for them, so the feature ships "dark" (empty catalogue) until task 6.
- **Timing accuracy:** the sentence timings come from the audio pipeline (for example Whisper alignment). If they are wrong, highlighting is wrong. The validator checks shape but not truth, so QA listens to every passage.
- **Web Audio on iOS Safari:** the `AudioContext` must be created or resumed inside the play gesture. If the analyser fails, fall back to a static narrator so playback is never blocked.
- **Size:** use mono speech-bitrate audio (about 48–64 kbps). Aim for ≤ about 1 MB per passage and ≤ about 15 MB in total. Use WebP sprites.
- **Shared AI quota:** summaries count toward the 60/hour limit. The existing 429 message is acceptable.
- **`page.tsx` merge hotspot:** keep edits minimal and check `docs/next-sprint-checkpoint.md` for Codex work before starting task 2.
- **IP:** text is our own French retellings and art is our own cartoon versions, with no game text, audio or art (owner decision 2026-11-12, personal use). Code review checks for any quoted in-game strings.
