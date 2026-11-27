"use client";

import { useRef, useState } from "react";
import { swedishDictations, swedishSounds } from "../content/swedish-lab";
import { evaluateSwedishDictation, swedishDictationLetterCorrections } from "../lib/swedish-lab";

export type SwedishLabAudio = {
  active: string;
  activeRate: number;
  busy: string;
  play: (text: string, rate?: number, options?: { id: string; onStart?: () => void }) => Promise<void>;
  stop: () => void;
};

type PracticeProps = { audio: SwedishLabAudio; completed: string[]; onComplete: (id: string) => void };
const swedishLetters = ["å", "ä", "ö", "Å", "Ä", "Ö"];

export function SwedishPlayback({ audio, id, label, onPlay }: {
  audio: SwedishLabAudio;
  id: string;
  label: string;
  onPlay: (rate: number) => void;
}) {
  return <div className="lab-playback" aria-busy={audio.busy === id}>
    {[1, .8].map(rate => {
      const current = audio.active === id && audio.activeRate === rate;
      return <button key={rate} className="lab-listen" aria-disabled={audio.busy === id}
        onClick={() => { if (audio.busy !== id) onPlay(rate); }}>
        {current ? `Stop ${label}` : `Play ${label}`}{rate < 1 ? " slowly" : ""}
      </button>;
    })}
    {audio.busy === id && <span role="status">Loading audio…</span>}
  </div>;
}

export function SoundPairs({ audio, completed, onComplete }: PracticeProps) {
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState<0 | 1 | null>(null);
  const [heard, setHeard] = useState(false);
  const [result, setResult] = useState<"" | "retry" | "correct" | "revealed">("");
  const heading = useRef<HTMLHeadingElement>(null);
  const item = swedishSounds[index];
  const quizId = `${item.id}-quiz`;
  const resolved = result === "correct" || result === "revealed";

  function getTarget() {
    const next = target ?? (Math.random() < .5 ? 0 : 1);
    if (target === null) setTarget(next);
    return next;
  }

  function choose(choice: number) {
    if (!heard || resolved) return;
    if (choice === target) {
      setResult("correct");
      onComplete(item.id);
    } else setResult("retry");
  }

  function nextContrast() {
    audio.stop();
    setIndex(value => (value + 1) % swedishSounds.length);
    setTarget(null);
    setHeard(false);
    setResult("");
    requestAnimationFrame(() => heading.current?.focus());
  }

  return <article className="sound-practice">
    <header><div>
      <span>Pair {index + 1} of {swedishSounds.length}</span>
      <h3 ref={heading} tabIndex={-1}>{item.focus}</h3>
    </div>{completed.includes(item.id) && <small>✓ Practised</small>}</header>
    <p>Listen to both examples. Then match the mystery clip to one of the words.</p>
    <div className="sound-examples">
      {item.examples.map(({ word, meaning }, index) => {
        const id = `${item.id}-example-${index}`;
        return <div className="sound-example" key={word}>
          <strong lang="sv">{word}</strong><span>{meaning}</span>
          <button className="lab-listen" onClick={() => { if (audio.busy !== id) void audio.play(word, 1, { id }); }} aria-disabled={audio.busy === id}>
            {audio.busy === id ? "Loading audio for" : audio.active === id ? "Stop" : "Play"} <span lang="sv">{word}</span>
          </button>
        </div>;
      })}
    </div>
    <div className="sound-question">
      <h4 id="swedish-sound-question">Which word did you hear?</h4>
      <SwedishPlayback audio={audio} id={quizId} label="mystery clip" onPlay={rate => {
        const example = item.examples[getTarget()];
        void audio.play(example.word, rate, { id: quizId, onStart: () => setHeard(true) });
      }} />
      {heard && <div className="choice-row" role="group" aria-labelledby="swedish-sound-question">
        {item.examples.map(({ word }, choice) => <button key={word} lang="sv" aria-disabled={resolved}
          className={resolved && choice === target ? "right" : undefined} onClick={() => choose(choice)}>{word}</button>)}
      </div>}
      <div className={result ? "sound-tip" : undefined} role="status">
        {result === "retry" && <><strong>Try once more.</strong><p>{item.tip}</p></>}
        {resolved && target !== null && <><strong>{result === "correct" ? "You matched" : "The mystery word was"} <span lang="sv">{item.examples[target].word}</span>.</strong><p>{item.tip}</p></>}
      </div>
      {!resolved && <button className="lab-text-button" onClick={() => { getTarget(); audio.stop(); setResult("revealed"); }}>Show word</button>}
    </div>
    <button className="lab-primary" onClick={nextContrast}>{resolved ? "Next sound pair" : "Skip to next pair"}</button>
  </article>;
}

