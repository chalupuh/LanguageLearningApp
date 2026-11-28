"use client";

import { useEffect, useRef, useState } from "react";
import type { SwedishStarterClip, SwedishStarterLesson } from "../content/swedish-starter";
import { nextSwedishStarterStep, swedishStarterSteps, type SwedishStarterProgress, type SwedishStarterAction } from "../lib/swedish-starter";
import "./swedish-starter.css";

type Step = typeof swedishStarterSteps[number];

export function SwedishStarterCard({ lesson, action, onOpen }: {
  lesson: SwedishStarterLesson;
  action: SwedishStarterAction;
  onOpen: (destination: SwedishStarterAction["destination"]) => void;
}) {
  return <article className="swedish-starter-card">
    <div>
      <p className="eyebrow">{lesson.eyebrow}</p>
      <h2>{lesson.title}</h2>
      <p>{lesson.description}</p>
    </div>
    <button className="swedish-starter-primary" onClick={() => onOpen(action.destination)}>{action.label}</button>
  </article>;
}

function StarterPlayback({ clip, label, active, loadingAudio, onPlay }: {
  clip: SwedishStarterClip;
  label: string;
  active: { clip: string; rate: number } | null;
  loadingAudio: string;
  onPlay: (clip: SwedishStarterClip, rate: number) => Promise<void>;
}) {
  const loading = loadingAudio === clip.text;
  return <div className="swedish-starter-audio">
    {[1, 0.8].map(rate => <button key={rate} aria-disabled={loading} onClick={() => { if (!loading) void onPlay(clip, rate); }}>
      {active?.clip === clip.text && active.rate === rate ? `Pause ${label}` : `Play ${label}${rate === 1 ? "" : " slowly"}`}
    </button>)}
    {loading && <span role="status">Loading audio…</span>}
  </div>;
}

