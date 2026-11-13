# Read Along — QA Report: Milestone 2 (Re-check after Rework Round 1)

Scope: Milestone 2, "Listen and follow the text," including tasks 3-4 and Try it validation only.
Re-check baseline: `7fad30a` (round 1 rejection). Changed files: `read-along.design.md`, `read-along.review-m2-round1.md`, `package.json`, `scripts/worker-types.mjs`, `tests/read-along.test.mjs` plus commit `dcc0c93`.

## Previous Findings Status

| ID | Description | Status | Evidence |
| --- | --- | --- | --- |
| F1 | Required automated gate cannot execute (spawn EPERM) | TODO | Will verify after running checks |
| F2 | No browser E2E coverage for Milestone 2 | TODO | Will verify |

## Acceptance Criteria

| Criterion | Status | Evidence |
| --- | --- | --- |
| AC2: Selected passage shows complete French transcript, play/pause control, and world narrator when audio available. | TODO | |
| AC3: While playing, exactly the timed transcript sentence is highlighted; paused/ended has no active sentence. | TODO | |
| AC4: Narrator mouth responds to audio loudness, returns to idle paused/finished, static under reduced motion. | TODO | |
| AC8: Audio failure shows unavailable passage, retry and return-to-selection actions. | TODO | |
| Code Review B1: Dev fixture ships to production | TODO | |
| Code Review B2: lint:baseline gate fails | TODO | |

## Automated Checks

| Check | Result | Summary |
| --- | --- | --- |
| Typecheck | FAIL | 1 error: `app/use-read-along-audio.ts(80,41): error TS2345: Float32Array<ArrayBufferLike> not assignable to Float32Array<ArrayBuffer>` — `new Float32Array(analyser.fftSize)` at line 73 produces `Float32Array<ArrayBufferLike>` but `getFloatTimeDomainData()` expects `Float32Array<ArrayBuffer>`. |
| Test suite | PASS | 181/181 tests pass, including all new M2 read-along tests. |
| Baseline lint | FAIL | 1 new diagnostic: `app/read-along.tsx` — `'useMemo' is defined but never used` (line 2 import). |

VERDICT: PENDING
