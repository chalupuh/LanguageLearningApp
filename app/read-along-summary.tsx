"use client";

import {useEffect,useRef,useState,type FormEvent} from "react";
import type {ReadAlongPassage} from "../content/read-along";
import {validComprehension,type ComprehensionFeedback} from "../lib/comprehension";
import {isSubmittableSummary,readAlongSummaryLimit} from "../lib/read-along";

export default function ReadAlongSummary({passage,ready}:{passage:ReadAlongPassage;ready:boolean}){
 const [summary,setSummary]=useState("");
 const [checking,setChecking]=useState(false);
 const [error,setError]=useState("");
 const [feedback,setFeedback]=useState<ComprehensionFeedback|null>(null);
 const request=useRef<AbortController|null>(null);
 const input=useRef<HTMLTextAreaElement>(null);
 const feedbackHeading=useRef<HTMLHeadingElement>(null);

 useEffect(()=>()=>request.current?.abort(),[]);
 useEffect(()=>{if(feedback)feedbackHeading.current?.focus()},[feedback]);

 async function check(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(!ready||request.current)return;
  const answer=summary.trim();
  if(!isSubmittableSummary(answer)){
   setError("Write a short summary before checking it.");
   input.current?.focus();
   return;
  }

  const controller=new AbortController();
  request.current=controller;
  setError("");
  setFeedback(null);
  setChecking(true);
  try{
   const response=await fetch("/api/comprehension",{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    signal:controller.signal,
    body:JSON.stringify({
     summary:answer,
     passage:passage.sentences.map(sentence=>sentence.text).join(" "),
     level:passage.level,
     language:"fr",
     comprehensionPoints:passage.comprehensionPoints,
    }),
   });
   if(response.status===429){
    if(!controller.signal.aborted)setError("You’ve reached the coaching limit. Your summary is still here. Try again later.");
    return;
   }
   if(!response.ok)throw new Error("Feedback unavailable");
   const result:unknown=await response.json();
   if(!validComprehension(result))throw new Error("Incomplete feedback");
   if(!controller.signal.aborted)setFeedback(result);
  }catch{
   if(!controller.signal.aborted)setError("We couldn’t check that summary. Your writing is still here. Please try again.");
  }finally{
   request.current=null;
   if(!controller.signal.aborted)setChecking(false);
  }
 }

 return <section className="read-along-summary" aria-labelledby="read-along-summary-title">
  <h2 id="read-along-summary-title">Tell the story in French</h2>
  <form onSubmit={check}>
   <label htmlFor="read-along-summary" lang="fr">Qu’avez-vous compris ? Résumez le passage en français.</label>
   <textarea id="read-along-summary" ref={input} lang="fr" rows={4} maxLength={readAlongSummaryLimit}
    aria-describedby="read-along-summary-guidance" readOnly={checking} value={summary}
    onChange={event=>{setSummary(event.target.value);setError("");setFeedback(null)}}/>
   <p id="read-along-summary-guidance">{ready?"A few sentences are enough.":"Finish listening to check your summary."}</p>
   <div className="read-along-actions">
    <button className="primary" disabled={!ready||checking}>Check my summary</button>
   </div>
   {checking&&<p role="status">Checking your understanding…</p>}
   {error&&<p className="read-along-summary-error" role="alert">{error}</p>}
  </form>
  {feedback&&<section className="read-along-feedback" aria-labelledby="read-along-feedback-title">
   <h3 id="read-along-feedback-title" ref={feedbackHeading} tabIndex={-1}>Comprehension feedback</h3>
   <p><strong>{feedback.score}%</strong> AI coaching estimate</p>
   <h4>What you understood</h4>
   <ul>{feedback.understood.map((item,index)=><li key={index}>{item}</li>)}</ul>
   {feedback.missed.length>0&&<>
    <h4>Details to listen for</h4>
    <ul>{feedback.missed.map((item,index)=><li key={index}>{item}</li>)}</ul>
   </>}
   {feedback.misconception&&<><h4>One point to clarify</h4><p>{feedback.misconception}</p></>}
   <h4>Try on your next listen</h4>
   <p>{feedback.listening_target}</p>
   {feedback.hint&&<><h4>A hint</h4><p>{feedback.hint}</p></>}
  </section>}
 </section>;
}
