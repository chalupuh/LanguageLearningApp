# Read Along — Code Review: Milestone 2 ("Listen and follow the text")

**Reviewer:** code-reviewer · **Date:** 2026-11-12 · **Track:** Lite (one review per milestone)
**Scope:** commit `7fad30a` (M2: `app/use-read-along-audio.ts`, `app/read-along.tsx`, `app/read-along.css`, `tests/read-along.test.mjs`, `.gitignore`) plus the uncommitted working-tree change to `tests/read-along.test.mjs`.
**Against:** `docs/specs/read-along.design.md` tasks 3–4 and `docs/specs/read-along.md`.

## Checks run
| Check | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm test` | PASS, 173/173 |
| `npm run lint:baseline` | **FAIL**: 1 new group, `tests/read-along.test.mjs` `'threeSentences' is assigned a value but never used` (from the uncommitted working-tree edit; committed HEAD does not contain it) |

## What's good
- The hook follows the design contract `{status, playing, timeMs, level, play, pause, retry}`. The `AudioContext` and `createMediaElementSource` are created inside the play gesture, which is right for iOS. When Web Audio is unavailable, playback still works (`try/catch` → no analyser → static narrator).
- `activeSentenceIndex(..., playing)` and `mouthFrame` come from `lib/`, so paused or ended playback shows no `aria-current` sentence, and paused, ended or reduced-motion playback shows the idle narrator.
- Listener cleanup is correct, and `pause` vs `ended` are told apart properly (`audio.ended` is checked in `onPause`).
- The Preparing (disabled Play + `role="status"`) and error (`role="alert"`, **Try again** / **Choose another passage**) states use the spec copy exactly.
- Security: no `fetch`, no AI calls, no secrets, no user input reaches the DOM. All URLs come from static authored content. The fixture text is original prose, with no in-game quotations (IP check OK).

## Findings

### Blocker

**B1. The development fixture ships to every French learner in production.** `app/read-along.tsx:11-25`, `:197-209`, `:256-292`
- Design task 3 says to use a *temporary local* fixture and not commit it. It isn't in `content/read-along.ts`, but it is hard-coded into the view and always rendered. The feature was supposed to ship dark (empty state only, until task 6). Instead, the live `#readalong` view now shows a "Development Fixture" card with a "Dev Fixture — L'aube du monde" passage under the "being prepared" message.
- It points at `/audio/read-along/elden-ring/er-b1-erdtree.mp3`, which is **untracked**, so production learners who click it go straight to "This recording isn't available right now." Once task 6 commits the real file, the fixture will play the real narration under unrelated fixture text and timings (`durationMs:12000`), so highlighting will be wrong.
- The test assertion `assert.match(view,/FIXTURE_PASSAGE/)` pins the fixture in place.
- **Fix:** move the fixture behind a build-time dev guard so it is tree-shaken from production, e.g. `const devFixtures = import.meta.env.DEV ? [{passage: FIXTURE_PASSAGE, world: FIXTURE_WORLD}] : [];`. Better: put it in a `content/read-along.fixture.ts` that is only dynamically imported when `import.meta.env.DEV`. Replace the test assertion with one that proves the gate (e.g. `assert.match(view,/import\.meta\.env\.DEV/)`), and ideally add a check that the production build output does not contain `Development Fixture`.

**B2. The required pre-commit check `npm run lint:baseline` fails.** `tests/read-along.test.mjs:11-12` (uncommitted)
- `threeSentences` is declared but never used. AGENTS.md requires typecheck, test and lint:baseline before any commit.
- **Fix:** either use it, e.g. assert `activeSentenceIndex` returns 0 at 999 ms, 1 at 1000 ms, 2 at 5999 ms, -1 at 6000 ms, and -1 at 2000 ms with `playing=false`, or delete the two lines.

### Should fix

**S1. Pausing quickly after Play, or blocked autoplay, flips the player into the "recording isn't available" error state.** `app/use-read-along-audio.ts:125-131`
- `audio.play()` rejects with `AbortError` when `pause()` (or `load()`, or unmount) interrupts it, and with `NotAllowedError` when there was no gesture. Both go to `setStatus("error")`, so a learner who double-taps Play/Pause sees a false "unavailable" error.
- **Fix:** in the catch, ignore `AbortError`, map `NotAllowedError` to `"idle"`, and only set `"error"` for anything else. Leave genuine load failures to the `error` event.

**S2. The `AudioContext` is never closed and is bound to one element only.** `app/use-read-along-audio.ts:88-97`, `:108-121`
- Each time a passage is opened and played, the code creates an `AudioContext` and never closes it. The effect cleanup does not reset `contextRef`/`analyserRef`. If `audioSrc` changes during one mount, the old context stays wired to the old element, the new element bypasses the analyser, and the narrator reads stale RMS.
- **Fix:** in the effect cleanup: `void contextRef.current?.close(); contextRef.current = null; analyserRef.current = null;`.

