"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import type {ReadAlongPassage,ReadAlongWorld} from "../content/read-along";
import {activeSentenceIndex,narratorFrame} from "../lib/read-along";
import {useReadAlongAudio} from "./use-read-along-audio";
import "./read-along.css";

type CatalogueState={status:"loading"|"ready"|"error";worlds:ReadAlongWorld[]};

// B1: Development fixture — guarded so it never ships to production.
/* DEV_FIXTURE_REMOVED
const DEV_FIXTURE_PASSAGE={
	id:"fixture-dev-01",
	worldId:"elden-ring" as ReadAlongPassage["worldId"],
	level:"B1" as const,
	title:"Dev Fixture — L'aube du monde",
	audio:"/audio/read-along/elden-ring/er-b1-erdtree.mp3",
	durationMs:12000,
	sentences:[
		{text:"L'aube se levait doucement sur la vallée endormie.",startMs:0,endMs:3000},
		{text:"Un vent frais traversait les arbres anciens.",startMs:3000,endMs:5500},
		{text:"Le voyageur ajusta son sac et reprit la route.",startMs:5500,endMs:8000},
		{text:"Devant lui, le monde attendait, vaste et mystérieux.",startMs:8000,endMs:11000},
	],
	comprehensionPoints:["What did the traveler do?"],
} as ReadAlongPassage;

const DEV_FIXTURE_WORLD:ReadAlongWorld={
	id:"elden-ring" as ReadAlongWorld["id"],
	name:"Dev Fixture",accent:"var(--muted)",
	backdrop:"/images/read-along/elden-ring/backdrop.webp",
	// N9: include mouth frames so QA can check mouth animation before task 6
	narrator:{
		idle:"/images/read-along/elden-ring/melina-idle.webp",
		mouth:{
			closed:"/images/read-along/elden-ring/melina-closed.webp",
			half:"/images/read-along/elden-ring/melina-half.webp",
			open:"/images/read-along/elden-ring/melina-open.webp",
		},
		alt:"Illustrated narrator",
	},
	passages:[],
};

const devFixtures:ReadAlongPassage[] = import.meta.env.DEV
	? [DEV_FIXTURE_PASSAGE]
	: [];
*/
type DevFixture={passage:ReadAlongPassage;world:ReadAlongWorld};

// ── Sub-components ───────────────────────────────────────────────────

function Narrator({world,level,playing}:{
	world:ReadAlongWorld;
	level:number;
	playing:boolean;
}){
	const hasMouth=!!world.narrator.mouth;
	// N5: subscribe to prefers-reduced-motion changes at runtime
	const [reducedMotion,setReducedMotion]=useState(()=>{
		if(typeof window==="undefined")return false;
		return matchMedia("(prefers-reduced-motion: reduce)").matches;
	});
	useEffect(()=>{
		if(typeof window==="undefined")return;
		const mq=matchMedia("(prefers-reduced-motion: reduce)");
		const handler=(e:MediaQueryListEvent)=>setReducedMotion(e.matches);
		mq.addEventListener("change",handler);
		return()=>mq.removeEventListener("change",handler);
	},[]);

	const frame=narratorFrame(level,hasMouth,reducedMotion,playing);

	const imgSrc=hasMouth&&frame!=="idle"?world.narrator.mouth![frame]:world.narrator.idle;

	return <figure className="read-along-narrator" aria-hidden="true">
		{/* Static public assets change by mouth frame, so the app image component cannot optimize them. */}
		{/* eslint-disable-next-line @next/next/no-img-element */}
		<img src={imgSrc} alt={world.narrator.alt} className="read-along-narrator-img"/>
	</figure>;
}

function Transcript({sentences,activeIndex}:{
	sentences:ReadAlongPassage["sentences"];
	activeIndex:number;
}){
	// N1: role="log" is for appended content; use a labelled section for static transcript
	return <section className="read-along-transcript" aria-label="Transcript">
		{sentences.map((sentence,index)=>(
			<p
				key={index}
				className={index===activeIndex?"read-along-transcript-active":""}
				aria-current={index===activeIndex?"true":undefined}
			>
				{sentence.text}
			</p>
		))}
	</section>;
}

function PlaybackControls({playing,onPlay,onPause,disabled}:{
	playing:boolean;
	onPlay:()=>void;
	onPause:()=>void;
	disabled:boolean;
}){
	return <div className="read-along-controls">
		{!playing?
			<button className="read-along-play" aria-label="Play passage" onClick={onPlay} disabled={disabled}>
				<span aria-hidden="true">▶</span> Play
			</button>
			:
			<button className="read-along-pause" aria-label="Pause passage" onClick={onPause}>
				<span aria-hidden="true">❚❚</span> Pause
			</button>
		}
	</div>;
}

