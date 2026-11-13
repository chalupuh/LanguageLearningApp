# Read Along — QA Report: Milestone 1

Scope: **Read Along opens and lists worlds** (Milestone 1 only).

## Milestone acceptance criteria

| Criterion | Status | Evidence |
| --- | --- | --- |
| Content types and pure helpers handle timing edges, paused time, whitespace-only summaries, and reduced motion. | UNVERIFIED | `lib/read-along.ts` and `tests/read-along.test.mjs` implement these cases by inspection, but the test suite could not run. |
| The French-only `readalong` view is reachable from the page shell, desktop navigation, and mobile More sheet. | UNVERIFIED | `app/page.tsx` includes the French route, hash whitelist, desktop navigation, label, and render branch; `app/mobile-navigation.tsx` includes the French-only More item. Build/typecheck could not run. |
| The catalogue dynamically imports and provides loading, empty, and retryable error states with the specified navigation actions. | UNVERIFIED | `app/read-along.tsx` dynamically imports the catalogue and contains the required loading, empty, error, retry, and return controls. Runtime verification is blocked. |
| World cards list B1 and B2 passage groups. | UNVERIFIED | The rendering maps B1 and B2 groups, but `content/read-along.ts` exports `worlds: []`, so no card or passage-selection flow is exercisable. |

## Automated checks

Run once on 2026-11-12 (PowerShell; used `npm.cmd` because machine policy blocks `npm.ps1`):

| Check | Result | Exact summary |
| --- | --- | --- |
| `npm run typecheck` | FAIL | `Error: spawn EPERM` (`code: 'EPERM', syscall: 'spawn'`) from Wrangler's child-process launch. |
| `npm test` | FAIL | `failed to load config from C:\\Users\\goldg\\LanguageLearningApp\\vite.config.ts` followed by `Error: Build failed with 7 errors:`; underlying error: `spawn EPERM`. |
| `npm run lint:baseline` | PASS | `Lint debt: 182 existing findings; 0 new diagnostic groups. Run npm run lint for the strict report.` |
| Combined exit status | FAIL | `CHECK_EXIT_CODES typecheck=1 test=1 lint=0` |

## E2E coverage

No E2E flow was added. Milestone 1 does not request E2E in `read-along.design.md`; it specifies inline fixture/source tests. The app is web/mobile-web only, so no native mobile E2E tool applies. Browser E2E remains unavailable until the catalogue has worlds and the build can start.

Edge-case status: empty and whitespace summary logic is covered by the unit-test source but belongs to the later summary UI; very long input and double-submit are later-summary cases; bad catalogue-network/import failure has an error-and-retry branch; unauthorized-user behavior is not in this stateless milestone.

## Findings

1. **High — required typecheck cannot run.**
   - Reproduction: run `npm.cmd run typecheck` at the repository root.
   - Expected: Wrangler generates worker types and TypeScript completes.
   - Actual: Node throws `Error: spawn EPERM` while Wrangler launches its child process.

2. **High — required test suite cannot run.**
   - Reproduction: run `npm.cmd test` at the repository root.
   - Expected: Vite builds, then the unit suite runs.
   - Actual: Vite fails to load `vite.config.ts`; its dependency-resolution subprocesses fail with `spawn EPERM`.

3. **Medium — milestone selection experience is not currently testable.**
   - Reproduction: open Read Along after the catalogue import resolves.
   - Expected: the matching product acceptance criterion permits selecting one of three worlds and four passages per world.
   - Actual: `content/read-along.ts` exports `worlds: []`, rendering only “Read Along is being prepared…”. This follows the design's upstream asset-gate decision, but leaves the criterion unverified for this milestone.

VERDICT: FAIL
