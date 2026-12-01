"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ContextWord } from "../content/french-context-vocabulary";
import type { PhraseContext } from "../lib/phrase-context";
import { CAPTURE_PLAYBACK_EVENT, captureActive, holdAppPlayback } from "../lib/audio-capture";
import { clipAlignedRecording } from "../lib/passage-speech";
import "./vocabulary-in-context.css";

type Props = {
 words: readonly ContextWord[];
 audioFile?: string;
 source: string;
 saved: readonly string[];
 onSave: (phrase: string, context: PhraseContext) => void;
};

export default function VocabularyInContext({ words, audioFile, source, saved, onSave }: Props) {
 const [active, setActive] = useState("");
 const [notice, setNotice] = useState("");
 const [error, setError] = useState("");
 const request = useRef<AbortController | null>(null);
 const audio = useRef<HTMLAudioElement | null>(null);
 const url = useRef("");
 const stop = useCallback(() => {
  request.current?.abort();
  request.current = null;
  audio.current?.pause();
  audio.current = null;
  if (url.current) URL.revokeObjectURL(url.current);
  url.current = "";
 }, []);

 useEffect(() => {
  const pause = () => { stop(); setActive(""); setNotice(""); };
  window.addEventListener(CAPTURE_PLAYBACK_EVENT, pause);
  return () => {
   window.removeEventListener(CAPTURE_PLAYBACK_EVENT, pause);
   stop();
  };
 }, [stop]);

 const listen = async (word: ContextWord) => {
  if (!audioFile || captureActive()) return;
  const release = holdAppPlayback();
  release();
  const controller = new AbortController();
  request.current = controller;
  setActive(word.phrase);
  setNotice("Preparing the excerpt…");
  setError("");
  const failed = () => {
   if (controller.signal.aborted) return;
   stop();
   setActive("");
   setNotice("");
   setError("This excerpt couldn’t play. Try again or keep reading.");
  };
  try {
   const response = await fetch(audioFile, { signal: controller.signal });
   if (!response.ok) throw Error("Recording unavailable");
   const wave = await response.arrayBuffer();
   if (controller.signal.aborted) return;
   const excerpt = clipAlignedRecording(wave, word.start, word.end);
   url.current = URL.createObjectURL(new Blob([excerpt], { type: "audio/wav" }));
   const player = new Audio(url.current);
   audio.current = player;
   player.onended = () => { if (!controller.signal.aborted) { stop(); setActive(""); setNotice(""); } };
   player.onerror = failed;
   await player.play();
   if (!controller.signal.aborted) setNotice("Playing the original recording.");
  } catch {
   failed();
  }
 };

 return <section aria-label="Vocabulary from this lesson" className="rehearse-card vocabulary-context">
  <ul>
   {words.map(word => <li key={word.phrase}>
    <h2 lang="fr">{word.phrase}</h2>
    <p>{word.meaning}</p>
    <blockquote lang="fr">{word.sentence}</blockquote>
    {word.form && <p><strong>Verb form </strong><span lang="fr">{word.form.infinitive}</span> · {word.form.description}</p>}
    <div className="rehearse-audio">
     {audioFile && word.end > word.start && (active === word.phrase
      ? <button onClick={() => { stop(); setActive(""); setNotice(""); }} aria-label={`Stop excerpt for ${word.phrase}`}>Stop excerpt</button>
      : <button onClick={() => void listen(word)} aria-label={`Hear ${word.phrase} in the lesson`}>Hear in the lesson</button>)}
     <button disabled={saved.includes(word.phrase)} aria-label={`Save phrase ${word.phrase}`} onClick={() => {
      onSave(word.phrase, { sentence: word.sentence, source });
      setNotice(`Saved “${word.phrase}” to Phrase review.`);
     }}>{saved.includes(word.phrase) ? "Saved ✓" : "Save phrase"}</button>
    </div>
   </li>)}
  </ul>
  <p role="status">{notice}</p>
  {error && <p role="alert">{error}</p>}
 </section>;
}
