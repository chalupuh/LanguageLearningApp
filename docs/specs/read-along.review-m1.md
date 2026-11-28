# Read Along — Code Review: Milestone 1 (Read Along opens and lists worlds)

**Reviewer:** code-reviewer · **Date:** 2026-11-12 · **Branch:** `studio/read-along`
**Against:** `docs/specs/read-along.design.md` (Milestone 1, tasks 1–2) and `docs/specs/read-along.md`
**Previous round:** `docs/specs/read-along.review-m1-round1.md` (REQUEST CHANGES)

## Scope reviewed
- Milestone diff `git diff main...HEAD` (merge-base `95f1b61`), three commits: `2f73a53`, `7c8da4b`, `8d18103`. 10 files, +144/−11:
  - new: `content/read-along.ts`, `lib/read-along.ts`, `app/read-along.tsx`, `app/read-along.css`, `app/read-along-navigation.ts`, `tests/read-along.test.mjs`
  - edited: `app/page.tsx`, `app/mobile-navigation.tsx`, `tests/rendered-html.test.mjs`, `.gitignore`
- Uncommitted working tree:
  - `.gitignore`: the rule `/docs/creative/read-along/bakeoff/clips/` is widened to `/docs/creative/`
  - untracked: `public/images/read-along/` (24 WebP narrator frames, 2.6 MB), `docs/intake/`, `docs/specs/`

## Checks I ran
| Check | Result |
|---|---|
| `npm run typecheck` | PASS (exit 0) |
| `npm test` (build + all tests) | PASS, 172/172. All 4 Read Along tests pass. |
| `npm run lint:baseline` | PASS: 182 existing findings, 0 new |
| Committed HEAD self-contained (no imports of untracked files) | Yes: lib, view, CSS and nav helper are all committed |
| Secrets, new dependencies, `fetch`, `dangerouslySetInnerHTML`, quoted in-game text | None in the diff |

## Status of previous findings
| ID | Status |
|---|---|
| B1 placeholder 12-passage catalogue | **Fixed.** `content/read-along.ts:34` is `worlds:ReadAlongWorld[]=[]`. The 3×4 fixture now lives inline in `tests/read-along.test.mjs:10` with neutral names and no French prose. The franglais and near-quoted lore text are gone from the tree. |
| B2 HEAD does not build alone | **Fixed.** All M1 source is committed (`7c8da4b`, `8d18103`). `2f73a53` is still in history, so squash-merge to keep the placeholder French out of `main` history. |
| S1 `#readalong` on sv/es rendered About | **Fixed.** `app/page.tsx:257` accepts `readalong` only when `language==="fr"`, otherwise it falls to `today`. `readalong` is not in the generic whitelist. The render chain at `:305` is also guarded, and a regex test asserts the guard. |
| S2 overlap test did not test overlap | **Fixed.** Three real invalid-timing cases (overlap, end<start, end>duration), plus `[]` and a valid fixture returning `[]`. |
| S3 file-existence invariant | **Fixed.** `tests/read-along.test.mjs:29-35` walks the backdrop, idle, mouth and audio paths of the real catalogue under `public/`. |
| S4 large untracked art at repo root | **Mostly fixed.** `/assets/` is ignored. See S1 below for the new `public/images/read-along/` files. |
| N1 empty-state copy | Fixed (single sentence, word for word from the spec) |
| N2 `aria-live` | Fixed (removed and asserted absent) |
| N3 empty level `<ul>` | Fixed (`passages.length>0` guard) |
| N4 validator guards | Fixed (`durationMs<=0`, no sentences, blank text, no comprehension points) |
| N5 label in three places | Fixed (`app/read-along-navigation.ts`) |
| N6 8-item desktop nav at 850–1100 px | Unverified, deferred to the M3 responsive pass by design |

