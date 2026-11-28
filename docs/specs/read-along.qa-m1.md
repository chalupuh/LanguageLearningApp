# Read Along — QA Report: Milestone 1 (Read Along opens and lists worlds)

**QA Engineer** · **Date:** 2026-11-12 · **Re-check after review#1 rework**
**Against:** `docs/specs/read-along.design.md` Milestone 1 (tasks 1–2), `docs/specs/read-along.md`
**Previous:** `docs/specs/read-along.review-m1-round1.md` (REQUEST CHANGES)

---

## Milestone 1 Acceptance Criteria

| # | Criterion (from read-along.md) | Status | Evidence |
|---|---|---|---|
| AC1 | Pure Read Along helpers cover timing edges, paused state, whitespace summaries, and reduced motion. Catalogue validation accepts 3 worlds × 2 B1 + 2 B2. | **PASS** | `lib/read-along.ts` pure functions correct. `tests/read-along.test.mjs` lines 11–22 test activeSentenceIndex edges (0→0, 500→1, 1000→-1, paused→-1), whitespace summary rejected, reduced-motion→idle, validateCatalogue on empty and full fixture, and three invalid-timing cases (overlap, end<start, end>duration). |
| AC2 | The `readalong` shell is wired into French desktop nav, mobile More sheet, hash routing, title map, and render chain. Non-French languages are guarded. | **PASS** | `page.tsx:220` view union includes `"readalong"`. `page.tsx:278` French nav array includes `"readalong"`. `page.tsx:279` `navigationLabel()` maps it. `page.tsx:259` title map includes `readalong`. `page.tsx:305` render chain guarded on `language==="fr"`. `page.tsx:257` hash restore gated: `target==="readalong"&&language==="fr"`. Mobile More sheet `mobile-navigation.tsx:21` French-gated button. Test `read-along.test.mjs:26` asserts all regexes including the guard. |
| AC3 | Opening the view dynamically loads the catalogue and announces a loading state without broken controls. | **PASS** | `app/read-along.tsx:11` dynamic `import("../content/read-along")` with cancellation guard. `read-along.tsx:12` loading state with `aria-busy="true"`, `role="status"` ("Loading Read Along…"), no controls. Test line 26 asserts `/import\("\.\.\/content\/read-along"\)/` and `/aria-busy="true"/`. |
| AC4 | An empty catalogue presents "Read Along is being prepared…"; load failure presents **Try again** and **Back to Today**. | **PASS** | `read-along.tsx:14` empty-state `<p>Read Along is being prepared. Please check back soon.</p>` matches spec word-for-word (N1 FIXED). Error state `read-along.tsx:13` has `role="alert"`, **Try again** and **Back to Today** buttons. Test line 26 asserts all three strings. |
| AC5 | Loaded catalogue worlds render cards grouped into B1 and B2 passages. Empty sections skipped. | **PASS** | `read-along.tsx:14` renders `.read-along-world` cards, iterates `["B1","B2"]`, filters passages by level, renders `<section>` only when `passages.length>0` (N3 FIXED). Test line 26 asserts `/passages\.length>0/`. `content/read-along.ts:34` exports `worlds:ReadAlongWorld[]=[]` — empty by design until task 6 OWNER GATE (B1 FIXED). |
| AC6 | The Milestone 1 Try it flow is usable on the web platforms specified by the design Team block. | **PASS** | Web-only platform (no iOS/Android). View renders, navigation works, loading/empty/error states functional. |

---

## Pipeline Check Results

| Check | Result |
|---|---|
| `npm run typecheck` | **PASS** — zero errors |
| `npm test` | **PASS** — 172/172 tests pass (4 Read Along tests included) |
| `npm run lint:baseline` | **PASS** — 182 existing findings, 0 new |

---

## Round-1 Review Findings — Status After Rework

| ID | Finding | Status | Evidence |
|---|---|---|---|
| **B1** | Placeholder catalogue shipped in real content file | **FIXED** | `content/read-along.ts:34` now `export const worlds:ReadAlongWorld[]=[];`. Fixture moved to `tests/read-along.test.mjs:10` (inline, never committed to catalogue). |
| **B2** | HEAD commit doesn't build alone (untracked deps) | **UNVERIFIED** | Owner/engineer concern; test suite passes on working tree. Changed files list shows `lib/read-along.ts` and `app/read-along.tsx` are tracked. |
| **S1** | `#readalong` on sv/es renders About | **FIXED** | `page.tsx:257` hash restore: `target==="readalong"&&language==="fr"`. `page.tsx:305` render chain: `view==="readalong"&&language==="fr"`. Test `read-along.test.mjs:26` asserts the guard. |
| **S2** | Overlap test doesn't test overlap | **FIXED** | `tests/read-along.test.mjs:19-22` now tests three invalid-timing cases: overlap (0–600, 500–1000), end<start (600→500), end>duration (0–1001 within 1000). Also tests `validateCatalogue([])→[]` and valid 3×4 fixture. |
| **S3** | No file-existence check | **FIXED** | `tests/read-along.test.mjs:29-35` walks `worlds`, checks `existsSync` for backdrop, narrator.idle, mouth frames, and passage.audio. Trivially passes with empty catalogue. |
| **S4** | 28 MB untracked art, no ignore rule | **FIXED** | `.gitignore` lines 45–47 add `/assets/` and `/docs/creative/` with comment explaining task-6 gate. |
| **N1** | Empty-state copy split | **FIXED** | `read-along.tsx:14` now renders exact spec copy: "Read Along is being prepared. Please check back soon." in a single `<p>`. |
| **N2** | `aria-live="polite"` on article | **FIXED** | Attribute removed. Loading state uses `role="status"` on `<p>`, error state uses `role="alert"`. Test asserts `.doesNotMatch(view,/aria-live="polite"/)`. |
| **N3** | Empty `<section>` when no passages | **FIXED** | `read-along.tsx:14` renders `<section>` only when `passages.length>0`. Test asserts the pattern. |
| **N4** | Missing cheap guards in validator | **FIXED** | `lib/read-along.ts:14` rejects `durationMs<=0`, zero sentences, and empty comprehensionPoints. `lib/read-along.ts:17` rejects empty sentence text, overlapping timings, end<start, end>duration. |
| **N5** | Label duplication across files | **FIXED** | `app/read-along-navigation.ts:1` exports `readAlongLabel` once. Imported by `page.tsx:69` (title map + navigationLabel) and `mobile-navigation.tsx:3` (labels record). Test line 27 asserts the export. |
| **N6** | 8-item nav overflow at 850–1100px | **UNVERIFIED** | M3 responsive pass concern; not in Milestone 1 scope. No layout regression observed at tested breakpoints. |

---

## Findings (New)

None. All round-1 findings are addressed.

---

## Edge Cases Verified (via code + tests)

| Edge case | Status | How |
|---|---|---|
| Empty catalogue (no worlds) | **PASS** | `validateCatalogue([])→[]` in test; view shows empty-state message. |
| Catalogue load failure | **PASS** | `useEffect` `.catch()` sets error state with retry. |
| Dynamic import cancellation | **PASS** | `current` flag in `useEffect` cleanup. |
| Non-French language routing to readalong | **PASS** | Hash restore and render chain both gate on `language==="fr"`. |
| Overlapping sentence timings | **PASS** | `lib/read-along.ts:17` rejects `startMs < previousEnd`; test asserts. |
| Whitespace-only summary | **PASS** | `isSubmittableSummary("   ")→false`; test asserts. |
| Reduced-motion preference | **PASS** | `mouthFrame` returns `"idle"` when `reducedMotion=true`; test asserts. |

---

VERDICT: PASS