export function Dictation({ audio, completed, onComplete }: PracticeProps) {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"" | ReturnType<typeof evaluateSwedishDictation>>("");
  const [answerVisible, setAnswerVisible] = useState(false);
  const [usedAnswer, setUsedAnswer] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const item = swedishDictations[index];
  const corrections = result === "marks" ? swedishDictationLetterCorrections(input, item.text) : [];

  function check() {
    if (!input.trim() || result === "correct") return;
    const next = evaluateSwedishDictation(input, item.text);
    setResult(next);
    if (next === "correct" && !usedAnswer) onComplete(item.id);
  }

  function insertLetter(letter: string) {
    const textarea = field.current;
    if (!textarea) return;
    const { selectionStart, selectionEnd } = textarea;
    textarea.setRangeText(letter, selectionStart, selectionEnd, "end");
    setInput(textarea.value);
    setResult("");
    textarea.focus({ preventScroll: true });
  }

  function nextDictation() {
    audio.stop();
    setIndex(value => (value + 1) % swedishDictations.length);
    setInput("");
    setResult("");
    setAnswerVisible(false);
    setUsedAnswer(false);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return <article className="dictation-practice">
    <header><span>Dictation {index + 1} of {swedishDictations.length}</span>{completed.includes(item.id) && <small>✓ Practised</small>}</header>
    <h3 ref={heading} tabIndex={-1}>Type what you hear</h3>
    <p>Replay as often as you need. Capital letters and punctuation are optional.</p>
    <SwedishPlayback audio={audio} id={item.id} label="sentence" onPlay={rate => void audio.play(item.text, rate, { id: item.id })} />
    <form onSubmit={event => { event.preventDefault(); check(); }}>
      <label htmlFor="swedish-dictation">Your Swedish</label>
      <textarea id="swedish-dictation" ref={field} lang="sv" value={input} spellCheck={false} autoCorrect="off"
        onChange={event => { setInput(event.target.value); setResult(""); }} />
      <div className="special-letters" role="group" aria-label="Insert a Swedish letter">
        {swedishLetters.map(letter => <button type="button" key={letter} lang="sv" onClick={() => insertLetter(letter)}>{letter}</button>)}
      </div>
      <div className={result ? `dictation-result ${result}` : undefined} role="status">
        {result === "correct" && <><strong>{usedAnswer ? "Your spelling matches the revealed sentence." : "That spelling is right."}</strong><p>{item.meaning}</p></>}
        {result === "marks" && <><strong>Check these letters</strong><ul>{corrections.map(({ actual, expected, word }, index) =>
          <li key={index}>Change <span lang="sv">{actual}</span> to <b lang="sv">{expected}</b> in <span lang="sv">{word}</span>.</li>)}</ul></>}
        {result === "retry" && <p>Listen again. Try playing it slowly and typing the words you recognize.</p>}
      </div>
      <footer>
        {result !== "correct" && <button type="submit" className="lab-primary" disabled={!input.trim()}>Check spelling</button>}
        {result === "correct" || usedAnswer
          ? <button type="button" className="lab-primary" onClick={nextDictation}>Next dictation</button>
          : <button type="button" className="lab-text-button" onClick={nextDictation}>Skip sentence</button>}
      </footer>
    </form>
    <div className="dictation-transcript">
      <button className="lab-text-button" aria-expanded={answerVisible} onClick={() => {
        setAnswerVisible(!answerVisible);
        if (!answerVisible) setUsedAnswer(true);
      }}>{answerVisible ? "Hide sentence" : "Show sentence"}</button>
      {answerVisible && <><p lang="sv">{item.text}</p><p>{item.meaning}</p></>}
    </div>
  </article>;
}
