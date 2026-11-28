"use client";

import { useRef, useState } from "react";
import { swedishMissions, type SwedishMissionId } from "../content/swedish-lab";
import type { SwedishCourseUnit } from "../lib/swedish-starter";
import { SwedishPlayback, type SwedishLabAudio } from "./swedish-listening-exercises";

export default function SwedishMissions({ initialMission, completed, variations, audio, onComplete, onStarter }: {
  initialMission?: SwedishMissionId;
  completed: string[];
  variations: string[];
  audio: SwedishLabAudio;
  onComplete: (id: SwedishMissionId, variation: boolean) => void;
  onStarter: (unit: SwedishCourseUnit) => void;
}) {
  const [missionId, setMissionId] = useState(initialMission);
  const [stage, setStage] = useState<"main" | "main-done" | "variation" | "variation-done">("main");
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState("");
  const [showMeaning, setShowMeaning] = useState(false);
  const [showModel, setShowModel] = useState(false);
  const [usedHelp, setUsedHelp] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const mission = swedishMissions.find(item => item.id === missionId);
  const variant = stage === "variation" || stage === "variation-done";
  const finished = stage === "main-done" || stage === "variation-done";

  function resetTurn() {
    audio.stop();
    setChoice("");
    setShowMeaning(false);
    setShowModel(false);
  }

  function open(id?: SwedishMissionId, variation = false) {
    resetTurn();
    setMissionId(id);
    setStage(variation ? "variation" : "main");
    setStep(0);
    setUsedHelp(false);
    requestAnimationFrame(() => heading.current?.focus());
  }

  if (!mission) return <div className="lab-section">
    <div className="lab-section-heading"><div><h2 ref={heading} tabIndex={-1}>Swedish missions</h2><p>Try a short conversation with optional help on each turn.</p></div></div>
    <div className="mission-grid">{swedishMissions.map(item => <article className={completed.includes(item.id) ? "complete" : ""} key={item.id}>
      <span aria-hidden="true">{item.icon}</span>
      <p className="eyebrow">{item.setting}</p><h3>{item.title}</h3><p>{item.goal}</p>
      <footer>
        <button onClick={() => open(item.id)}>{completed.includes(item.id) ? "Repeat mission" : "Start mission"}</button>
        {completed.includes(item.id) && <button onClick={() => open(item.id, true)}>{variations.includes(item.id) ? "Replay variation" : "Try variation"}</button>}
      </footer>
    </article>)}</div>
  </div>;

  const current = variant ? mission.variation : mission.steps[step];
  const id = `${mission.id}-${variant ? "variation" : step}`;
  const correct = choice === current.answer;
  const finalTurn = variant || step === mission.steps.length - 1;

  function advance() {
    if (!mission || !correct) return;
    resetTurn();
    if (finalTurn) {
      onComplete(mission.id, variant);
      setStage(variant ? "variation-done" : "main-done");
      requestAnimationFrame(() => heading.current?.focus());
    } else {
      setStep(step + 1);
      requestAnimationFrame(() => prompt.current?.focus());
    }
  }

  return <div className="lab-section">
    <button className="mission-back" onClick={() => open()}>All missions</button>
    <article className="mission-stage">
      <header><div><span aria-hidden="true">{mission.icon}</span><div>
        <p className="eyebrow">{mission.setting}</p>
        <h2 ref={heading} tabIndex={-1}>{mission.title}</h2>
      </div></div><small>{variant ? "Variation" : `Turn ${step + 1} of ${mission.steps.length}`}</small></header>
      {finished ? <div className="mission-finish">
        <h3>{variant ? "Variation complete" : "Mission complete"}</h3>
        <p>{usedHelp ? "You completed this with phrase help." : "You completed the exchange."}</p>
        <div className="swedish-practice-actions">
          {!variant && <button className="lab-primary" onClick={() => open(mission.id, true)}>Try a variation</button>}
          <button className={variant ? "lab-primary" : "lab-text-button"} onClick={() => onStarter(mission.unit)}>Review these phrases</button>
        </div>
      </div> : <>
        <div className="mission-speaker">
          <blockquote lang="sv">{current.line}</blockquote>
          <SwedishPlayback audio={audio} id={id} label="speaker" onPlay={rate => void audio.play(current.line, rate, { id })} />
          <button className="lab-text-button" aria-expanded={showMeaning} onClick={() => {
            if (!showMeaning) setUsedHelp(true);
            setShowMeaning(value => !value);
          }}>{showMeaning ? "Hide English meaning" : "Show English meaning"}</button>
          {showMeaning && <p>{current.meaning}</p>}
        </div>
        <h3 className="mission-prompt" id="swedish-mission-prompt" ref={prompt} tabIndex={-1}>{current.goal}</h3>
        {!correct && <button className="lab-text-button" aria-expanded={showModel} onClick={() => {
          if (!showModel) setUsedHelp(true);
          setShowModel(value => !value);
        }}>{showModel ? "Hide a model reply" : "Show a model reply"}</button>}
        {(showModel || correct) && <div className="mission-model">
          <p lang="sv">{current.answer}</p><p>{current.answerMeaning}</p>
          <SwedishPlayback audio={audio} id={`${id}-model`} label="model reply"
            onPlay={rate => void audio.play(current.answer, rate, { id: `${id}-model` })} />
        </div>}
        <div className="mission-choices" role="group" aria-labelledby="swedish-mission-prompt">
          {[current.answer, ...current.alternatives].sort((a, b) => a.localeCompare(b, "sv")).map(answer =>
            <button lang="sv" aria-disabled={correct} aria-pressed={choice === answer} key={answer}
              onClick={() => { if (!correct) { if (answer !== current.answer) setUsedHelp(true); setChoice(answer); } }}>{answer}</button>)}
        </div>
        <div role="status" className={choice ? `mission-reply ${correct ? "right" : "wrong"}` : undefined}>
          {choice && <p>{correct ? current.feedback : current.hint}</p>}
        </div>
        {correct && <button className="lab-primary" onClick={advance}>{finalTurn ? "Finish" : "Continue"}</button>}
      </>}
    </article>
  </div>;
}
