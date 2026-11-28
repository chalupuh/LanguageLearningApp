# Read Along — Code Review: Milestone 2 ("Listen and follow the text"), round 2

**Reviewer:** code-reviewer · **Date:** 2026-11-12 · **Track:** Lite (one review per milestone)
**Scope:** `git diff 7fad30a` (round-1 rejection baseline) → HEAD `94d2ef5`, plus the uncommitted working-tree changes to `app/use-read-along-audio.ts` and `docs/specs/read-along.qa-m2.md`. Commits reviewed: `dcc0c93`, `41661fc`, `8cb3aa8`, `94d2ef5`.
**Against:** `docs/specs/read-along.design.md` tasks 3–4, `docs/specs/read-along.md`, prior report `read-along.review-m2-round1.md`.

## Checks run (this machine, working tree)
| Check | Result |
| --- | --- |
| `npm run typecheck` | PASS. It only passes because an untracked, git-ignored `worker-configuration.d.ts` exists locally (see NB2). |
| `npm run build` | PASS |
| `npm test` | PASS, 182/182. Run right after the build above. `npm test` no longer builds on its own (see NB1). |
| `npm run lint:baseline` | PASS, 0 new diagnostic groups |
| Prod bundle grep `dist/` for `fixture-dev-01`, `L'aube du monde`, `read-along.fixture` | No matches. The fixture module is tree-shaken out. |
| Prod bundle grep for `Development Fixture` | 2 matches (unreachable JSX heading only, N-new-1) |

## Prior findings: status

| ID | Status | Evidence |
| --- | --- | --- |
| B1 | **FIXED** | Fixture moved to `content/read-along.fixture.ts`. It is loaded only through `if(!import.meta.env.DEV)return; import("../content/read-along.fixture")` (`app/read-along.tsx:239-246`). The production build contains no fixture data or module. `content/read-along.ts:34` is still `worlds=[]`, so the view ships dark. Test `tests/read-along.test.mjs:210-214` pins the guard. A leftover commented-out copy remains (S-new-1). |
| B2 | **FIXED** | `threeSentences` is now used (`tests/read-along.test.mjs:107-139`). `lint:baseline` reports 0 new groups. |
| S1 | **FIXED** | `.catch(e => setStatus(playErrorStatus(e.name)))` (`app/use-read-along-audio.ts:146-150`). `lib/read-along.ts` `playErrorStatus` maps AbortError/NotAllowedError to `idle` and everything else to `error`, and it is unit-tested (`tests/read-along.test.mjs:37-43`). |
| S2 | **FIXED** | Effect cleanup closes the context and nulls `contextRef`, `analyserRef` and `samplesRef` (`app/use-read-along-audio.ts:107-111`). |
| S3 | **FIXED** (code); device check UNVERIFIED | A `loadedmetadata` listener also moves `preparing` to `idle` (`app/use-read-along-audio.ts:53,91,102`). A real-iPhone check stays on the M3 phone QA pass, because iOS may also hold back metadata until a gesture. |
| S4 | **STILL FAILING** | Heading focus on mount is fixed (`app/read-along.tsx:146-147,158`). Focus restore on Back is not: `selectedBtnRef` is created (`:225`) and focused (`:253`), but it is never attached as `ref=` to any `.read-along-passage-btn` (`:316`, `:335`). `selectedBtnRef.current` is always `null`, so focus still drops to `<body>` after "Choose another passage". |
| S5 | **FIXED** | The fixture card renders once (`app/read-along.tsx:309-324`). `allPassages` and the `startsWith("fixture")` filters are gone. |
| S6 | **FIXED** | `.gitignore:47` is back to the narrow `/docs/creative/read-along/bakeoff/clips/`. `docs/creative/read-along/catalogue.json` and the related docs are now tracked, which matches design task 6. |
| S7 | **FIXED** | Added `narratorFrame` and `playErrorStatus` to `lib/read-along.ts:37-47`, with behavioural tests (`tests/read-along.test.mjs:21-43`), plus boundary tests for `activeSentenceIndex` and `mouthFrame`. Many source regexes remain, but the decision logic is now unit-tested. |
| N1 | **FIXED** | `<section aria-label="Transcript">` replaces `role="log"` (`app/read-along.tsx:88`). |
| N2 | **FIXED** | Visible text is "Choose another passage" and there is no conflicting `aria-label` (`app/read-along.tsx:152-154`). |
| N3 | **FIXED** | `aria-valuemin={0}` and `aria-valuetext="m:ss of m:ss"` added (`app/read-along.tsx:176-181`). |
| N4 | **FIXED** | Backdrop URL is JSON-quoted (`app/read-along.tsx:164`). |
| N5 | **FIXED** | `matchMedia` change listener with cleanup (`app/read-along.tsx:60-70`). |
| N6 | **FIXED** | Sample buffer is allocated once in `samplesRef` (`app/use-read-along-audio.ts:33,78-81`). The optional "skip `setLevel` when the bucket is unchanged" was not done; it is not required. |
| N7 | **FIXED** | Scoped to `.read-along-view .sr-only` (`app/read-along.css:2`). |
| N8 | **FIXED** | Fixture accent is `#64748B` (`content/read-along.fixture.ts:8`). |
| N9 | **FIXED** | The dev fixture has closed/half/open Melina frames (`content/read-along.fixture.ts:12-16`), and those files exist in `public/images/read-along/elden-ring/`. |

## New findings

### Blocker

