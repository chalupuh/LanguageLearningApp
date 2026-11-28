# Read Along — Code Review: Milestone 2 ("Listen and follow the text")

**Reviewer:** code-reviewer · **Date:** 2026-11-12 · **Track:** Lite (one review per milestone, round 2)
**Scope:** the whole M2 diff, `8d18103..HEAD` (`7fad30a`, `dcc0c93`, `41661fc`, `8cb3aa8`, `94d2ef5`) plus the uncommitted working-tree change to `app/use-read-along-audio.ts` (the `Float32Array` buffer allocation).
**Against:** `docs/specs/read-along.design.md` tasks 3–4, `docs/specs/read-along.md`, and round 1 `read-along.review-m2-round1.md`.

## Checks run
| Check | Result |
| --- | --- |
| `npm run typecheck` | PASS. Only because a `worker-configuration.d.ts` is already on disk locally; see B1. |
| `npm test` | PASS, 182/182. This no longer builds first; see B1. |
| `npm run build`, then `npm test` again | PASS, 182/182 against a fresh `dist/` |
| `npm run lint:baseline` | PASS, 181 existing findings, 0 new groups |
| Production bundle check | The fixture data (`fixture-dev-01`, its French text and the audio path) is **absent** from `dist/`. Only the dead JSX string `Development Fixture` remains (N1). Round-1 B1 is fixed. |

## Round-1 disposition
| ID | Status |
| --- | --- |
| B1 dev fixture in production | **Fixed.** `content/read-along.fixture.ts` is loaded only through a dynamic import behind `import.meta.env.DEV`, and the build output confirms it is tree-shaken. |
| B2 lint gate | **Fixed.** `threeSentences` is used, and lint:baseline is clean. |
| S1 play() rejection | **Fixed.** `playErrorStatus` maps AbortError and NotAllowedError to `idle`, with unit tests. |
| S2 AudioContext leak | **Fixed.** The context is closed and refs are cleared on cleanup. |
| S3 iOS readiness | **Fixed in code** (`loadedmetadata` counts as ready). It still needs a real-iPhone check in the M3 phone QA. |
| S4 focus | **Half fixed.** The heading gets focus when the player opens. Restoring focus on Back does not work; see S1 below. |
| S5 duplicated fixture JSX | **Fixed.** |
| S6 `.gitignore` | **Fixed.** The narrow `/docs/creative/read-along/bakeoff/clips/` rule is back, and `/assets/` is ignored. |
| S7 behaviour tests | **Mostly fixed.** `narratorFrame` and `playErrorStatus` are pure functions with unit tests. Some brittle source regexes remain (N4). |
| N1–N9 | Fixed, apart from the second half of N6 (re-rendering every frame; N3 below). |

## Findings

### Blocker

**B1. Two shared repo-wide check gates were weakened to work around this sandbox, and both now give false or broken results for Codex and for clean clones.** `package.json:12-13`, `scripts/worker-types.mjs:1-10`
- `"test"` went from `npm run build && npm run test:unit` to `npm run test:unit`. CLAUDE.md and AGENTS.md describe `npm test` as building first. `tests/rendered-html.test.mjs:120,251,306` imports `dist/server/index.js`, so `npm test` now checks whatever stale build is on disk, or fails to import on a clean checkout. A green result no longer proves that the current source renders, or that the 401/403 auth codes are right.
- `scripts/worker-types.mjs` no longer generates `worker-configuration.d.ts`. It now only checks that the file exists, and its comment says the file "is committed". It is not: `.gitignore:49` ignores `/worker-configuration.d.ts`, and `git ls-files` returns nothing. On any fresh clone (Codex, a new machine, CI) `npm run typecheck` now fails with "Missing worker-configuration.d.ts". If an old copy is lying around, typecheck uses outdated Worker types without any warning.
- Neither change belongs to the Read Along milestone. Both change a contract that AGENTS.md shares with Codex, but AGENTS.md was not updated.
- **Fix:** revert both files to their `8d18103` versions. If the pipeline sandbox can't spawn workerd or build, handle that in the pipeline: run `npm run test:unit` there and say so in the QA report. Alternatively, make `worker-types.mjs` try generation first and fall back to an existing file only when the spawn fails with `EPERM`, printing a warning, and keep `"test"` building. If the owner really wants committed Worker types, remove the `.gitignore:49` rule, commit the file, and record that decision in AGENTS.md.

### Should fix

**S1. Focus is not restored on Back. The ref is never attached.** `app/read-along.tsx:225`, `:250-255`, `:316`, `:335`
- `selectedBtnRef` is created and focused, but no `<button className="read-along-passage-btn">` passes `ref={selectedBtnRef}`. So `selectedBtnRef.current` is always `null`, and keyboard and screen-reader focus still drops to `<body>` after "Choose another passage". The commit message claims round-1 S4 is fixed.
- **Fix:** on both passage buttons, add `ref={passage.id===selectedPassageId?selectedBtnRef:undefined}`. The `view==="play"` branch of the effect is empty, so drop it.
- **Test:** add a source check that the ref is attached, e.g. `/ref=\{passage\.id===selectedPassageId\?selectedBtnRef/`. Better still, cover it in the M3 manual keyboard pass.