## What is good
- **Design conformance.** The types match the data model exactly. `lib/read-along.ts` has the four specified pure functions with the specified signatures. The catalogue loads with a dynamic `import()` and a cancellation guard. The view has loading (`aria-busy` and `role=status`), error (`role=alert` with **Try again** / **Back to Today**) and empty states. Their copy matches the spec word for word. The view is stateless, as designed: no progress-blob, journey, XP or route changes. `first-time-tutorial.tsx` is untouched.
- **`page.tsx` edits** are small exact-substring edits in every required place: the view union (`:220`), hash restore (`:257`), title map (`:259`), French nav array and cast (`:278`), the shared `navigationLabel()` (`:279`), and the render chain (`:305`). Adding `language` to the restore effect deps is harmless, because `Home` is keyed by language. The pushState effect produces `#readalong` with no special case needed.
- **Mobile.** The More sheet entry is French-only and uses the shared label. `navigateMobile` calls `clearAudio()` before switching views.
- **Validator.** It allows an empty catalogue, otherwise enforces 3 worlds, 2+2 levels per world, unique world and passage ids, `worldId` consistency, and ordered, non-overlapping, in-range timings.
- **Security.** No new routes, network calls, storage or dependencies. The `--read-along-accent` custom property only takes authored static values. Passage titles and glosses render as React text, so they are escaped. Asset paths are authored constants. No OWASP exposure in the code.

## Findings

### Blocker
None.

### Should fix

**S1. Unapproved narrator art sits untracked in `public/`, where a broad `git add` would ship it to learners.**
`public/images/read-along/**` (24 files, 2.6 MB, for example `dark-souls/fire-keeper-*.webp`, `elden-ring/melina-*.webp`)
- Per the design, files enter `public/` only in task 6, after the OWNER GATE. Anything committed under `public/` gets served by the next Sites publish, and it stays in history.
- Each world has two candidate narrators, but `ReadAlongWorld.narrator` holds a single `NarratorArt`, so the pick has clearly not been made yet. The owner also has to confirm these are our own cartoon versions, as the IP note requires.
- No M1 code references these files, so leaving them out changes nothing in this milestone. (An earlier pass found every `*-idle.webp` byte-identical to its `*-closed.webp`. In task 6, point `idle` at the closed frame and save about 650 KB.)
- **Fix:** the engine/owner should stage M1 by path, not with `git add .`. Leave `public/images/read-along/` out of the M1 commit and keep it for task 6, or move it under the ignored `/assets/` until the gate. Also commit or revert the working-tree `.gitignore` change on purpose: widening to `/docs/creative/` hides all Creative Studio docs, not only the bake-off clips.

### Nit
- **N1. Keyboard and screen-reader focus can be lost after loading.** `app/read-along.tsx:12-14`
  - The view-change effect in `page.tsx` focuses the first visible `.standalone-view h1` after `setTimeout(0)`. That is usually the *loading* h1, which unmounts when the catalogue resolves, so focus drops to `<body>`.
  - **Fix:** render one persistent `<section>` / `<header>` / `<h1 id="read-along-title">` across all three states and swap only the body.
- **N2. Retrying the dynamic import may not help.** `app/read-along.tsx:10-11` Some browsers cache a failed dynamic `import()`, so **Try again** may keep failing until a reload. This is acceptable for a static chunk. If QA sees it, fall back to `location.reload()` after a second failure.
- **N3. Narrow phones.** `app/read-along.css`: the 3-column grid collapses at 850px, but nothing is tuned at ≤520px. This is already scheduled for the M3 phone pass.
- **N4. Clearer validator messages.** `lib/read-along.ts:17` A passage with several bad sentences pushes the same "invalid sentence timings" message repeatedly. Including the sentence index would make task 6 content errors easier to find.
- **N5. CWD-dependent path.** `tests/read-along.test.mjs:34` resolves `join("public", path)` against the CWD. Using `new URL("../public"+path, import.meta.url)` matches how the same file reads its sources.

## Test coverage
- Helpers: `activeSentenceIndex` (start, boundary, end, paused), `mouthFrame` (open, half, reduced motion), `isSubmittableSummary` (whitespace). These are adequate.
- Validator: empty, valid 3×4, and three distinct timing failures. Not covered: duplicate ids, wrong `worldId`, wrong level counts, missing content. These are cheap to add before task 6 but do not block M1.
- Real catalogue: valid and assets exist. This passes trivially now and becomes the guard for task 6.
- Wiring: source regexes for the dynamic import, the states, the fr-only hash guard, the shared label and the mobile entry. `rendered-html.test.mjs` pins the new French nav array. A rendered/browser pass is still owed in M3.

## Verdict
Every blocker and should-fix from the previous round is resolved. The milestone diff is self-contained, matches the folder layout and contracts in the design, ships dark with an empty catalogue as intended, and passes typecheck, tests and the lint baseline. The one remaining should-fix (S1) is about what gets staged, not the code. Conditions: keep `public/images/read-along/` out of the M1 commit until the owner gate, settle the `.gitignore` edit on purpose, and squash-merge.

APPROVE
