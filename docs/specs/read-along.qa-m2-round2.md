# Read Along — QA Report: Milestone 2 (Round 2)

Scope: Milestone 2, "Listen and follow the text," including its two implementation tasks (3–4) and Try it validation only.
Re-check after round-1 rejection. Previous finding IDs F1, F2.

## Prior findings disposition

| ID | Round-1 description | Status | Evidence |
| --- | --- | --- | --- |
| F1 | Automated gate (`npm run typecheck`, `npm test`) fails with `spawn EPERM` | **STILL FAILING** | `scripts/worker-types.mjs` now guards the wrangler spawn (that part is fixed), but `npm run typecheck` fails with 3 new TypeScript errors in the Milestone 2 source files: wrong event type annotation, unused `useMemo` import, and `Float32Array<ArrayBufferLike>` mismatch. The automated gate still cannot pass. |
| F2 | No browser E2E coverage for Milestone 2 | **UNVERIFIED** | Milestone 2 does not request E2E flows; coverage is source-level/static only. No change expected. |

## Acceptance criteria (Milestone 2 only)

| Criterion | Status | Evidence |
| --- | --- | --- |
| **AC2:** Selected passage shows complete French transcript, play/pause control, and world narrator when pre-baked audio is available. | **PASS** | `PassagePlayer` renders `<Transcript>` (always visible, all sentences), `<PlaybackControls>` (play/pause toggle, disabled while `"preparing"`), and `<Narrator>` (world backdrop + narrator image). The `useReadAlongAudio` hook contract `{status, playing, timeMs, level, play, pause, retry}` matches the design. Error state offers **Try again** / **Choose another passage**. Verified in source and by `tests/read-along.test.mjs` "M2: audio hook…", "M2: view renders error state…". |
| **AC3:** While playing, exactly the timed transcript sentence is highlighted; paused or ended playback has no active sentence. | **PASS** | `activeSentenceIndex(timeMs, sentences, playing)` returns `-1` when `playing=false` and `findIndex` of the first sentence where `timeMs ∈ [startMs, endMs)` while playing. The view passes `audioResult.playing` as the third argument. Tests in `read-along.test.mjs` cover boundary edges (1000 ms → next sentence, 6000 ms end-of-playback → `-1`), pause → `-1`, and a sweep proving at most one sentence active at any 100 ms step. Source checks confirm `aria-current` and `.read-along-transcript-active` wiring. |
| **AC4:** Narrator mouth responds to audio loudness, returns to idle paused/finished, and stays static under reduced motion. | **PASS** | `mouthFrame(rms, hasMouth, reducedMotion)` with thresholds 0.055 / 0.16 drives closed/half/open; returns `"idle"` when `!hasMouth` or `reducedMotion`. The view passes `reducedMotion || !playing` so pause/ended yields idle. `narratorFrame()` (pure helper added in round-1 review S7) is unit-tested for all combinations. CSS `prefers-reduced-motion` disables transitions/animations. Source confirms the `Narrator` component passes `audioResult.playing` and subscribes to `matchMedia("change")`. |

## Automated checks

| Check | Result | Summary |
| --- | --- | --- |
| Typecheck | **FAIL** | `tsc --noEmit` exited 2 with 3 errors (see below). |
| Test suite | **PASS** | 181 passed, 0 failed, 1 skipped (fixture dev-only test). All read-along unit tests green. |
| Baseline lint | **FAIL** | 1 new diagnostic group: `'useMemo'` defined but never used in `app/read-along.tsx`. |

### Typecheck failures (exact excerpts)

```
app/read-along.tsx(44,52): error TS2339: Property 'env' does not exist on type 'ImportMeta'.
app/read-along.tsx(65,32): error TS2769: No overload matches this call.
  Argument of type '(e: MouseEvent & { matches: boolean; }) => void' is not assignable to
  parameter of type '(this: MediaQueryList, ev: MediaQueryListEvent) => any'.
    Type 'MediaQueryListEvent' is not assignable to type 'MouseEvent & { matches: boolean; }'.
      Type 'MediaQueryListEvent' is missing the following properties from type 'MouseEvent':
      altKey, button, buttons, clientX, and 23 more.
app/use-read-along-audio.ts(80,41): error TS2345: Argument of type 'Float32Array<ArrayBufferLike>'
  is not assignable to parameter of type 'Float32Array<ArrayBuffer>'.
    Type 'ArrayBufferLike' is not assignable to type 'ArrayBuffer'.
```

### Lint baseline failure (exact excerpt)

```
["app/read-along.tsx","@typescript-eslint/no-unused-vars",2,"'useMemo' is defined but never used."]: 1 additional finding(s)
Lint debt: 182 existing findings; 1 new diagnostic groups.
```

## E2E coverage

No E2E flow was added: Milestone 2 does not request E2E tests, and its Team block is web/mobile-web only (no mobile-native platform). Source-level unit and static coverage in `tests/read-along.test.mjs` covers all M2 behaviour.

## Edge-case review

- **Bad-network recovery:** hook `"error"` state renders `role="alert"` with **Try again** (calls `audioResult.retry()`) and **Choose another passage** (calls `onBack`). Verified in source and test.
- **Empty / very-long summary input, unauthorized requests, double submit:** belong to Milestone 3 (task 5) and are out of this milestone's scope.

## New findings (round 2)

| # | Severity | Description |
| --- | --- | --- |
| N1 | **Medium** | `app/read-along.tsx:64` — the `matchMedia("change")` handler is typed as `(e: MouseEvent & { matches: boolean })` but receives a `MediaQueryListEvent`. Should be typed `MediaQueryListEvent`. |
| N2 | **Medium** | `app/read-along.tsx:2` — `useMemo` imported but never used (the N5 rework replaced `useMemo` with `useState` for the reduced-motion subscriber). |
| N3 | **Low** | `app/read-along.tsx:44` — `import.meta.env.DEV` is a Vite runtime property; `env` is not declared on `ImportMeta` in the TS environment. Needs a Vite type declaration or conditional compilation guard. |
| N4 | **Low** | `app/use-read-along-audio.ts:78` — `new Float32Array(analyser.fftSize)` creates `Float32Array<ArrayBufferLike>` but `getFloatTimeDomainData` expects `Float32Array<ArrayBuffer>`. This is a TS strictness issue; runtime works correctly. |

## Design conformance

- Folder layout, hook contract, and stateless behaviour match the design. No new route, storage, or progress write.
- Task 3: the fixture is now guarded by `import.meta.env.DEV` — it will not appear in production builds (B1 addressed). Source wiring and test assertions confirm the guard is present.
- Task 4: frame selection, idle on pause/end, and reduced-motion handling are correct. The S1 (AbortError), S2 (context cleanup), S3 (loadedmetadata), and S4 (focus restoration) fixes are in place.
- AC8 "preserves the learner's selection where possible": partially met (S4 focus-restore is wired; the passage id is tracked but focus restoration uses `selectedBtnRef` which may not fire reliably without a `key` on the button element).

VERDICT: FAIL
