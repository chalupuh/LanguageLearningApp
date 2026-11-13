"use client";
import {useEffect,useState,type CSSProperties} from "react";
import type {ReadAlongWorld} from "../content/read-along";
import "./read-along.css";

type CatalogueState={status:"loading"|"ready"|"error";worlds:ReadAlongWorld[]};

export default function ReadAlong({onBackToToday}:{onBackToToday:()=>void}){
 const [attempt,setAttempt]=useState(0);const [catalogue,setCatalogue]=useState<CatalogueState>({status:"loading",worlds:[]});
 const retry=()=>{setCatalogue({status:"loading",worlds:[]});setAttempt(value=>value+1)};
 useEffect(()=>{let current=true;void import("../content/read-along").then(module=>{if(current)setCatalogue({status:"ready",worlds:module.worlds})}).catch(()=>{if(current)setCatalogue({status:"error",worlds:[]})});return()=>{current=false}},[attempt]);
 if(catalogue.status==="loading")return <section className="read-along-view standalone-view" aria-labelledby="read-along-title" aria-busy="true"><p className="eyebrow">Read Along · French B1–B2</p><h1 id="read-along-title">Read Along</h1><p role="status">Loading Read Along…</p></section>;
 if(catalogue.status==="error")return <section className="read-along-view standalone-view" aria-labelledby="read-along-title"><p className="eyebrow">Read Along · French B1–B2</p><h1 id="read-along-title">Read Along</h1><p role="alert">We couldn’t load Read Along.</p><div className="read-along-actions"><button className="primary" onClick={retry}>Try again</button><button onClick={onBackToToday}>Back to Today</button></div></section>;
 return <section className="read-along-view standalone-view" aria-labelledby="read-along-title"><header><p className="eyebrow">Read Along · French B1–B2</p><h1 id="read-along-title">Listen, read, then tell the story in your own words.</h1><p>Choose a world and a level. New passages will appear here once their narration and artwork are ready.</p></header>{catalogue.worlds.length===0?<article className="read-along-empty"><h2>Read Along is being prepared…</h2><p>Please check back soon.</p></article>:<div className="read-along-worlds">{catalogue.worlds.map(world=><article className="read-along-world" key={world.id} style={{"--read-along-accent":world.accent} as CSSProperties}><h2>{world.name}</h2>{(["B1","B2"] as const).map(level=>{const passages=world.passages.filter(passage=>passage.level===level);return passages.length>0?<section key={level} aria-labelledby={`${world.id}-${level}`}><h3 id={`${world.id}-${level}`}>{level}</h3><ul>{passages.map(passage=><li key={passage.id}><strong>{passage.title}</strong>{passage.gloss&&<span>{passage.gloss}</span>}</li>)}</ul></section>:null})}</article>)}</div>}</section>;
}
