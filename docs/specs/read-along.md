# Read Along

## Problem & goal

French learners working at B1–B2 need a lower-pressure bridge between reading and the app's listening practice: they should be able to hear a short lore-inspired French passage while reading it, then explain its meaning in their own words. Read Along gives them a clearly bounded, transcript-visible practice loop using pre-baked audio and original, non-quoted retellings of lore from the three owner-approved worlds. The MVP goal is to make this loop reliable and understandable on web and mobile web without adding a live AI or media-generation dependency.

## User stories

- As a B1–B2 French learner, I want to choose a lore world and passage level so that I can practise material appropriate to me.
- As a learner, I want to listen while the full French text remains visible and the current sentence is highlighted so that I can connect what I hear to what I read.
- As a learner, I want a small animated narrator that reflects the selected world's mood so that the activity feels distinct and engaging without distracting from the text.
- As a learner, I want to write a short summary after listening so that I can check my comprehension in my own words.
- As a learner, I want clear recovery actions when content or audio cannot load so that I am never trapped in the activity.

## Acceptance criteria

- Given a learner opens the `readalong` view, when the catalogue has loaded, then they can select one of three worlds and one of four passages in that world: two B1 and two B2.
- Given a learner selects a passage, when its pre-baked audio is available, then the view shows the complete French transcript, a play/pause control, and the selected world's narrator.
- Given a passage is playing, when audio crosses a supplied sentence timing boundary, then exactly the corresponding transcript sentence is visually highlighted; when playback is paused or ends, then no sentence is presented as actively playing.
- Given a learner plays or pauses the passage, when the narrator asset supports mouth states, then its mouth animation responds to audio loudness while playing and returns to idle while paused or finished; reduced-motion preference uses a static narrator.
- Given playback has ended, when the learner submits a non-empty summary in English or French, then the existing `/api/comprehension` endpoint receives it and the resulting feedback is shown in the view.
- Given a learner attempts to submit an empty or whitespace-only summary, when they activate the submission control, then no request is sent and inline guidance asks them to write a summary first.
- Given the catalogue is loading, when the view is opened, then a loading state is announced and no broken controls are shown.
- Given a selected passage's audio or required data is unavailable, when loading fails, then the view identifies the unavailable passage, offers retry and return-to-selection actions, and preserves the learner's selection where possible.
- Given the view is used at the app's phone breakpoint, when the learner opens a passage, then transcript, playback controls, narrator, and summary field remain usable without horizontal scrolling.
- Given the shipped content is inspected, then audio is stored under `public/audio/read-along/`, images under `public/images/read-along/`, and there is no browser-initiated model call or live asset generation.

## Scope

### In scope

- A web `readalong` view, reachable from the existing app navigation.
- Three owner-approved worlds: Elden Ring, Dark Souls, and Tainted Grail.
- Twelve authored French passages total: four per world (two B1 and two B2), each with an always-visible transcript, pre-baked narration audio, and sentence timings.
- One original cartoon narrator asset set and backdrop per world, including idle and mouth-state frames where available.
- Play/pause playback, sentence-synchronised transcript highlighting, reduced-motion behaviour, and an end-of-passage typed summary checked by the existing comprehension endpoint.
- Loading, empty-catalogue, unavailable-audio, submission, and feedback-error states.

### Out of scope

- Live text-to-speech, live image generation, a new AI endpoint, or a new model/provider integration.
- New game worlds, languages other than French, learner-created passages, downloads, sharing, streaks, XP, or a separate progress system.
- Voice selection settings or multiple narrator voices per world.
- Quoting game dialogue, item descriptions, or other in-game text; ripped game audio, art, or music.
- Native iOS or Android apps.

### Later

- Additional passages and worlds after the first twelve are validated with learners.
- Expanded learner feedback, saved summaries, or Read Along-specific progress analytics.

## Platforms & needs

Platforms & needs: web y · iOS n · Android n · accounts/sync n · payments n · external APIs none · Track: Lite

## UX

### Visual foundation

`docs/design-tokens.md` is not present in this repository. Use the existing app token vocabulary where it is available; for Read Along-specific styling, use a minimal light palette: paper `#FFF9F0`, card `#FFFFFF`, ink `#263238`, muted `#64748B`, line `#E8DED0`, and a single world accent supplied by the selected world's asset theme. Use a 16px body size, 14px supporting text, 20px section headings, and 28px page heading; preserve clear contrast and the app's normal focus treatment.

### Screens and states

- **World and passage selection:** Three world cards, each with B1 and B2 passage groups. Empty catalogue state: “Read Along is being prepared. Please check back soon.” Loading state: “Loading Read Along…” Error state: “We couldn’t load Read Along.” with **Try again** and **Back to Today**.
- **Passage player:** World label, title, level, narrator, play/pause control, always-visible transcript with sentence highlight, and summary prompt. Loading-audio state: disabled controls with “Preparing audio…” Error state: “This recording isn’t available right now.” with **Try again** and **Choose another passage**.
- **Summary and feedback:** A labelled multi-line field and disabled-until-valid submit control. Empty-submit message: “Write a short summary before checking it.” Submission state: “Checking your understanding…” Endpoint failure: “We couldn’t check that summary. Your writing is still here—please try again.” Successful feedback uses the response wording supplied by the existing endpoint.

### Main flow

1. Learner opens Read Along · Beta from the French Library or opens Read Along from navigation, then selects a world.
2. Learner chooses a B1 or B2 passage.
3. The passage loads; the learner plays, pauses, and follows the highlighted visible transcript.
4. On completion, the learner writes a short summary in English or French.
5. The learner submits it, reads existing comprehension feedback, and can select another passage.

### Key UX copy

- Page intro: “Listen, read, then tell the story in your own words.”
- Playback control: “Play passage” / “Pause passage”.
- Summary prompt: “Write a short summary in English or French.”
- Submit control: “Check my summary”.
- Selection return: “Choose another passage”.

## Open questions

- Answered (owner, 2026-11-12): lore events, characters and places per game are chosen by creative-director in a lore bible from public lore write-ups; the owner approves passages and art at the Creative Studio asset gate. Assets do not exist yet: the voice bake-off and asset production run as a parallel Creative Studio track, and the owner's wife picks the narrator voices (2–3 per world, OpenAI fallback). The build ships with an empty catalogue until that gate passes (design task 6).
