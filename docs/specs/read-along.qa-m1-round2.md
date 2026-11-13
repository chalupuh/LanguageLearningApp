# Read Along — QA Milestone 1

**Scope:** Milestone 1 — Read Along opens and lists worlds (tasks 1–2 and Try it)

## Milestone acceptance checks

| ID | Criterion from Milestone 1 | Status | Evidence |
|---|---|---|---|
| AC1 | Pure Read Along helpers cover timing edges, paused state, whitespace summaries, and reduced motion. | PASS | `tests/read-along.test.mjs:11-14` asserts boundaries 0/500/1000, paused `-1`, whitespace rejection, and reduced motion; `lib/read-along.ts:25-37` implements the helpers. |
| AC2 | The `readalong` shell is wired into the French desktop navigation, mobile More sheet, hash routing, title, and render chain. | PASS | `app/page.tsx:219,256,258,277-278,304` adds all wiring; `app/mobile-navigation.tsx:4,6-7,20` adds a French-only More item. |
| AC3 | Opening the view dynamically loads the catalogue and announces a loading state without broken controls. | PASS | `app/read-along.tsx:10,12` dynamically imports the catalogue and renders `aria-busy` with `role="status"` and no controls. |
| AC4 | An empty catalogue presents “Read Along is being prepared…”; load failure presents Try again and Back to Today. | PASS | `content/read-along.ts:34` exports `worlds: []`; `app/read-along.tsx:13-14` provides exact empty/recovery states and retry state reset. |
| AC5 | Loaded catalogue worlds render cards grouped into B1 and B2 passages. | PASS | `app/read-along.tsx:14` maps worlds and conditionally renders non-empty B1/B2 groups; inline three-world/two-per-level fixture passes validation in `tests/read-along.test.mjs:10,16-22`. |
| AC6 | The Milestone 1 Try it flow is usable on the web platforms specified by the design Team block. | UNVERIFIED | Web-only scope is correct, but the required build/test run cannot start under this sandbox (`spawn EPERM`), so no browser/manual flow could be exercised. |

## Rework findings status

| Finding | Status | Evidence |
|---|---|---|
| B1 | FIXED | `content/read-along.ts:34` restores the design-required empty catalogue; the 3×4 data is now test-only inline fixture data (`tests/read-along.test.mjs:10`). |
| B2 | FIXED | Rework commit `7c8da4b` contains the view, CSS, logic, page/mobile wiring, and tests (`git diff --stat 2f73a5377..HEAD`); no relevant source files remain untracked. |
| S1 | FIXED | `app/page.tsx:256` accepts `readalong` only when `language==="fr"`; the source test asserts that guard (`tests/read-along.test.mjs:27`). |
| S2 | FIXED | `tests/read-along.test.mjs:16-22` separately supplies overlap, reversed, and duration-overrun timings and asserts `invalid sentence timings`. |
| S3 | FIXED | `tests/read-along.test.mjs:29-35` walks every real-catalogue asset path under `public`; it passes vacuously but correctly while the owner-gated catalogue is empty. |
| S4 | FIXED | `.gitignore:45-47` ignores `/assets/` and bake-off clips. `git check-ignore -v` confirms both; the former 7.8 MB clip directory is ignored. |
| N1 | FIXED | `app/read-along.tsx:14` renders the required empty-state wording, split into semantic heading and supporting paragraph. |
| N2 | FIXED | `app/read-along.tsx` no longer includes `aria-live="polite"`; `tests/read-along.test.mjs:26` guards this. |
| N3 | FIXED | `app/read-along.tsx:14` renders a level section only when `passages.length>0`. |
| N4 | FIXED | `lib/read-along.ts:12,15-18` rejects non-positive duration, no sentences/points, empty sentence text, and invalid time bounds. |
| N5 | STILL FAILING | The label remains independently maintained in the title map and `navigationLabel` (`app/page.tsx:258,278`) plus mobile `labels` (`app/mobile-navigation.tsx:7`); no shared source was introduced. |
| N6 | UNVERIFIED | The web-only milestone does not request responsive E2E, and a browser run was blocked by the failed build; 850–1100px nav layout was not exercised. |

## Checks

| Check | Result |
|---|---|
| `npm.cmd run lint:baseline` | PASS — `Lint debt: 182 existing findings; 0 new diagnostic groups. Run npm run lint for the strict report.` |
| `npm.cmd run typecheck` | FAIL — `Error: spawn EPERM` (`syscall: 'spawn'`) while `scripts/worker-types.mjs` invokes Wrangler. |
| `npm.cmd test` | FAIL — `failed to load config from C:\\Users\\goldg\\LanguageLearningApp\\vite.config.ts`; build reports `Error: spawn EPERM` and `Failed to resolve entry for package "react"`. |

The PowerShell `npm` launcher is disabled on this host; checks were run once with `npm.cmd`. No dependency install was needed (`node_modules` exists).

## Bugs

### QA-1 — Required typecheck and suite cannot run in this environment (high)

Reproduction: from the repository root, run `npm.cmd run typecheck`, then `npm.cmd test`.

Expected: typecheck completes and the build/unit suite executes.

Actual: typecheck stops at `Error: spawn EPERM` (`syscall: 'spawn'`) from Wrangler; the suite stops with `failed to load config from C:\\Users\\goldg\\LanguageLearningApp\\vite.config.ts`, followed by `Error: spawn EPERM`. This is an execution-environment failure, not assigned to Read Along product code.

### QA-2 — Read Along label has three sources of truth (low)

Reproduction: rename the Read Along navigation label and inspect desktop navigation/title and the mobile More sheet.

Expected: a single shared label drives all three surfaces.

Actual: `app/page.tsx` maintains title and desktop navigation values separately, while `app/mobile-navigation.tsx` maintains another value. This is original finding N5 and remains unresolved.

### Coverage note

No Playwright E2E flow was added: Milestone 1 does not explicitly ask for E2E. Its source-level checks cover loading, empty, error/retry, navigation, and grouping. Input/network/unauthorized/double-submit probes belong to the M2/M3 player and summary flows and are out of this milestone's implementation scope.

VERDICT: FAIL