**S3. On iOS Safari the Play button may stay disabled, because readiness is gated only on `canplay`.** `app/use-read-along-audio.ts:48`, `app/read-along.tsx:161`
- iOS often ignores `preload="auto"` and won't fetch media data before a user gesture, so `canplay` may not fire until Play is pressed. That would leave learners stuck on "Preparing audio…" (the design's explicit iOS risk).
- **Fix:** also treat `loadedmetadata` as ready (register `onCanPlay` for it too), or enable Play once `readyState >= HAVE_METADATA`. Add this to the M3 phone QA pass on a real iPhone.

**S4. Focus is lost when entering and leaving the player.** `app/read-along.tsx:208-219`, `:236-243`
- The passage button the learner activated unmounts on select, and the player's Back button unmounts on back, so keyboard and screen-reader focus drops to `<body>`. The page.tsx heading-focus effect only runs on *view* changes, not on this internal browse/play switch.
- **Fix:** focus the player `<h2>` (with `tabIndex={-1}`, via a ref) on mount. On back, remember the selected passage id and focus its `.read-along-passage-btn`. This also helps meet the spec's "preserve the learner's selection where possible" (AC8).

**S5. The fixture-card JSX is duplicated verbatim.** `app/read-along.tsx:256-273` and `:276-293`
- The same 18-line "Development Fixture" article appears in both branches, and it is filtered three times with `id.startsWith("fixture")`.
- **Fix:** once B1 is fixed, render the dev fixtures once above the empty/worlds switch, and drop `allPassages`.

**S6. The `.gitignore` widening was committed without the deliberate decision M1 asked for.** `.gitignore:47`
- `/docs/creative/` hides *all* Creative Studio docs, including `docs/creative/read-along/catalogue.json`, which design task 6 names as the source of truth. The M1 review (S1) asked that this be settled on purpose. It went into an M2 feature commit as an unrelated line.
- **Fix:** restore the narrow rule (`/docs/creative/read-along/bakeoff/clips/`), or record the owner's confirmation in the design doc.

**S7. Tests only regex the source and pin implementation details, not behaviour.** `tests/read-along.test.mjs:37-73`
- Regexes like `/reducedMotion\|\|!playing/`, `/status.*playing.*timeMs.*level/` and `/disabled/` (which matches any occurrence) pass even if the state machine is broken, and they break on harmless refactors. Nothing tests that paused/ended playback gives an idle narrator when mouth frames exist, or how play rejections are classified (S1).
- **Fix:** move these decisions into `lib/read-along.ts` (e.g. `narratorFrame(rms, hasMouth, reducedMotion, playing)` and `playErrorStatus(name)`) and unit-test them. Keep source regexes only for wiring (hook import, `aria-current`, the dev guard).

### Nit
- **N1.** `app/read-along.tsx:55`: `role="log"` is a live region for appended content, so it is wrong for a static transcript. Use a plain `<div>` or `<section aria-label="Transcript">`.
- **N2.** `app/read-along.tsx:115`: the visible text "← Back" has the accessible name "Choose another passage" (WCAG 2.5.3 label-in-name), and it duplicates the error-state button's name. Make the visible text "← Choose another passage", or drop the `aria-label`.
- **N3.** `app/read-along.tsx:138-142`: the progressbar exposes raw milliseconds. Add `aria-valuemin={0}` and an `aria-valuetext` such as "0:04 of 0:12".
- **N4.** `app/read-along.tsx:127`: quote the backdrop URL (`url(${JSON.stringify(world.backdrop)})`) so paths with spaces or parentheses can't break the declaration. It's static content, so the risk is low.
- **N5.** `app/read-along.tsx:35-38`: reduced motion is read once in `useMemo`. Subscribe to `matchMedia(...).addEventListener("change", …)` so a mid-session preference change is respected.
- **N6.** `app/use-read-along-audio.ts:73`: a new `Float32Array(2048)` is allocated every animation frame. Allocate it once in a ref. Consider skipping `setLevel` when the mouth-frame bucket hasn't changed, to avoid re-rendering the whole player at 60 fps.
- **N7.** `app/read-along.css:41`: a global `.sr-only` is defined in a feature stylesheet. Reuse a global utility if one exists, or scope it as `.read-along-view .sr-only`.
- **N8.** `app/read-along.tsx:199-203`: the fixture world uses `accent:"var(--muted)"`, but the design specifies a hex accent. This goes away with B1.
- **N9.** The fixture world has no `mouth` frames, so the closed/half/open path (task 4's main behaviour) has never been exercised end-to-end. Give the dev-only fixture mouth frames so QA can check the mouth animation before task 6.

## Design conformance
- Folder layout and hook contract match the design. There is no new route, storage or progress write, as the stateless decision requires.
- Task 3: the fixture is committed and visible to learners, which the design forbids (B1).
- Task 4: frame selection, idle on pause/end, and reduced-motion handling are correct in logic. The accent and backdrop go through CSS custom properties. Mouth frames are not exercised (N9).
- AC8 "preserves the learner's selection where possible": only partly met (S4).

## Verdict
The core player and hook are close to right. However, the dev fixture leaks into the production "ship dark" view and leads learners to a guaranteed error (B1), and the required lint gate currently fails (B2). Fix B1 and B2, and preferably S1–S4 because they affect real learners (false error state, possible iOS dead end, lost focus), then re-review.

REQUEST CHANGES