function formatTime(ms:number):string{
	const totalSec=Math.max(0,Math.floor(ms/1000));
	const min=Math.floor(totalSec/60);
	const sec=totalSec%60;
	return `${min}:${String(sec).padStart(2,"0")}`;
}

// ── Passage Player View ──────────────────────────────────────────────

function PassagePlayer({passage,world,onBack}:{
	passage:ReadAlongPassage;
	world:ReadAlongWorld;
	onBack:()=>void;
}){
	const audioResult=useReadAlongAudio({
		audioSrc:passage.audio,
		durationMs:passage.durationMs,
	});

	const activeIndex=activeSentenceIndex(
		audioResult.timeMs,
		passage.sentences,
		audioResult.playing,
	);

	// S4: ref to focus the heading when the player mounts
	const headingRef=useRef<HTMLHeadingElement>(null);
	useEffect(()=>{headingRef.current?.focus();},[]);

	const styles={"--read-along-accent":world.accent} as CSSProperties;

	return <div className="read-along-player" style={styles as CSSProperties}>
		<button className="read-along-back" onClick={onBack}>
			← Choose another passage
		</button>

		<header className="read-along-player-header">
			<p className="eyebrow">{world.name} · {passage.level}</p>
			<h2 ref={headingRef} tabIndex={-1}>{passage.title}</h2>
		</header>

		{/* Narrator */}
		<div
			className="read-along-stage"
			style={{"--read-along-backdrop":`url(${JSON.stringify(world.backdrop)})`} as CSSProperties}
		>
			<Narrator
				world={world}
				playing={audioResult.playing}
				level={audioResult.level}
			/>
		</div>

		{/* Controls */}
		<div className="read-along-timeline">
			<time>{formatTime(audioResult.timeMs)}</time>
			<div className="read-along-timeline-bar" role="progressbar"
				aria-valuenow={audioResult.timeMs}
				aria-valuemin={0}
				aria-valuemax={passage.durationMs}
				aria-valuetext={`${formatTime(audioResult.timeMs)} of ${formatTime(passage.durationMs)}`}
				aria-label="Playback progress">
				<div className="read-along-timeline-fill" style={{width:`${Math.min(100,(audioResult.timeMs/passage.durationMs)*100)}%`}}/>
			</div>
			<time>{formatTime(passage.durationMs)}</time>
		</div>

		{audioResult.status==="error"?
			<div className="read-along-error" role="alert">
			<p>This recording isn&apos;t available right now.</p>
				<div className="read-along-actions">
					<button className="primary" onClick={audioResult.retry}>Try again</button>
					<button onClick={onBack}>Choose another passage</button>
				</div>
			</div>
			:
			<PlaybackControls
				playing={audioResult.playing}
				onPlay={audioResult.play}
				onPause={audioResult.pause}
				disabled={audioResult.status==="preparing"}
			/>
		}

		{audioResult.status==="preparing"&&
			<p className="read-along-preparing" role="status">Preparing audio…</p>
		}

		{/* Transcript — always visible */}
		<Transcript sentences={passage.sentences} activeIndex={activeIndex}/>
	</div>;
}

// ── Main View ────────────────────────────────────────────────────────

type ReadAlongView="browse"|"play";

