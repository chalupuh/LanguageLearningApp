"use client";
import {useState,type ReactNode} from "react";
import FluencyPractice,{type FluencyDraft} from "./fluency-practice";
export default function RetellPractice({language,draft,onDraft,onComplete,completed,recorder,rehearsal,vocabulary}:{language:"fr"|"sv"|"es";draft:FluencyDraft;onDraft:(update:(previous:FluencyDraft)=>FluencyDraft)=>void;onComplete:()=>void;completed:boolean;recorder:(plan:string)=>ReactNode;rehearsal:ReactNode;vocabulary?:ReactNode}){
 const [mode,setMode]=useState(vocabulary?"vocabulary":"quick");
 return <section className="retell-practice">
  <div className="retell-choice" role="group" aria-label="Practice options">
   {vocabulary&&<button aria-pressed={mode==="vocabulary"} onClick={()=>setMode("vocabulary")}>Vocabulary</button>}
   <button aria-pressed={mode==="quick"} onClick={()=>setMode("quick")}>
    {vocabulary&&draft.plan.trim()&&!draft.result?"Quick retell (draft)":"Quick retell"}
   </button>
   <button aria-pressed={mode==="phrase"} onClick={()=>setMode("phrase")}>Phrase rehearsal</button>
  </div>
  {completed&&mode!=="vocabulary"&&<p role="status">This step is complete ✓ Continue to your fuller retell, or practise again.</p>}
  {mode==="vocabulary"?vocabulary:mode==="quick"
   ? <FluencyPractice quick language={language} draft={draft} onDraft={onDraft} onComplete={onComplete} recorder={recorder}/>
   : rehearsal}
 </section>;
}