**S2. 37 lines of commented-out dead code are committed.** `app/read-along.tsx:10-48` (`/* DEV_FIXTURE_REMOVED … */`)
- The block is an obsolete copy of the fixture (with the old `var(--muted)` accent) and is now duplicated in `content/read-along.fixture.ts`. Anyone grepping for `import.meta.env.DEV` or `er-b1-erdtree.mp3` will be misled. The test `assert.match(view,/import\.meta\.env\.DEV/)` at `tests/read-along.test.mjs:852` can also be satisfied by this comment.
- **Fix:** delete lines 10-48. The guard test at `tests/read-along.test.mjs:958-962` already pins the real guard.
- `DevFixture` is declared both in `app/read-along.tsx:49` and in `content/read-along.fixture.ts:3`. Export it from one place, using `import type`.

**S3. A third party's email address is committed to the repo.** `docs/intake/a-loreille/export-2026-11.txt:2`
- The raw inbox export contains the submitter's personal email. The sanitised `raw/fb-5ac65a39b57b.md` already holds the request without it. Personal data in git history is hard to remove later, and the export adds nothing that isn't already in the sanitised file.
- **Fix:** remove `export-2026-11.txt` from the commit, or redact the address. Add `docs/intake/**/export-*.txt` to `.gitignore` so future raw exports stay local.

**S4. If Web Audio setup fails partway, an `AudioContext` is left open.** `app/use-read-along-audio.ts:124-135`
- If `createMediaElementSource` throws after `new AudioContext()` succeeds (e.g. Safari quirks, or the element is already bound), the context is never stored in `contextRef`, so cleanup never closes it. Each Play then creates another one, and browsers cap live contexts (about 6 in older Chrome and Safari).
- **Fix:** declare `let context:AudioContext|undefined` outside the `try`, and in `catch` run `void context?.close()`. Optionally set a `webAudioFailedRef` so the code doesn't try again on every Play.

### Nit
- **N1.** `app/read-along.tsx:309-323`: the fixture card's JSX (including "Development Fixture") still ships in production, unreachable because `devFixtures` is always `[]`. To strip it completely, guard the render too: `{import.meta.env.DEV&&devFixtures.length>0&&…}`.
- **N2.** `content/read-along.fixture.ts:24-33`: the dev fixture plays the real `er-b1-erdtree.mp3` under unrelated text with made-up 12 s timings, so dev highlighting will look wrong and could confuse QA. Either point it at the real `er-b1-erdtree` sentences from `docs/creative/read-along/catalogue.json`, or label the title "(timings not matched)".
- **N3.** `app/use-read-along-audio.ts:84`: `setLevel` runs on every animation frame, so the whole player (transcript included) re-renders at 60 fps. Round-1 N6, second half. Store the RMS in a ref and only call `setLevel` when the `mouthFrame` bucket changes, or throttle it to about 15 Hz.
- **N4.** `tests/read-along.test.mjs:822,835,938,941`: regexes like `/status.*playing.*timeMs.*level/`, `/disabled/` and `/Transcript.*sentences.*activeIndex/` match by accident and break on harmless reformatting. Prefer the pure-function tests already added, and keep the regexes for wiring only.
- **N5.** `types/vite-env.d.ts`: a hand-written `ImportMeta.env` declaration. Prefer `/// <reference types="vite/client" />`, since Vite is already a dependency. Then `MODE`, `PROD` and so on are typed correctly too, and nothing drifts if another file adds Vite env types.
- **N6.** `app/read-along.tsx:79`: `alt={world.narrator.alt}` sits inside `aria-hidden="true"`, so the alt text is never announced. Since the narrator is decorative, use `alt=""`, or drop `aria-hidden` if the art should be described.
- **N7.** `app/read-along.tsx:60-66`: the `typeof window==="undefined"` check inside `useEffect` can never be true. Remove it.
- **N8.** 12 MP3s (~5.0 MB) and 30 WebP sprites (~3 MB) were committed in M2, before task 6 wires them into the catalogue. They are within the design's size budget and the owner approved them on 2026-11-12, so this is fine. But `content/read-along.ts` is still `worlds: []`, so the assets are unreferenced until M3. Make sure task 6 adds the file-existence test.

## Security
- No new network calls besides static assets. No AI or model calls from the browser, no `fetch`, and no secrets.
- No user input reaches the DOM or URLs. The backdrop URL is passed through `JSON.stringify` before use in CSS. All asset paths come from authored static content.
- IP: the fixture and committed docs are original French prose. I found no quoted in-game strings in the code paths under review.
- Personal data: see S3.
- No new dependencies.

## Design conformance
- **Task 3:** the hook contract `{status, playing, timeMs, level, play, pause, retry}` matches. Play/Pause passage labels, an always-visible transcript with a single `aria-current` sentence (none when paused or ended), "Preparing audio…" with disabled Play, and the error state with **Try again** / **Choose another passage** all match the spec copy. The fixture is not in the catalogue and not in production, as required.
- **Task 4:** RMS picks closed/half/open, the narrator returns to idle when paused or ended, reduced motion and missing mouth frames give a static idle, and accent and backdrop go through CSS custom properties. All of this matches.
- **Folder layout:** matches. `content/read-along.fixture.ts` is dev-only, which is acceptable.
- **Out of design scope:** the `package.json` and `scripts/worker-types.mjs` changes (B1), and the intake export (S3).

## Verdict
The feature code is in good shape. Every round-1 learner-facing blocker is resolved, and the build confirms the fixture data is not shipped. However, this milestone also changed two shared repo-wide check gates in ways that give false greens (stale-build `npm test`) or break fresh clones (typecheck needs an untracked, git-ignored file) (B1). Back-focus restoration is still not wired up (S1). Revert or repair B1, and fix S1–S3 (all small), then this can be approved.

REQUEST CHANGES
