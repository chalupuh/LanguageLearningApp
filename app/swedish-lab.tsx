"use client";
import {useEffect,useRef,useState,type Dispatch,type ReactNode,type SetStateAction} from "react";
import SwedishWordHelp from "./swedish-word-help";
import SwedishWords from "./swedish-words";
import SwedishMissions from "./swedish-missions";
import type { SwedishCourseUnit } from "../lib/swedish-starter";
import { Dictation, SoundPairs, SwedishPlayback, type SwedishLabAudio } from "./swedish-listening-exercises";
import {swedishDailyMinutes,swedishDictations,swedishFoundations,swedishListeningLadders,swedishMissions,swedishNouns,swedishSentences,swedishSounds,type SwedishMissionId} from "../content/swedish-lab";
import {dailySwedishIndex,type SwedishLabState} from "../lib/swedish-lab";

type Section="path"|"words"|"sounds"|"missions";
type SoundMode="pairs"|"ladder"|"dictation";

function today(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function addUnique(items:string[],item:string){return items.includes(item)?items:[...items,item]}

function useLabAudio(loadAudio: (text: string) => Promise<Blob>) {
  const player = useRef<HTMLAudioElement | null>(null);
  const url = useRef("");
  const generation = useRef(0);
  const [playing, setPlaying] = useState({ id: "", rate: 1 });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => {
    generation.current++;
    player.current?.pause();
    if (url.current) URL.revokeObjectURL(url.current);
  }, []);

  function stop() {
    generation.current++;
    player.current?.pause();
    setPlaying({ id: "", rate: 1 });
    setBusy("");
    setError("");
  }

  const play: SwedishLabAudio["play"] = async (text, rate = 1, options) => {
    const id = options?.id ?? text;
    const current = player.current;
    if (playing.id === id && current && !current.paused) {
      if (current.playbackRate === rate) stop();
      else {
        current.playbackRate = rate;
        setPlaying({ id, rate });
      }
      return;
    }

    stop();
    const attempt = generation.current;
    setBusy(id);
    const failed = () => {
      if (attempt !== generation.current) return;
      setPlaying({ id: "", rate: 1 });
      setError("Swedish audio couldn’t play. Try again or use the text option.");
    };
    try {
      const blob = await loadAudio(text);
      if (attempt !== generation.current) return;
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(blob);
      const audio = new Audio(url.current);
      player.current = audio;
      audio.preservesPitch = true;
      audio.playbackRate = rate;
      audio.onended = () => {
        if (attempt === generation.current) setPlaying({ id: "", rate: 1 });
      };
      audio.onerror = failed;
      await audio.play();
      if (attempt === generation.current) {
        setPlaying({ id, rate });
        options?.onStart?.();
      } else audio.pause();
    } catch {
      failed();
    } finally {
      if (attempt === generation.current) setBusy("");
    }
  };

  return { play, stop, active: playing.id, activeRate: playing.rate, busy, error };
}

