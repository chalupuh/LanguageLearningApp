# Read Along voice bake-off: results

Date: 2026-11-12. Hardware: RTX 5090 (shared with Ollama and ComfyUI during the run). Samples: `samples.md` (B1 93 words, B2 137 words). Clips: `clips/<engine>-<voice>-<b1|b2>.mp3` (mono, 64 kbps, 24 kHz, loudness-normalised).

## How to read this

- **WER**: faster-whisper large-v3 (French), compared with the source text after lowercasing and stripping punctuation. 0 = every word recognised. Over about 0.05 means audible mistakes; over about 0.10 means unusable.
- **Speed**: generation time divided by audio length (RTF); lower is faster. Pessimistic, because the GPU was busy with other jobs for much of the run. Kokoro, F5 and XTTS would be faster on an idle GPU; Chatterbox and Fish were never fast.
- **Listening notes**: I cannot listen. These are measured facts (median pitch F0, pitch variation, Whisper errors) plus what the transcripts show. They are not a judgement of taste. The owner's wife judges the sound.
- **Important**: the F5, Chatterbox and Fish 'damien/viktor/baldur' voices are cloned from short clips of the XTTS speakers of the same name, so they share a base timbre. Comparing them mostly compares the engines' pacing and expressiveness, not different people.
- **Shortlist** = passes the intelligibility filter (WER 0.02 or lower on both clips) and covers each working engine. The final pick is hers, not mine.

## Results

| Engine | Voice | Licence | WER B1 | WER B2 | Speed (RTF B1 / B2) | Median pitch (B1) | Listening notes | Shortlist |
|---|---|---|---|---|---|---|---|---|
| Kokoro-82M v1.0 | ff_siwis (only French voice; speed 1.0) | Apache-2.0 (voice trained on CC-BY SIWIS) | 0.000 | 0.000 | 0.66 / 0.09 | 213 Hz | Female/light register (median F0 about 207 Hz). Cleanest and by far the fastest, but not grave. | YES |
| Kokoro-82M v1.0 | ff_siwis at speed 0.85 | Apache-2.0 | 0.019 | 0.000 | 0.12 / 0.09 | 210 Hz | Same voice, slower; calmer pace, still light register. | no |
| XTTS-v2 | built-in speaker 'Damien Black' | Coqui Public Model Licence (non-commercial) | 0.019 | 0.000 | 2.61 / 2.13 | 91 Hz | Deep male (about 91 Hz), steady delivery, no transcription errors. | YES |
| XTTS-v2 | built-in speaker 'Viktor Eka' | Coqui Public Model Licence (non-commercial) | 0.000 | 0.000 | 2.35 / 2.42 | 135 Hz | Mid male (about 135 Hz), more pitch movement (wider F0 spread), clean. | YES |
| XTTS-v2 | built-in speaker 'Baldur Sanjin' | Coqui Public Model Licence (non-commercial) | 0.000 | 0.366 | 2.48 / 2.97 | 92 Hz | Deep male (about 92 Hz) but B2 repeated one sentence and dropped two (WER 0.37). Rejected. | no |
| F5-TTS, French fine-tune (RASPIAUDIO) | cloned from the XTTS Damien reference | Code MIT; weights CC-BY-NC-4.0 | 0.000 | 0.006 | 1.05 / 0.47 | 94 Hz | Deep male (about 95 Hz), brisk natural pacing, flatter intonation. Raw wav peaks clip (fixed by loudness normalisation in the mp3). | YES |
| F5-TTS, French fine-tune (RASPIAUDIO) | cloned from the XTTS Viktor reference | Code MIT; weights CC-BY-NC-4.0 | 0.252 | 0.026 | 0.59 / 0.58 | 125 Hz | B1 contained a hallucinated tail ('le royaume de dieu' repeated) and mispronounced words (WER 0.25). Rejected. | no |
| F5-TTS, French fine-tune (RASPIAUDIO) | cloned from the XTTS Baldur reference | Code MIT; weights CC-BY-NC-4.0 | 0.117 | 0.098 | 0.53 / 0.44 | 100 Hz | Several garbled words in both clips (WER 0.10-0.12). Rejected. | no |
| Chatterbox Multilingual (23 languages) | built-in default voice, exaggeration 0.5 | MIT | 0.058 | 0.046 | 9.62 / 11.86 | 144 Hz | Mid register (about 145-165 Hz), expressive. Small errors: repeated words, one wrong word 'les hommes perdus' (WER 0.05-0.06). Not shortlisted. | no |
| Chatterbox Multilingual (23 languages) | cloned from the XTTS Damien reference, exaggeration 0.4 | MIT | 0.000 | 0.000 | 11.51 / 11.35 | 90 Hz | Deep male (about 90 Hz) with the widest pitch variation of all (F0 spread 37-75 Hz), so probably the most dramatic; zero transcription errors. Slowest local engine. | YES |
| Fish Speech S2-Pro (4B) | cloned from the XTTS Damien reference | Fish Audio Research Licence (research / non-commercial free) | 0.000 | 0.000 | 15.76 / 13.37 | 81 Hz | Deepest and most even (about 81 Hz, very little pitch movement); zero errors. Very slow here. B2 rendered in 3 chunks (a single request ran out of host RAM). | YES |
| Fish Speech S2-Pro (4B) | no reference (model's own voice) | Fish Audio Research Licence | 0.000 | n/a | 12.41 / n/a | 150 Hz | B1 only (about 150 Hz, zero errors). B2 failed twice (server 500: CPU allocator out of memory, even in 3 and 6 chunks). Not shortlisted. | no |

## Engines

| Engine | Result |
|---|---|
| Kokoro | Worked. Only one French voice exists (ff_siwis), light register. Included for speed and as a floor. |
| XTTS-v2 | Worked. Needed torch 2.8 (torchcodec issue on 2.9+). 3 built-in speakers tried; 2 usable. |
| F5-TTS French | Worked (community fine-tune RASPIAUDIO/F5-French-MixedSpeakers-reduced, CC-BY-NC). Needs a reference clip; used XTTS renders. Fast, but unreliable with some references. |
| Chatterbox Multilingual | Worked after fixing a Windows `pkg_resources` import (setuptools<81) and using torch 2.7.1+cu128. Slow (about 10x real time here); crashed once on a CUDA error under GPU contention and was resumed. |
| Fish Speech S2-Pro | Worked for B1, and for B2 only with chunking and a reference voice; the unreferenced B2 failed (out of host RAM in the CPU allocator). Very slow (about 1.5 tokens/s on Windows without compile). |
| OpenAI gpt-4o-mini-tts | Skipped: no OPENAI_API_KEY in the environment (none asked for or stored). |

## Notes for the next step

- Cost to bake 12 passages of about 60-90 s each: Kokoro and F5 take minutes; XTTS about 2x real time; Chatterbox and Fish about 10-15x real time (a few hours for the full set), acceptable as a one-off job.
- Licences are permissive or non-commercial, which matches the never-sold decision. The app is hosted publicly, so check the Fish and Coqui terms on serving generated audio before publishing.
- Rejected clips stay in `clips/` for reference; they are not on the listening page.
- Environments: `C:/Users/goldg/studio-tts/` (venvs kokoro, xtts, f5, chatter, fish; scripts in `work/`). Not in the repo.

## Owner decision (2026-11-12)

Picked: Chatterbox Damien (male, shortlist #2) and Kokoro ff_siwis (female, shortlist #6). OpenAI fallback not needed.