**NB1. `npm test` no longer builds first, which silently weakens the shared pre-commit gate.** `package.json:12-13`
- `"test"` is now just `npm run test:unit`, and the build moved to an opt-in `test:build`. CLAUDE.md and AGENTS.md treat `npm test` (which builds first) as the gate for both Codex and Claude.
- `tests/rendered-html.test.mjs:120,251,306` imports `dist/server/index.js`. So `npm test` now either fails on a clean clone (no `dist/`) or, worse, passes against a **stale** build from an earlier commit. Auth (401/403) and `/` render regressions would no longer be caught.
- This is unrelated to Read Along and was not coordinated in AGENTS.md.
- **Fix:** restore `"test": "npm run build && npm run test:unit"`. If a no-build fast path is needed for a restricted sandbox, add it as a separate script (e.g. `test:fast`) and leave `test` unchanged.

**NB2. `npm run typecheck` now fails on every fresh checkout.** `scripts/worker-types.mjs:1-10`, `.gitignore:49`
- The script no longer generates `worker-configuration.d.ts`. It now exits 1 when the file is missing, and its comment says the file "is committed". In fact `.gitignore:49` ignores `/worker-configuration.d.ts`, and `git ls-files worker-configuration.d.ts` returns nothing.
- It passes here only because a stale local copy exists. Codex, CI or any new clone will hit "Missing worker-configuration.d.ts" at the first required check.
- **Fix:** revert `scripts/worker-types.mjs` to generate the file, keeping a fallback for the EPERM sandbox (try wrangler first, and fall back to an existing file only if spawning fails). Alternatively, remove the `.gitignore` entry and actually commit the generated file in a separate, owner-approved tooling commit. Either way, record the decision in AGENTS.md.

### Should fix

**S4 (carried over). Wire the Back focus restore.** `app/read-along.tsx:316,335`
- **Fix:** on both passage buttons, add `ref={passage.id===selectedPassageId?selectedBtnRef:undefined}`. Also delete the empty `if(view==="play"){}` branch at `:250-252`. Add a source assertion so it can't regress.

**S-new-1. A dead 38-line commented-out fixture copy is left in the view.** `app/read-along.tsx:10-48`
- The `/* DEV_FIXTURE_REMOVED ... */` block duplicates `content/read-along.fixture.ts`, including the old `accent:"var(--muted)"`. It also satisfies the `import.meta.env.DEV` regex at `tests/read-along.test.mjs:104` on its own.
- **Fix:** delete lines 10–48. Keep the `DevFixture` type, or import it from the fixture file as a type-only import.

**S-new-2. Task-6 assets and unrelated docs arrived inside an M2 "review fixes" commit.** Commit `41661fc`
- That commit adds 12 MP3s (~5 MB), 30 WebP sprites/backdrops, `docs/intake/**`, M1 review/QA docs and the full creative catalogue, all mixed in with code fixes.
- The design lists the assets as owner-approved (2026-11-12) and they are unreferenced while `worlds=[]`. But they will be publicly served at the next Sites publish, before the task-6 content drop and its QA/owner-review label. The mixed commit also makes it hard to bisect or revert the M2 code alone.
- **Fix:** no history rewrite (never force-push). Record in the M3/task-6 PR that the assets landed in `41661fc`, and keep future asset drops in their own commit.

### Nit
- **N-new-1.** `app/read-along.tsx:309-324`: the fixture card JSX, including the "Development Fixture" string, is still in the production bundle as unreachable code. To drop it entirely, wrap it as `{import.meta.env.DEV&&devFixtures.length>0&&...}`.
- **N-new-2.** `content/read-along.fixture.ts:26-33`: the fixture now plays the **real** `er-b1-erdtree.mp3` narration under made-up text and 12 s timings, so dev highlighting will look wrong to QA. Use the real `er-b1-erdtree` sentences and `durationMs` from `docs/creative/read-along/catalogue.json`.
- **N-new-3.** `types/vite-env.d.ts`: a hand-rolled `ImportMetaEnv` can drift from Vite's. Prefer `/// <reference types="vite/client" />` if it doesn't clash with the worker types.
- **N-new-4.** `app/use-read-along-audio.ts:146-150`: an AbortError from unmount (cleanup calls `audio.pause()`) calls `setStatus` on an unmounted hook. It's harmless in React 19, but a `mounted` ref check would make the intent clear.

## Security
- No new network calls, AI calls, secrets or user-input sinks. Asset URLs come from static content, and the backdrop is now JSON-quoted (N4).
- The dev fixture is excluded from production (verified in `dist/`).
- The changes to `scripts/worker-types.mjs` and `package.json` reduce assurance (NB1, NB2) but add no attack surface.

## Design conformance
- Tasks 3–4 match the design: hook contract `{status, playing, timeMs, level, play, pause, retry}`, `aria-current` highlighting with none when paused/ended, Preparing/error states with the spec copy, narrator frames idle on pause/end/reduced-motion, and accent/backdrop through CSS custom properties.
- The temporary fixture is no longer in the catalogue or the production build. It is committed as a dev-only module, which the round-1 review accepted as an alternative to "do not commit".
- AC8 "preserve selection where possible": still only partly met (S4).

## Verdict
The round-1 blockers B1 and B2 and almost all should-fix and nit items are properly fixed. The production build was verified to contain no fixture.

However:
- S4 is **STILL FAILING**: the Back focus-restore ref is never attached.
- The rework added two gate regressions that break the shared workflow for Codex and fresh checkouts: `npm test` no longer builds (NB1), and typecheck depends on an ignored, untracked file (NB2).

Fix NB1, NB2 and S4, delete the commented-out block (S-new-1), then re-review.

VERDICT: FAIL

REQUEST CHANGES