export default function SwedishLab({starter,initialMission,completedLessons,state,onChange,onLesson,onStarter,loadAudio,syncState}:{starter:ReactNode;initialMission?:SwedishMissionId;onStarter:(unit:SwedishCourseUnit)=>void;completedLessons:string[];state:SwedishLabState;onChange:Dispatch<SetStateAction<SwedishLabState>>;onLesson:(id:string)=>void;loadAudio:(text:string)=>Promise<Blob>;syncState:"local"|"syncing"|"synced"|"unsaved"}){
 const [section,setSection]=useState<Section>(initialMission?"missions":"path"),[soundMode,setSoundMode]=useState<SoundMode>("pairs");
 const [missionOnEntry,setMissionOnEntry]=useState(initialMission);
 const audio=useLabAudio(loadAudio);const date=today(),daily=swedishDailyMinutes[dailySwedishIndex(date,swedishDailyMinutes.length)],minuteDone=state.dailyMinuteDates.includes(date);
 const completeActivity=(id:string)=>onChange(current=>current.completedActivityIds.includes(id)
   ? current : {...current,completedActivityIds:addUnique(current.completedActivityIds,id)});
 const completeMinute=()=>onChange({...state,dailyMinuteDates:addUnique(state.dailyMinuteDates,date),completedActivityIds:addUnique(state.completedActivityIds,daily.id)});
 const lessonCount=swedishFoundations.flatMap(unit=>unit.lessonIds).filter(id=>completedLessons.includes(id)).length;
 const activities=[...swedishSentences,...swedishSounds,...swedishListeningLadders,...swedishDictations];
 const activityDone=activities.filter(item=>state.completedActivityIds.includes(item.id)).length;
 const lessonTotal=swedishFoundations.flatMap(unit=>unit.lessonIds).length;
 const progress=Math.round((lessonCount+activityDone+state.masteredNounIds.length+state.completedMissionIds.length)/(lessonTotal+activities.length+swedishNouns.length+swedishMissions.length)*100);
 const completeMission=(id:SwedishMissionId,variation:boolean)=>onChange(current=>variation
   ? {...current,missionVariationIds:addUnique(current.missionVariationIds??[],id)}
   : {...current,completedMissionIds:addUnique(current.completedMissionIds,id)});
 const toggleNoun=(id:string)=>onChange(current=>({...current,masteredNounIds:current.masteredNounIds.includes(id)
   ? current.masteredNounIds.filter(item=>item!==id) : addUnique(current.masteredNounIds,id)}));
 const go=(next:Section)=>{audio.stop();if(next!==section)setMissionOnEntry(undefined);setSection(next);window.scrollTo({top:0,behavior:"smooth"})};
 return <section className="swedish-lab" data-phrase-source="swedish-lab" aria-labelledby="swedish-lab-title">
  <header className="swedish-lab-hero"><div><p className="eyebrow">Swedish · Beginner</p><h1 id="swedish-lab-title">Learn Swedish</h1><p>Learn the words you need, hear what makes Swedish sound Swedish, then use it in a situation. Each activity is short enough to repeat.</p><div className="lab-sync"><span>{syncState==="synced"?"✓ Saved with your Swedish progress":syncState==="syncing"?"Saving progress…":syncState==="unsaved"?"Not saved · keep this tab open and export from Today":"Progress saved on this device · waiting to sync"}</span><span>{progress}% explored</span></div></div><div className="lab-hero-mark" aria-hidden="true"><span>å</span><small>en början</small></div></header>
  <nav className="lab-nav" aria-label="Swedish Lab sections">{([{id:"path",label:"Path",sub:"What to learn"},{id:"words",label:"Build",sub:"Sentences & nouns"},{id:"sounds",label:"Hear",sub:"Sounds & dictation"},{id:"missions",label:"Use",sub:"Real-life missions"}] as const).map(item=><button key={item.id} className={section===item.id?"active":""} aria-current={section===item.id?"page":undefined} onClick={()=>go(item.id)}><span>{item.label}</span><small>{item.sub}</small></button>)}</nav>
  {section==="path"&&starter}
  {audio.error&&<p className="lab-error" role="alert">{audio.error}</p>}
  {section==="path"&&<PathSection completedLessons={completedLessons} daily={daily} minuteDone={minuteDone} onCompleteMinute={completeMinute} onLesson={onLesson} play={audio.play} busy={audio.busy}/>} 
  {section==="words"&&<SwedishWords audio={audio} completed={state.completedActivityIds} familiar={state.masteredNounIds} onComplete={completeActivity} onToggleNoun={toggleNoun}/>}
  {section==="sounds"&&<SoundsSection state={state} mode={soundMode} setMode={mode=>{audio.stop();setSoundMode(mode)}} completeActivity={completeActivity} audio={audio}/>}
  {section==="missions"&&<SwedishMissions initialMission={missionOnEntry} completed={state.completedMissionIds} variations={state.missionVariationIds??[]} audio={audio} onComplete={completeMission} onStarter={onStarter}/>}
 </section>
}

function ListenButton({text,play,busy,label="Listen"}:{text:string;play:(text:string,rate?:number)=>void;busy:string;label?:string}){return <div className="lab-audio-tools"><div><button className="lab-listen" disabled={busy===text} onClick={()=>play(text,1)} aria-label={`${label}: ${text}`}><span aria-hidden="true">▶</span>{busy===text?"Loading…":label}</button><button className="lab-listen" disabled={busy===text} onClick={()=>play(text,.85)} aria-label={`Listen slowly: ${text}`}>Listen slowly</button></div><SwedishWordHelp key={text} text={text}/></div>}

