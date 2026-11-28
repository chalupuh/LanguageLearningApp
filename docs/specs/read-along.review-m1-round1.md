# Read Along — Code Review: Milestone 1 (Read Along opens and lists worlds)

**Reviewer:** code-reviewer · **Date:** 2026-11-12 · **Branch:** `studio/read-along`
**Against:** `docs/specs/read-along.design.md` (Milestone 1, tasks 1–2), `docs/specs/read-along.md`
**Previous round:** `docs/specs/read-along.review-m1-round1.md` (REQUEST CHANGES)

## Scope reviewed
- Committed on the branch (`git diff main...HEAD`): `2f73a53 fix(read-along): populate fixture catalogue…`, which creates `content/read-along.ts` (63 lines) and `tests/read-along.test.mjs` (40 lines).
- Uncommitted (`git diff`): `app/page.tsx` (+16/−11), `app/mobile-navigation.tsx` (+4/−3), `tests/rendered-html.test.mjs` (1 line).
- Untracked: `app/read-along.tsx`, `app/read-along.css`, `lib/read-along.ts`. Also non-code: `assets/` (21 MB), `docs/creative/` (7.8 MB), `docs/intake/`, `docs/specs/`.

## Checks I ran
| Check | Result |
|---|---|
| `npx tsc --noEmit` / `npm run typecheck` | PASS |
| `npm test` (build + all tests) | PASS (172/172) |
| `node --test tests/read-along.test.mjs` | PASS (4/4) |
| `npm run lint:baseline` | PASS (182 existing findings, 0 new) |
| `public/audio/read-along/`, `public/images/read-along/` | **Do not exist** |
| Secrets / new dependencies / `fetch` / `dangerouslySetInnerHTML` | None |

## Status of round-1 findings
None of the round-1 findings have been addressed. All the source files are older than the round-1 review (latest edit 18:44; review written 18:48), and none have changed since. QA round 2 (`read-along.qa-m1.md`, 18:50) gives PASS, but it marks F3 as "FIXED" **because of** the placeholder catalogue that round 1 flagged as a blocker. So that PASS does not resolve B1.

| Round-1 ID | Status |
|---|---|
| B1 placeholder catalogue in real content file | **Open** (and now committed, see B1 below) |
| S1 `#readalong` on sv/es renders About | Open |
| S2 overlap test does not test overlap | Open |
| S3 no file-existence check | Open |
| S4 ~28 MB untracked art, no ignore rule | Open |
| N1–N6 | Open (non-blocking) |

## What is good (unchanged from round 1)
- The `page.tsx` edits are small, exact-substring edits in every required place: the view union, the hash whitelist and its cast, the French `navigation` array and its cast, the title map, and the render chain. The new `navigationLabel()` helper removes the duplicated label ternary.
- The mobile More sheet entry is French-only, and the nav regex in `rendered-html.test.mjs` is updated.
- `app/read-along.tsx` loads the catalogue with a dynamic import and a cancellation guard. It has a loading state (`aria-busy` and `role=status`), an error state (`role=alert` with **Try again** / **Back to Today**), and an empty state. The intro copy matches the spec.
- `lib/read-along.ts` is pure and matches the design's signatures. `activeSentenceIndex` returns -1 when paused and at the end boundary.
- Security: no new routes, network calls, HTML injection, dependencies or secrets. The CSS custom property only takes authored static values. No OWASP exposure.

## Findings

### Blocker

**B1. A placeholder 12-passage catalogue ships as the real catalogue. It goes against the design and skips the OWNER GATE. It is now committed.**
`content/read-along.ts:34-62`, `tests/read-along.test.mjs:24-40` (commit `2f73a53`)
- The design says `worlds: []` until task 6, and task 6 runs only after the upstream OWNER GATE. It also says dev fixtures must not be committed to the catalogue (Data model, task 3, Risks: "ships dark").
- Learners would see three world cards listing 12 passages. Their audio and art do not exist: `public/audio/read-along/` and `public/images/read-along/` are missing. The empty state can never show.
- The intro copy says "New passages will appear here once their narration and artwork are ready", while it lists passages that have neither.
- The content is unreviewed French:
  - `content/read-along.ts:49` "Il peut **link** le feu" is franglais.
  - The same line, "link le feu … l'âge de flamme", is a near-quote of Dark Souls' "Link the Fire" / "Age of Fire". The design asks code review to keep in-game strings out.
- The new test pins this placeholder as required content (`worlds.length === 3`). When task 6 adds the real catalogue, it would be checking a fixture.
- The commit cites QA F3 as its reason. But the M1 criterion "world cards list B1/B2 groups" can be checked with an inline test fixture or an uncommitted local fixture. It does not need learner-visible content.
- **Fix:**
  1. Revert `content/read-along.ts` to the types plus `export const worlds:ReadAlongWorld[]=[];`.
  2. Move the 3×4 fixture into `tests/read-along.test.mjs` (or `tests/fixtures/read-along.mjs`) and assert that `validateCatalogue(fixture)` returns `[]`.
  3. For the real catalogue, only assert `validateCatalogue(worlds)` returns `[]` (an empty catalogue is valid).
  4. Optional: add a source-regex test that the view renders a `.read-along-world` card for each world.
  5. Ask QA to re-run on the corrected tree.

