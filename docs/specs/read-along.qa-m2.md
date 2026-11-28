# Read Along — QA Report: Milestone 2 (Round 3)

Scope: Milestone 2, "Listen and follow the text," including its two implementation tasks (3–4) and Try it validation only.
Re-check after round-2 rejection (findings F1, F2, N1, N2, N3, N4). Changed files since baseline: `app/read-along.tsx`, `app/use-read-along-audio.ts`, `content/read-along.fixture.ts`, `tests/read-along.test.mjs`.

## Prior findings disposition

| ID | Round-2 description | Status | Evidence |
| --- | --- | --- | --- |
| F1 | Automated gate (`npm run typecheck`, `npm test`) fails — 3 TS errors | **FIXED** | `npm run typecheck` exits 0 with no errors; `npm test` passes 182/182; `npm run lint:baseline` reports 0 new diagnostic groups. All three automated gates now pass cleanly. |
| F2 | No browser E2E coverage for Milestone 2 | **UNVERIFIED** | Milestone 2 does not request E2E flows (per design.md: source-level/static coverage only). No change expected; consistent with round-2. |
| N1 | `matchMedia("change")` handler typed as `MouseEvent` instead of `MediaQueryListEvent` | **FIXED** | `app/read-along.tsx:67` — handler is now `(e:MediaQueryListEvent)=>setReducedMotion(e.matches)`. Correct type. |
| N2 | `useMemo` imported but never used | **FIXED** | `app/read-along.tsx:2` — import line is now `import {useEffect,useRef,useState,type CSSProperties} from "react";`. `useMemo` removed. Lint baseline confirms 0 new groups. |
| N3 | `import.meta.env.DEV` — `env` not declared on `ImportMeta` | **FIXED** | Typecheck passes with no errors on `app/read-along.tsx:240` (`if(!import.meta.env.DEV)return`). The `scripts/worker-types.mjs` pipeline (run as `types:worker` before `tsc`) provides Vite env type declarations. |
| N4 | `Float32Array<ArrayBufferLike>` vs `Float32Array<ArrayBuffer>` mismatch | **FIXED** | `app/use-read-along-audio.ts:33` — ref typed `Float32Array<ArrayBuffer>`. Line 78-79: `new Float32Array(new ArrayBuffer(analyser.fftSize * Float32Array.BYTES_PER_ELEMENT))` creates the correct type. Typecheck confirms. |

## Acceptance criteria (Milestone 2 only)

| Criterion | Status | Evidence |
| --- | --- | --- |
| **AC2:** Selected passage shows complete French transcript, play/pause control, and world narrator when pre-baked audio is available. | **PASS** | `PassagePlayer` renders `<Transcript>` (always visible, all sentences), `<PlaybackControls>` (play/pause toggle, `disabled` while `"preparing"`), and `<Narrator>` (world backdrop + narrator image). Hook contract `{status, playing, timeMs, level, play, pause, retry}` matches design. Error state shows "This recording isn't available right now." with **Try again** / **Choose another passage**. Confirmed by source and `read-along.test.mjs` "M2: audio hook…", "M2: view renders error state…". |
| **AC3:** While playing, exactly the timed transcript sentence is highlighted; paused or ended playback has no active sentence. | **PASS** | `activeSentenceIndex(timeMs, sentences, playing)` returns `-1` when `playing=false`; `findIndex` of first sentence where `timeMs ∈ [startMs, endMs)` while playing. View passes `audioResult.playing` as third arg. Tests cover: boundary edges (1000ms → next sentence, 6000ms end → `-1`), pause → `-1`, sweep proving ≤1 active at any step, empty sentences → `-1`. Source: `aria-current` + `.read-along-transcript-active` wired. |
| **AC4:** Narrator mouth responds to audio loudness, returns to idle paused/finished, stays static under reduced motion. | **PASS** | `narratorFrame(level, hasMouth, reducedMotion, playing)` — returns `"idle"` when `!playing` or `reducedMotion` or `!hasMouth`; otherwise delegates to `mouthFrame(level, true, false)` with thresholds 0.055/0.16 → closed/half/open. View's `Narrator` component subscribes to `matchMedia("prefers-reduced-motion: reduce")` via `useEffect` (line 64-70), passes `audioResult.playing`. CSS `prefers-reduced-motion` disables transitions/animations. Unit tests in `read-along.test.mjs` cover all `narratorFrame` combinations. |

## Automated checks

| Check | Result | Summary |
| --- | --- | --- |
| Typecheck | **PASS** | `tsc --noEmit` exited 0, no errors. |
| Test suite | **PASS** | 182 passed, 0 failed, 0 skipped. All read-along unit tests green (13 read-along test blocks). |
| Baseline lint | **PASS** | 181 existing findings; **0 new diagnostic groups**. |

## E2E coverage

No E2E flow was added: Milestone 2 does not request E2E tests (design.md specifies source-level/static coverage only). Unit and static tests in `tests/read-along.test.mjs` cover all M2 behaviour including hook structure, state transitions, error recovery, transcript highlighting, narrator frames, and responsive CSS.

## Edge-case review

- **Bad-network recovery:** hook `"error"` state renders `role="alert"` with **Try again** (calls `audioResult.retry()`) and **Choose another passage** (calls `onBack`). Verified in source and test.
- **Empty / very-long summary, unauthorized, double submit:** belong to Milestone 3 (task 5), out of scope.
- **Dev fixture isolation:** fixture moved to `content/read-along.fixture.ts`, dynamically imported only behind `import.meta.env.DEV` guard. Test "M2: the development fixture is dynamically imported only behind the development guard" confirms.

VERDICT: PASS