function PathSection({completedLessons,daily,minuteDone,onCompleteMinute,onLesson,play,busy}:{completedLessons:string[];daily:typeof swedishDailyMinutes[number];minuteDone:boolean;onCompleteMinute:()=>void;onLesson:(id:string)=>void;play:(text:string,rate?:number)=>void;busy:string}){
 const [revealed,setRevealed]=useState(false);
 return <div className="lab-section">
  <div className="lab-section-heading"><div><p className="eyebrow">Start here</p><h2>A path made of things you can do.</h2></div><p>Lesson completion comes from the full four-step listening loop. The small practices below prepare you for it.</p></div>
  <article className={`minute-card ${minuteDone?"done":""}`}><div className="minute-number">01:00</div><div><p className="eyebrow">Today’s one-minute Swedish</p><h3>{daily.text}</h3><div className="minute-actions"><ListenButton text={daily.text} play={play} busy={busy}/><button className="lab-text-button" onClick={()=>setRevealed(value=>!value)}>{revealed?"Hide meaning":"Reveal meaning"}</button></div>{revealed&&<div className="minute-reveal"><p>{daily.meaning}</p><strong>Make it yours</strong><span>{daily.prompt}</span></div>}<button className="lab-primary" disabled={minuteDone||!revealed} onClick={onCompleteMinute}>{minuteDone?"✓ Complete today":"I practised it"}</button></div></article>
  <div className="foundation-path">{swedishFoundations.map((unit,index)=>{const done=unit.lessonIds.filter(id=>completedLessons.includes(id)).length,next=unit.lessonIds.find(id=>!completedLessons.includes(id))||unit.lessonIds[0];return <article key={unit.id} className={done===unit.lessonIds.length?"complete":""}><div className="foundation-line" aria-hidden="true"><span>{done===unit.lessonIds.length?"✓":unit.number}</span>{index<swedishFoundations.length-1&&<i/>}</div><div><div className="foundation-title"><p className="eyebrow">Foundation {unit.number}</p><em>{done}/{unit.lessonIds.length} lessons</em></div><h3>{unit.title}</h3><p><b>I can:</b> {unit.canDo}</p><blockquote>{unit.accent}</blockquote><button onClick={()=>onLesson(next)}>{done===unit.lessonIds.length?"Practise again":"Start next lesson"} <span>→</span></button></div></article>})}</div>
 </div>
}

function SoundsSection({state,mode,setMode,completeActivity,audio}:{
 state:SwedishLabState;mode:SoundMode;setMode:(mode:SoundMode)=>void;completeActivity:(id:string)=>void;audio:SwedishLabAudio;
}){
 const options = [{id:"pairs",label:"Sound pairs"},{id:"ladder",label:"Listen and reveal"},{id:"dictation",label:"Dictation"}] as const;
 return <div className="lab-section">
  <div className="lab-section-heading"><div><h2>Listening practice</h2><p>Compare sounds, get help with a transcript, or type what you hear.</p></div></div>
  <div className="sound-mode" role="group" aria-label="Listening activity">
   {options.map(item=><button aria-pressed={mode===item.id} key={item.id} onClick={()=>{if(item.id!==mode)setMode(item.id)}}>{item.label}</button>)}
  </div>
  {mode==="pairs"&&<details className="swedish-letter-examples">
   <summary>Hear å, ä, and ö in familiar words</summary>
   <p>These are three distinct Swedish letters. Listen to each one in a word.</p>
   <div className="swedish-letter-grid">{[
    { letter:"å", word:"åtta", meaning:"eight" }, { letter:"ä", word:"vänster", meaning:"left" }, { letter:"ö", word:"höger", meaning:"right" }
   ].map(({letter,word,meaning})=><div key={letter}>
    <p><strong lang="sv">{letter}</strong> <span lang="sv">{word}</span> · {meaning}</p>
    <SwedishPlayback audio={audio} id={"letter-"+letter} label={word} onPlay={rate=>void audio.play(word,rate,{id:"letter-"+letter})}/>
   </div>)}</div>
  </details>}
  {mode==="pairs"&&<SoundPairs audio={audio} completed={state.completedActivityIds} onComplete={completeActivity}/>}
  {mode==="ladder"&&<ListeningLadder state={state} completeActivity={completeActivity} audio={audio}/>}
  {mode==="dictation"&&<Dictation audio={audio} completed={state.completedActivityIds} onComplete={completeActivity}/>}
 </div>
}

function ListeningLadder({state,completeActivity,audio}:{state:SwedishLabState;completeActivity:(id:string)=>void;audio:SwedishLabAudio}){
 const [index,setIndex]=useState(0),[level,setLevel]=useState(0);const item=swedishListeningLadders[index];
 return <article className="ladder-practice"><header><span>Passage {index+1} of {swedishListeningLadders.length}</span><small>{state.completedActivityIds.includes(item.id)?"✓ heard":"Use only the help you need"}</small></header><h3>Listen before you read.</h3><SwedishPlayback audio={audio} id={item.id} label="passage" onPlay={rate=>void audio.play(item.audio,rate,{id:item.id})}/><ol><li className={level>=0?"open":""}><span>1</span><div><strong>Audio only</strong><p>Catch the situation and any words you know.</p></div></li><li className={level>=1?"open":""}><span>2</span><div><strong>Letter clues</strong>{level>=1?<p className="swedish-text" lang="sv">{item.hint}</p>:<button onClick={()=>setLevel(1)}>Show a small hint</button>}</div></li><li className={level>=2?"open":""}><span>3</span><div><strong>Full sentence</strong>{level>=2?<><p className="swedish-text" lang="sv">{item.audio}</p><em>{item.translation}</em></>:<button onClick={()=>{setLevel(2);completeActivity(item.id)}}>Reveal transcript</button>}</div></li></ol><button className="lab-primary" onClick={()=>{audio.stop();setIndex(value=>(value+1)%swedishListeningLadders.length);setLevel(0)}}>Next passage →</button></article>
}