export default function ReadAlong({onBackToToday}:{onBackToToday:()=>void}){
	const [attempt,setAttempt]=useState(0);
	const [catalogue,setCatalogue]=useState<CatalogueState>({status:"loading",worlds:[]});
	const [view,setView]=useState<ReadAlongView>("browse");
	const [selectedPassage,setSelectedPassage]=useState<{passage:ReadAlongPassage;world:ReadAlongWorld}|null>(null);
	// S4: remember the last-selected passage id so we can restore focus on back
	const [selectedPassageId,setSelectedPassageId]=useState<string|undefined>(undefined);
	const [devFixtures,setDevFixtures]=useState<DevFixture[]>([]);
	const selectedBtnRef=useRef<HTMLButtonElement>(null);

	const retry=()=>{setCatalogue({status:"loading",worlds:[]});setAttempt(value=>value+1)};

	useEffect(()=>{
		let current=true;
		void import("../content/read-along").then(module=>{
			if(current)setCatalogue({status:"ready",worlds:module.worlds});
		}).catch(()=>{
			if(current)setCatalogue({status:"error",worlds:[]});
		});
		return()=>{current=false};
	},[attempt]);

	useEffect(()=>{
		if(!import.meta.env.DEV)return;
		let current=true;
		void import("../content/read-along.fixture").then(module=>{
			if(current)setDevFixtures(module.devFixtures);
		});
		return()=>{current=false};
	},[]);

	// S4: restore focus when switching between browse and player views
	useEffect(()=>{
		if(view==="play"){
			// heading is focused inside PassagePlayer's mount effect
		}else if(view==="browse"&&selectedPassageId){
			void Promise.resolve().then(()=>{selectedBtnRef.current?.focus();});
		}
	},[view,selectedPassageId]);

	const handleSelect=(passage:ReadAlongPassage,world:ReadAlongWorld)=>{
		setSelectedPassageId(passage.id);
		setSelectedPassage({passage,world});
		setView("play");
	};

	const handleBack=()=>{
		setView("browse");
		setSelectedPassage(null);
	};

	if(catalogue.status==="loading")return <section className="read-along-view standalone-view" aria-labelledby="read-along-title" aria-busy="true">
		<p className="eyebrow">Read Along · French B1–B2</p>
		<h1 id="read-along-title">Read Along</h1>
		<p role="status">Loading Read Along…</p>
	</section>;

	if(catalogue.status==="error")return <section className="read-along-view standalone-view" aria-labelledby="read-along-title">
		<p className="eyebrow">Read Along · French B1–B2</p>
		<h1 id="read-along-title">Read Along</h1>
		<p role="alert">We couldn&apos;t load Read Along.</p>
		<div className="read-along-actions">
			<button className="primary" onClick={retry}>Try again</button>
			<button onClick={onBackToToday}>Back to Today</button>
		</div>
	</section>;

	// ── Player view ──
	if(view==="play"&&selectedPassage){
		return <section className="read-along-view standalone-view" aria-labelledby="read-along-player-title">
			<p className="eyebrow">Read Along · French B1–B2</p>
			<h1 id="read-along-player-title" className="sr-only">Listen and follow the text</h1>
			<PassagePlayer passage={selectedPassage.passage} world={selectedPassage.world} onBack={handleBack}/>
		</section>;
	}

	// ── Browse view ──
	return <section className="read-along-view standalone-view" aria-labelledby="read-along-title">
		<header>
			<p className="eyebrow">Read Along · French B1–B2</p>
			<h1 id="read-along-title">Listen, read, then tell the story in your own words.</h1>
			<p>Choose a world and a level. New passages will appear here once their narration and artwork are ready.</p>
		</header>
		{catalogue.worlds.length===0?
			<article className="read-along-empty">
				<p>Read Along is being prepared. Please check back soon.</p>
			</article>
			:
			null
		}
		<div className="read-along-worlds">
			{/* B1 + S5: dev fixtures rendered once, guarded at build time */}
			{devFixtures.length>0&&
				<article className="read-along-world read-along-world-fixture" style={{"--read-along-accent":devFixtures[0].world.accent} as CSSProperties}>
					<h2>Development Fixture</h2>
					<section aria-labelledby="fixture-b1">
						<h3 id="fixture-b1">B1</h3>
						<ul>{devFixtures.map(({passage,world})=>
							<li key={passage.id}>
								<button className="read-along-passage-btn" onClick={()=>handleSelect(passage,world)}>
									<strong>{passage.title}</strong>
									{passage.gloss&&<span>{passage.gloss}</span>}
								</button>
							</li>
						)}</ul>
					</section>
				</article>
			}
			{/* Real catalogue worlds */}
			{catalogue.worlds.map(world=>
				<article className="read-along-world" key={world.id} style={{"--read-along-accent":world.accent} as CSSProperties}>
					<h2>{world.name}</h2>
					{(["B1","B2"] as const).map(level=>{
						const passages=world.passages.filter(passage=>passage.level===level);
						return passages.length>0?<section key={level} aria-labelledby={`${world.id}-${level}`}>
							<h3 id={`${world.id}-${level}`}>{level}</h3>
							<ul>{passages.map(passage=>
								<li key={passage.id}>
									<button className="read-along-passage-btn" onClick={()=>handleSelect(passage,world)}>
										<strong>{passage.title}</strong>
										{passage.gloss&&<span>{passage.gloss}</span>}
									</button>
								</li>
							)}</ul>
						</section>:null;
					})}
				</article>
			)}
		</div>
	</section>;
}
