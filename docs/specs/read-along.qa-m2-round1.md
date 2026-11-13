# Read Along — QA Report: Milestone 2

Scope: Milestone 2, “Listen and follow the text,” including its two implementation tasks and Try it validation only.

## Acceptance criteria

| Criterion | Status | Evidence |
| --- | --- | --- |
| Selected passage shows complete French transcript, play/pause control, and world narrator when pre-baked audio is available. | PASS | `PassagePlayer` renders `Narrator`, `PlaybackControls`, and the always-visible `Transcript`; `tests/read-along.test.mjs` verifies the wiring. |
| While playing, exactly the timed transcript sentence is highlighted; paused or ended playback has no active sentence. | PASS | `activeSentenceIndex` returns one index only while playing; `Transcript` applies `aria-current` only to that index, and hook pause/end handlers clear active playback. |
| Narrator mouth responds to audio loudness, returns to idle paused/finished, and stays static under reduced motion. | PASS | Web Audio analyser level drives `mouthFrame`; the view passes `reducedMotion || !playing`, with helper tests for loudness and reduced motion. |

## Automated checks

Command run: `npm.cmd run typecheck; npm.cmd test; npm.cmd run lint:baseline`

| Check | Result | Summary |
| --- | --- | --- |
| Typecheck | FAIL | `Error: spawn EPERM` from `node_modules\\wrangler\\bin\\wrangler.js` while `types:worker` runs. |
| Test suite | FAIL | `npm test` stopped during `vinext build`: `Error: Failed to resolve entry for package "react-dom"... spawn EPERM`; unit tests did not run. |
| Baseline lint | PASS | `Lint debt: 182 existing findings; 0 new diagnostic groups. Run npm run lint for the strict report.` |

Exact failure excerpts:

```text
Error: spawn EPERM
  code: 'EPERM',
  syscall: 'spawn'
```

```text
Error: Failed to resolve entry for package "react-dom". The package may have incorrect main/module/exports specified in its package.json: spawn EPERM
```

## E2E coverage

No E2E flow was added: Milestone 2 does not request E2E tests, and its Team block is web/mobile-web only (no mobile-native platform). Existing source-level unit/static coverage is in `tests/read-along.test.mjs`.

## Findings

1. **Required automated gate cannot execute — High**
   - Reproduction: from the repository root, run `npm.cmd run typecheck` or `npm.cmd test`.
   - Expected: worker types generate, build completes, and the unit suite runs.
   - Actual: Node child-process creation fails with `spawn EPERM`; `npm test` never reaches `test:unit`.
   - Scope: environment/tooling gate; no product-code change was made by QA.

2. **No browser E2E coverage for Milestone 2 — Low**
   - Reproduction: inspect `tests/` for Playwright/other browser flows covering player preparation, bad audio recovery, pause/end highlighting, and narrator animation.
   - Expected: browser flow coverage if required by the milestone.
   - Actual: the milestone does not request E2E flows; coverage is source-level/static only.

Edge-case review: bad-network recovery is represented by the hook error state and **Try again**/**Choose another passage** UI. Empty/very-long summary input, unauthorized requests, and double summary submission belong to Milestone 3’s summary endpoint flow and are out of this milestone’s scope.

VERDICT: FAIL
