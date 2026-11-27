"use client";

import { useEffect, useRef, useState } from "react";
import { swedishStarterClips as clips, swedishStarterTitle } from "../content/swedish-starter";
import { nextSwedishStarterStep, swedishStarterSteps, type SwedishStarterProgress } from "../lib/swedish-starter";
import "./swedish-starter.css";

type Clip = keyof typeof clips;
type Step = typeof swedishStarterSteps[number];
export type SwedishStarterAction = { label: string; destination: "swedish-start" | "swedish-review" };

export function SwedishStarterCard({ action, onOpen }: {
  action: SwedishStarterAction;
  onOpen: (destination: SwedishStarterAction["destination"]) => void;
}) {
  return <article className="swedish-starter-card">
    <div>
      <p className="eyebrow">New to Swedish</p>
      <h2>{swedishStarterTitle}</h2>
      <p>Hear a greeting and try your first reply.</p>
    </div>
    <button className="swedish-starter-primary" onClick={() => onOpen(action.destination)}>{action.label}</button>
  </article>;
}

export default function SwedishStarter({ progress, review, onAdvance, onReview, onLeave, onConversation }: {
  progress: SwedishStarterProgress;
  review: boolean;
  onAdvance: (step: Step) => void;
  onReview: (supported: boolean) => void;
  onLeave: () => void;
  onConversation: () => void;
}) {
  const [replayStep, setReplayStep] = useState<Step | "finished" | null>(null);
  const [reviewFinished, setReviewFinished] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState<"correct" | "retry" | "">("");
  const [neededHelp, setNeededHelp] = useState(false);
  const [active, setActive] = useState<{ clip: Clip; rate: number } | null>(null);
  const [audioError, setAudioError] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const playback = useRef(0);
  const step = replayStep ?? nextSwedishStarterStep(progress);
  const finished = review ? reviewFinished : step === "finished";
  const ordinal = step === "finished" ? 3 : swedishStarterSteps.indexOf(step) + 1;

  useEffect(() => {
    heading.current?.focus();
    const player = audio.current;
    return () => player?.pause();
  }, [step, finished]);

  function play(clip: Clip, rate: number) {
    const player = audio.current;
    if (!player) return;
    const attempt = ++playback.current;
    if (active?.clip === clip && active.rate === rate && !player.paused) {
      player.pause();
      setActive(null);
      return;
    }
    if (player.getAttribute("src") !== clips[clip].audio) player.src = clips[clip].audio;
    else if (player.paused) player.currentTime = 0;
    player.playbackRate = rate;
    setAudioError(false);
    setActive({ clip, rate });
    void player.play().catch(() => {
      if (attempt !== playback.current) return;
      setActive(null);
      setAudioError(true);
    });
  }

  function audioButtons(clip: Clip, label: string) {
    return <div className="swedish-starter-audio">
      {[1, 0.8].map(rate => <button key={rate} onClick={() => play(clip, rate)}>
        {active?.clip === clip && active.rate === rate ? `Pause ${label}` : `Play ${label}${rate === 1 ? "" : " slowly"}`}
      </button>)}
    </div>;
  }

  function resetStep() {
    playback.current++;
    audio.current?.pause();
    setActive(null);
    setAudioError(false);
    setAnswer("");
    setRevealed(false);
    setNeededHelp(false);
  }

  function advance(current: Step) {
    resetStep();
    if (replayStep === null) onAdvance(current);
    else setReplayStep(swedishStarterSteps[swedishStarterSteps.indexOf(current) + 1] ?? "finished");
  }

  function choose(correct: boolean) {
    if (answer === "correct") return;
    setAnswer(correct ? "correct" : "retry");
    if (!correct) setNeededHelp(true);
  }

  function toggleHelp() {
    setRevealed(value => !value);
    setNeededHelp(true);
  }

  const title = finished
    ? review ? "Greeting review complete" : "You practised giving your name"
    : review ? "Whose name did you hear?"
      : step === "greeting" ? swedishStarterTitle
        : step === "meaning" ? "What does the question mean?" : "How would you answer?";

  return <section className="swedish-starter" aria-labelledby="swedish-starter-heading">
    <div className="swedish-starter-toolbar">
      <button onClick={onLeave}>Back to Learn</button>
      <span>{review ? "Greeting review" : finished ? "Starter complete" : `Step ${ordinal} of 3`}</span>
    </div>
    <div className="swedish-starter-lesson">
      <h1 id="swedish-starter-heading" ref={heading} tabIndex={-1}>{title}</h1>
      {/* Every audio-only clip has a transcript above or an explicit transcript reveal. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audio} preload="none" onEnded={() => setActive(null)} onPause={event => {
        if (event.currentTarget.paused) setActive(null);
      }} />
      {finished ? <>
        <p>Use <span lang="sv">Hej, jag heter …</span> to say hello and give your name.</p>
        <button className="swedish-starter-primary" onClick={onConversation}>Try a short conversation</button>
        {!review && <button className="swedish-starter-text" onClick={() => { resetStep(); setReplayStep("greeting"); }}>Practise again</button>}
      </> : review ? <>
        <p>Listen, then choose the name you hear.</p>
        {audioButtons("erik", "introduction")}
        <button className="swedish-starter-text" onClick={toggleHelp} aria-expanded={revealed}>{revealed ? "Hide transcript" : "Show transcript"}</button>
        {revealed && <p lang="sv">{clips.erik.text}</p>}
        <div className="swedish-starter-choices" aria-label="Choose a name" role="group">
          <button onClick={() => choose(false)} aria-disabled={answer === "correct"}>Anna</button>
          <button onClick={() => choose(true)} aria-disabled={answer === "correct"}>Erik</button>
        </div>
        <p role="status">{answer === "correct" ? "Yes, Erik introduced himself." : answer === "retry" ? "Try again. Listen for the last word." : ""}</p>
        {answer === "correct" && <button className="swedish-starter-primary" onClick={() => { onReview(neededHelp); resetStep(); setReviewFinished(true); }}>Finish review</button>}
      </> : step === "greeting" ? <>
        <p>Listen to Anna say hello and introduce herself.</p>
        <div className="swedish-starter-phrases">
          {(["hello", "anna"] as const).map((clip, index) => <div key={clip}>
            <p lang="sv">{clips[clip].text}</p>
            {revealed && <p>{clips[clip].meaning}</p>}
            {audioButtons(clip, index === 0 ? "greeting" : "introduction")}
          </div>)}
        </div>
        <button className="swedish-starter-text" aria-expanded={revealed} onClick={toggleHelp}>{revealed ? "Hide English meanings" : "Show English meanings"}</button>
        <button className="swedish-starter-primary" onClick={() => advance("greeting")}>Continue</button>
      </> : step === "meaning" ? <>
        <p>Listen to Anna’s question, then choose its English meaning.</p>
        {audioButtons("question", "question")}
        <button className="swedish-starter-text" onClick={toggleHelp} aria-expanded={revealed}>{revealed ? "Hide transcript" : "Show transcript"}</button>
        {revealed && <p lang="sv">{clips.question.text}</p>}
        <div className="swedish-starter-choices" role="group" aria-label="Choose the meaning">
          <button onClick={() => choose(true)} aria-disabled={answer === "correct"}>{clips.question.meaning}</button>
          <button onClick={() => choose(false)} aria-disabled={answer === "correct"}>Where are you from?</button>
        </div>
        <p role="status">{answer === "correct" ? "Yes, Anna is asking for your name." : answer === "retry" ? "Listen again. The question is about someone’s name." : ""}</p>
        {answer === "correct" && <button className="swedish-starter-primary" onClick={() => advance("meaning")}>Continue</button>}
      </> : <>
        <p>Anna asks <span lang="sv">{clips.question.text}</span> Choose a reply that gives a name.</p>
        {audioButtons("question", "question")}
        <div className="swedish-starter-choices" role="group" aria-label="Choose a reply">
          <button lang="sv" onClick={() => choose(false)} aria-disabled={answer === "correct"}>Tack!</button>
          <button lang="sv" onClick={() => choose(true)} aria-disabled={answer === "correct"}>{clips.erik.text}</button>
        </div>
        {answer !== "correct" && <button className="swedish-starter-text" onClick={toggleHelp} aria-expanded={revealed}>{revealed ? "Hide English meanings" : "Show English meanings"}</button>}
        {revealed && answer !== "correct" && <p>Thank you! / {clips.erik.meaning}</p>}
        <p role="status">{answer === "correct" ? clips.erik.meaning : answer === "retry" ? "Tack means “thank you.” Choose the reply that gives a name." : ""}</p>
        {answer === "correct" && <>
          {audioButtons("erik", "reply")}
          <p>Try saying <span lang="sv">Jag heter …</span> with your own name.</p>
          <button className="swedish-starter-primary" onClick={() => advance("reply")}>Finish lesson</button>
        </>}
      </>}
      {audioError && <p role="alert">Audio couldn’t play. Try again or use the text to continue.</p>}
    </div>
  </section>;
}
