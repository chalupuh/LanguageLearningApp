"use client";

import { useRef, useState } from "react";
import { swedishNouns, swedishSentences } from "../content/swedish-lab";
import { sentenceAnswerIsCorrect } from "../lib/swedish-lab";
import { SwedishPlayback, type SwedishLabAudio } from "./swedish-listening-exercises";

export default function SwedishWords({ completed, familiar, audio, onComplete, onToggleNoun }: {
  completed: string[];
  familiar: string[];
  audio: SwedishLabAudio;
  onComplete: (id: string) => void;
  onToggleNoun: (id: string) => void;
}) {
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [chosen, setChosen] = useState<number[]>([]);
  const [result, setResult] = useState<"" | "right" | "wrong">("");
  const [model, setModel] = useState(false);
  const [nounIndex, setNounIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const sentence = swedishSentences[sentenceIndex];
  const noun = swedishNouns[nounIndex];
  const words = chosen.map(index => sentence.tokens[index]);
  const expected = sentence.answers[0];
  const mistake = words.findIndex((word, index) => word !== expected[index]);
  const bankOrder = sentence.tokens.map((_, index) => (index + 1) % sentence.tokens.length);
  const modelText = expected.join(" ") + (sentence.prompt.endsWith("?") ? "?" : ".");

  function check() {
    const correct = sentenceAnswerIsCorrect(words, sentence.answers);
    setResult(correct ? "right" : "wrong");
    if (correct) onComplete(sentence.id);
  }

  function nextSentence() {
    audio.stop();
    setSentenceIndex(index => (index + 1) % swedishSentences.length);
    setChosen([]);
    setResult("");
    setModel(false);
    requestAnimationFrame(() => prompt.current?.focus());
  }

  function moveNoun(offset: number) {
    audio.stop();
    setNounIndex(index => (index + offset + swedishNouns.length) % swedishNouns.length);
    setFlipped(false);
  }

  return <div className="lab-section">
    <div className="lab-section-heading"><div><h2>Build a Swedish sentence</h2><p>Tap the chunks in order. Tap a chosen chunk to put it back.</p></div></div>
    <div className="builder-grid">
      <article className="sentence-builder">
        <header><span>Sentence {sentenceIndex + 1} of {swedishSentences.length}</span>{completed.includes(sentence.id) && <small>✓ Practised</small>}</header>
        <h3 className="builder-prompt" ref={prompt} tabIndex={-1}>{sentence.prompt}</h3>
        <div className="sentence-target" role="group" aria-label="Your sentence">
          {words.length ? words.map((word, position) => <button lang="sv" key={chosen[position]} onClick={() => {
            setChosen(items => items.filter((_, index) => index !== position));
            setResult("");
          }}>{word}</button>) : <span>Tap a Swedish chunk to start.</span>}
        </div>
        <div className="word-bank" role="group" aria-label="Available Swedish chunks">
          {bankOrder.map(index => <button key={index} lang="sv" aria-disabled={chosen.includes(index)} onClick={() => {
            setChosen(items => items.includes(index) ? items : [...items, index]);
            setResult("");
          }}>{sentence.tokens[index]}</button>)}
        </div>
        <div role="status" className={result ? `builder-result ${result}` : undefined}>
          {result === "right" && <p>That works. {sentence.note}</p>}
          {result === "wrong" && <p>{mistake === 0 ? <>Start with <b lang="sv">{expected[0]}</b>.</> : mistake > 0
            ? <>Put <b lang="sv">{expected[mistake]}</b> after <b lang="sv">{expected[mistake - 1]}</b>.</> : sentence.note}</p>}
        </div>
        <footer className="swedish-practice-actions">
          <button className="lab-text-button" onClick={() => { setChosen([]); setResult(""); }}>Reset</button>
          {result !== "right" && <button className="lab-primary" disabled={words.length !== sentence.tokens.length} onClick={check}>Check sentence</button>}
          <button className={result === "right" ? "lab-primary" : "lab-text-button"} onClick={nextSentence}>
            {result === "right" ? "Next sentence" : "Skip sentence"}
          </button>
        </footer>
      </article>
      <aside className="grammar-note">
        <h3>Hear an example</h3><p>See how the chunks fit together, then try building the sentence.</p>
        <button className="lab-listen" aria-expanded={model} onClick={() => { if (model) audio.stop(); setModel(value => !value); }}>
          {model ? "Hide example" : "Show example"}
        </button>
        {model && <><p lang="sv">{modelText}</p>
          <SwedishPlayback audio={audio} id={sentence.id} label="example" onPlay={rate => void audio.play(modelText, rate, { id: sentence.id })} /></>}
      </aside>
    </div>
    <div className="noun-workshop">
      <div className="lab-section-heading compact"><div><h2>Practise nouns with en and ett</h2></div><p>{familiar.length} of {swedishNouns.length} marked familiar</p></div>
      <div className="noun-layout">
        <div className={`noun-card ${flipped ? "flipped" : ""}`}>
          <div><span>{noun.group}</span><small>Card {nounIndex + 1} of {swedishNouns.length}</small></div>
          <button aria-expanded={flipped} onClick={() => { if (flipped) audio.stop(); setFlipped(value => !value); }}>
            {flipped ? <><strong lang="sv">{noun.article} {noun.noun}</strong><em>Hide noun</em></>
              : <><strong>{noun.meaning}</strong><p>En or ett?</p><em>Show noun</em></>}
          </button>
        </div>
        {flipped && <div className="noun-example">
          <p lang="sv">{noun.example}</p><p>{noun.translation}</p>
          <SwedishPlayback audio={audio} id={noun.id} label="noun example" onPlay={rate => void audio.play(noun.example, rate, { id: noun.id })} />
          {"context" in noun && <p>{noun.context}</p>}
          <details><summary>See other forms</summary><p><span lang="sv">{noun.definite}</span> means “the {noun.meaning}.” The plural is <span lang="sv">{noun.plural}</span>.</p></details>
        </div>}
        <div className="noun-controls">
          <button onClick={() => moveNoun(-1)}>Previous noun</button>
          <button className={familiar.includes(noun.id) ? "known" : ""} aria-pressed={familiar.includes(noun.id)}
            disabled={!flipped} onClick={() => onToggleNoun(noun.id)}>
            {familiar.includes(noun.id) ? "Marked familiar" : "Mark familiar"}
          </button>
          <button onClick={() => moveNoun(1)}>Next noun</button>
        </div>
      </div>
    </div>
  </div>;
}