export default function SwedishStarter({ lesson, progress, review, loadAudio, onAdvance, onReview, onLeave, onApply, onNextLesson }: {
  lesson: SwedishStarterLesson;
  progress: SwedishStarterProgress;
  review: boolean;
  loadAudio: (text: string) => Promise<Blob>;
  onAdvance: (step: Step) => void;
  onReview: (supported: boolean) => void;
  onLeave: () => void;
  onApply: () => void;
  onNextLesson?: { label: string; open: () => void };
}) {
  const [replayStep, setReplayStep] = useState<Step | "finished" | null>(null);
  const [reviewFinished, setReviewFinished] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [answer, setAnswer] = useState<"correct" | "retry" | "">("");
  const [neededHelp, setNeededHelp] = useState(false);
  const [active, setActive] = useState<{ clip: string; rate: number } | null>(null);
  const [audioError, setAudioError] = useState(false);
  const [heardReview, setHeardReview] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState("");
  const [modelPage, setModelPage] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const playback = useRef({ generation: 0 });
  const objectUrl = useRef("");
  const step = replayStep ?? nextSwedishStarterStep(progress);
  const finished = review ? reviewFinished : step === "finished";
  const ordinal = step === "finished" ? swedishStarterSteps.length : swedishStarterSteps.indexOf(step) + 1;
  const groupSize = lesson.modelGroupSize ?? lesson.models.length;
  const groupCount = Math.ceil(lesson.models.length / groupSize);
  const models = lesson.models.slice(modelPage * groupSize, (modelPage + 1) * groupSize);

  useEffect(() => {
    heading.current?.focus();
    const player = audio.current;
    const playbackSession = playback.current;
    return () => { playbackSession.generation++; player?.pause(); };
  }, [step, finished]);

  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);

  async function play(clip: SwedishStarterClip, rate: number) {
    const player = audio.current;
    if (!player) return;
    const attempt = ++playback.current.generation;
    if (active?.clip === clip.text && active.rate === rate && !player.paused) {
      player.pause();
      setActive(null);
      return;
    }
    setAudioError(false);
    try {
      if (player.dataset.phrase !== clip.text) {
        player.pause();
        setActive(null);
        setLoadingAudio(clip.audio ? "" : clip.text);
        const blob = clip.audio ? null : await loadAudio(clip.text);
        if (attempt !== playback.current.generation) return;
        if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
        objectUrl.current = blob ? URL.createObjectURL(blob) : "";
        player.src = clip.audio ?? objectUrl.current;
        player.dataset.phrase = clip.text;
      } else if (player.paused) player.currentTime = 0;
      player.playbackRate = rate;
      setActive({ clip: clip.text, rate });
      await player.play();
      if (review && attempt === playback.current.generation) {
        setHeardReview(true);
        if (rate < 1) setNeededHelp(true);
      }
    } catch {
      if (attempt !== playback.current.generation) return;
      setActive(null);
      setAudioError(true);
    } finally {
      if (attempt === playback.current.generation) setLoadingAudio("");
    }
  }

  const playbackControls = { active, loadingAudio, onPlay: play };

  function resetStep() {
    playback.current.generation++;
    audio.current?.pause();
    setActive(null);
    setAudioError(false);
    setAnswer("");
    setRevealed(false);
    setNeededHelp(false);
    setHeardReview(false);
    setLoadingAudio("");
  }

  function moveExamples(page: number) {
    playback.current.generation++;
    audio.current?.pause();
    setActive(null);
    setAudioError(false);
    setLoadingAudio("");
    setModelPage(page);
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

  function helpButton(show: string, hide: string) {
    return <button className="swedish-starter-text" onClick={toggleHelp} aria-expanded={revealed}>{revealed ? hide : show}</button>;
  }

  const check = review ? lesson.review : lesson.meaning;
  const reply = lesson.reply;
  const title = finished
    ? review ? `${lesson.reviewTitle} complete` : lesson.completion.title
    : review || step === "meaning" ? check.title
      : step === "greeting" ? lesson.title : "How would you answer?";

  return <section className="swedish-starter" aria-labelledby="swedish-starter-heading">
    <div className="swedish-starter-toolbar">
      <button onClick={onLeave}>Back to Learn</button>
      <span>{review ? lesson.reviewTitle : finished ? "Starter complete" : `Step ${ordinal} of ${swedishStarterSteps.length}`}</span>
    </div>
    <div className="swedish-starter-lesson">
      <h1 id="swedish-starter-heading" ref={heading} tabIndex={-1}>{title}</h1>
      {/* Every audio-only clip has visible text or an explicit transcript reveal. */}
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio ref={audio} preload="none" onEnded={() => setActive(null)} onPause={event => {
        if (event.currentTarget.paused) setActive(null);
      }} />
      {finished ? <>
        <p lang="sv">{lesson.completion.phrase}</p>
        <p>{lesson.completion.cue}</p>
        <div className="swedish-starter-actions">
          {onNextLesson && <button className="swedish-starter-primary" onClick={onNextLesson.open}>{onNextLesson.label}</button>}
          <button className={onNextLesson ? "swedish-starter-text" : "swedish-starter-primary"} onClick={onApply}>{lesson.completion.action}</button>
          {!review && <button className="swedish-starter-text" onClick={() => { resetStep(); setModelPage(0); setReplayStep("greeting"); }}>Practise again</button>}
        </div>
      </> : review || step === "meaning" ? <>
        <p>{check.instruction}</p>
        <StarterPlayback {...playbackControls} clip={check.clip} label={check.label} />
        {helpButton("Show transcript", "Hide transcript")}
        {revealed && <p lang="sv">{check.clip.text}</p>}
        <div className="swedish-starter-choices" role="group" aria-label={review ? "Choose an answer" : "Choose the meaning"}>
          {check.choices.map((choice, index) => <button key={choice} onClick={() => choose(index === check.correct)}
            aria-disabled={answer === "correct"}>{choice}</button>)}
        </div>
        <p role="status">{answer === "correct" ? check.success : answer === "retry" ? check.hint : ""}</p>
        {answer === "correct" && <button className="swedish-starter-primary" onClick={() => {
          if (review) { onReview(neededHelp || !heardReview); resetStep(); setReviewFinished(true); }
          else advance("meaning");
        }}>{review ? "Finish review" : "Continue"}</button>}
      </> : step === "greeting" ? <>
        <p>{lesson.intro}</p>
        <div className="swedish-starter-phrases">
          {models.map(({ clip, label }) => <div key={clip.text}>
            <p lang="sv">{clip.text}</p>
            {revealed && <p>{clip.meaning}</p>}
            <StarterPlayback {...playbackControls} clip={clip} label={label} />
          </div>)}
        </div>
        {groupCount > 1 && <div className="swedish-starter-actions">
          <button className="swedish-starter-text" disabled={modelPage === 0} onClick={() => moveExamples(modelPage - 1)}>Previous examples</button>
          <span role="status">Group {modelPage + 1} of {groupCount}</span>
          {modelPage < groupCount - 1 && <button className="swedish-starter-primary" onClick={() => moveExamples(modelPage + 1)}>Next examples</button>}
        </div>}
        <div className="swedish-starter-actions">
          {helpButton("Show English meanings", "Hide English meanings")}
          <button className={modelPage === groupCount - 1 ? "swedish-starter-primary" : "swedish-starter-text"}
            onClick={() => advance("greeting")}>{modelPage === groupCount - 1 ? "Continue" : "Skip to listening check"}</button>
        </div>
      </> : <>
        <p>{reply.situation}</p>
        {(!reply.hideCue || revealed) && <p lang="sv">{reply.cue.text}</p>}
        <StarterPlayback {...playbackControls} clip={reply.cue} label={reply.label} />
        <div className="swedish-starter-choices" role="group" aria-label="Choose a reply">
          {reply.choices.map(({ text }, index) => <button key={text} lang="sv" onClick={() => choose(index === reply.correct)}
            aria-disabled={answer === "correct"}>{text}</button>)}
        </div>
        {answer !== "correct" && (reply.hideCue
          ? helpButton("Show transcript", "Hide transcript") : helpButton("Show English meanings", "Hide English meanings"))}
        {revealed && answer !== "correct" && <ul className="swedish-starter-glosses">
          {reply.choices.map(({ text, meaning }) => <li key={text}><span lang="sv">{text}</span> <span>{meaning}</span></li>)}
        </ul>}
        <p role="status">{answer === "correct" ? reply.model.meaning : answer === "retry" ? reply.hint : ""}</p>
        {answer === "correct" && <>
          {reply.model.text !== reply.cue.text && <StarterPlayback {...playbackControls} clip={reply.model} label="reply" />}
          <p>{reply.sayInstruction} <span lang="sv">{reply.say}</span></p>
          {reply.followUp && <div className="swedish-starter-response">
            <p>{reply.followUp.cue}</p>
            <p lang="sv">{reply.followUp.clip.text}</p>
            <p>{reply.followUp.clip.meaning}</p>
            <StarterPlayback {...playbackControls} clip={reply.followUp.clip} label={reply.followUp.label} />
          </div>}
          <button className="swedish-starter-primary" onClick={() => advance("reply")}>Finish lesson</button>
        </>}
      </>}
      {audioError && <p role="alert">Audio couldn’t play. Try again or use the text to continue.</p>}
    </div>
  </section>;
}