**B2. The branch's HEAD commit does not build by itself.**
`tests/read-along.test.mjs:4` (committed) imports `../lib/read-along.ts` and reads `../app/read-along.tsx`, but both files are untracked.
- A clean checkout of `2f73a53` fails `npm test`. Everything it depends on (the view, the CSS, the lib, and the `page.tsx`/`mobile-navigation.tsx` wiring) is uncommitted. The milestone diff is split between a commit and the working tree, and the committed half is the half this review rejects.
- **Fix:** the engine/owner should land M1 as one coherent change: the lib, view, CSS, wiring and tests together, with the corrected empty catalogue from B1. Drop or amend `2f73a53` rather than stacking a revert on it. (Reviewer note only. I made no git changes.)

### Should fix

**S1. `#readalong` on Swedish or Spanish shows the About page under the title "Read Along".**
`app/page.tsx:256` (hash whitelist) together with `app/page.tsx:304` (render chain only renders `ReadAlong` when `language==="fr"`)
- Repro: open `/?language=sv#readalong`. The render chain falls through to `AboutView`, the document title becomes "Read Along — À l’Oreille", and the hash stays `#readalong`.
- **Fix:** in `restoreLocation`, only accept `readalong` when `language==="fr"` (for example `else if(target==="readalong"&&language==="fr")setView("readalong")`, with `readalong` removed from the generic whitelist). Otherwise fall back to `setView("today")`. Add a regex assertion for the guard.

**S2. The "overlapping timings" test does not test overlap.**
`tests/read-along.test.mjs:13-17`
- The second fixture's single sentence (400–700 within 1000) is valid. The assertion passes only through the duplicate-id / level-count alternatives in the regex. The timing branch at `lib/read-along.ts:15-18` is never exercised.
- **Fix:** add cases that each assert `/invalid sentence timings/`:
  - overlap (0–600 then 500–1000)
  - `endMs < startMs`
  - `endMs > durationMs`

  Also add `validateCatalogue([])` → `[]` and a valid 3×4 fixture → `[]`.

**S3. The "every referenced file exists under `public/`" invariant is not enforced.**
`lib/read-along.ts`, `tests/read-along.test.mjs`
- The design lists this invariant as enforced by the tests. With it in place, B1 would have failed CI immediately.
- **Fix:** add a test that walks `worlds` and checks `existsSync(join("public", path))` for:
  - `passage.audio`
  - `world.backdrop`
  - `narrator.idle`
  - every `narrator.mouth` frame

  It passes trivially while the catalogue is empty.

**S4. 28 MB of upstream candidate art sits untracked at the repo root.**
`assets/` (21 MB), `docs/creative/` (7.8 MB)
- A broad `git add .` would put these into history permanently. They are Creative Studio work-in-progress, not M1 code.
- **Fix:** keep them out of the M1 commit. Either move them to the Studio org folder or add `assets/read-along/candidates/` (and the large `docs/creative/` binaries) to `.gitignore`. Only approved, compressed WebP/MP3 files under `public/` should land, in task 6.

### Nit
- **N1.** `app/read-along.tsx:14`: the empty-state heading and paragraph split the spec's sentence "Read Along is being prepared. Please check back soon." This is fine, but match it word for word if copy-voice requires it.
- **N2.** `app/read-along.tsx:14`: `aria-live="polite"` on an article that mounts together with its content usually isn't announced. Either drop it (heading focus already covers this) or keep one persistent `role=status` node across states. The view test at `tests/read-along.test.mjs:21` asserts this attribute, so update both.
- **N3.** `app/read-along.tsx:14`: skip a level `<section>` when its filtered passage list is empty, so the page never renders an empty `<ul>`.
- **N4.** `lib/read-along.ts:3-21`: add cheap guards before the task 6 content drop. Reject:
  - `durationMs <= 0`
  - zero sentences
  - empty sentence text
  - empty `comprehensionPoints`
- **N5.** The "Read Along" label now lives in three places (`navigationLabel`, the title map, mobile `labels`). This matches existing practice, but a rename must touch all three.
- **N6.** The French desktop nav now has 8 items. In the M3 responsive pass, check that the top bar does not wrap or overflow between 850 and 1100 px.

## Test coverage
- Helper coverage (`activeSentenceIndex`, `mouthFrame`, `isSubmittableSummary`) is adequate for M1.
- Validator coverage is weak (S2), and the file-existence invariant is missing (S3).
- View wiring is covered only by source regexes. The non-French route guard (S1) is not covered.
- The fixture-catalogue test protects the wrong thing (B1).

## Verdict
The view shell, wiring and pure logic are sound and close to mergeable. But the blocker from round 1 is still there and has now been committed. As a result, learners would see a 12-passage world list with no audio or art, plus unreviewed French that echoes in-game wording. It also bypasses the owner gate the design depends on. The branch HEAD also doesn't build without untracked files.

To approve, I need: B1 and B2 fixed, plus S1–S3, which are each a few lines. Then QA re-runs on the corrected tree.

REQUEST CHANGES
