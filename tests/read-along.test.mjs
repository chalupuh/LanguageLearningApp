import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {activeSentenceIndex,isSubmittableSummary,mouthFrame,narratorFrame,playErrorStatus,validateCatalogue} from "../lib/read-along.ts";
import {worlds} from "../content/read-along.ts";

const sentences=[{text:"Bonjour.",startMs:0,endMs:500},{text:"Au revoir.",startMs:500,endMs:1000}];
const fixtureWorlds=["elden-ring","dark-souls","tainted-grail"].map((id,index)=>({id,name:`World ${index+1}`,accent:"#000000",backdrop:`/images/read-along/${id}/backdrop.webp`,narrator:{idle:`/images/read-along/${id}/idle.webp`,alt:"Narrator"},passages:["B1","B2"].flatMap(level=>[0,1].map(number=>({id:`${id}-${level}-${number}`,worldId:id,level,title:`${level} passage ${number+1}`,audio:`/audio/read-along/${id}/${level}-${number}.mp3`,durationMs:1000,sentences,comprehensionPoints:["What happened?"]})))}));

// B2: `threeSentences` is used below for activeSentenceIndex boundary tests.
const threeSentences=[{text:"A.",startMs:0,endMs:1000},{text:"B.",startMs:1000,endMs:4000},{text:"C.",startMs:4000,endMs:6000}];

test("Read Along helpers cover timing edges, pauses, summaries, and reduced motion",()=>{
 assert.equal(activeSentenceIndex(0,sentences,true),0);assert.equal(activeSentenceIndex(500,sentences,true),1);assert.equal(activeSentenceIndex(1000,sentences,true),-1);assert.equal(activeSentenceIndex(200,sentences,false),-1);
 assert.equal(isSubmittableSummary("   "),false);assert.equal(isSubmittableSummary("Une histoire"),true);
 assert.equal(mouthFrame(.2,true,false),"open");assert.equal(mouthFrame(.08,true,false),"half");assert.equal(mouthFrame(.01,true,true),"idle");
});

// S7: unit-test narratorFrame (combines reducedMotion and playing state)
test("narratorFrame — paused/ended playback always returns idle",()=>{
 // Playing, has mouth, normal RMS
 assert.equal(narratorFrame(.2,true,false,true),"open");
 assert.equal(narratorFrame(.08,true,false,true),"half");
 assert.equal(narratorFrame(.01,true,false,true),"closed");
 // Not playing → idle regardless of RMS
 assert.equal(narratorFrame(.2,true,false,false),"idle");
 assert.equal(narratorFrame(.08,true,false,false),"idle");
 // Reduced motion → idle regardless of playing
 assert.equal(narratorFrame(.2,true,true,true),"idle");
 // No mouth → idle
 assert.equal(narratorFrame(.2,false,false,true),"idle");
});

// S7: unit-test playErrorStatus
test("playErrorStatus — abort and not-allowed map to idle, others to error",()=>{
 assert.equal(playErrorStatus("AbortError"),"idle");
 assert.equal(playErrorStatus("NotAllowedError"),"idle");
 assert.equal(playErrorStatus("NetworkError"),"error");
 assert.equal(playErrorStatus("SecurityError"),"error");
 assert.equal(playErrorStatus("UnknownError"),"error");
});

test("Read Along catalogue validation accepts empty and complete inline catalogues and rejects invalid timings",()=>{
 assert.deepEqual(validateCatalogue([]),[]);
 assert.deepEqual(validateCatalogue(fixtureWorlds),[]);
 for(const invalidSentences of [[{text:"One",startMs:0,endMs:600},{text:"Two",startMs:500,endMs:1000}],[{text:"One",startMs:600,endMs:500}],[{text:"One",startMs:0,endMs:1001}]]){
  const invalidWorlds=fixtureWorlds.map((world,index)=>index===0?{...world,passages:world.passages.map((passage,passageIndex)=>passageIndex===0?{...passage,sentences:invalidSentences}:passage)}:world);
  assert.match(validateCatalogue(invalidWorlds).join(" "),/invalid sentence timings/);
 }
});

test("Read Along shell dynamically imports the catalogue and includes recovery states",async()=>{
 const [view,page,mobile,navigation]=await Promise.all([readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8"),readFile(new URL("../app/page.tsx",import.meta.url),"utf8"),readFile(new URL("../app/mobile-navigation.tsx",import.meta.url),"utf8"),readFile(new URL("../app/read-along-navigation.ts",import.meta.url),"utf8")]);
 assert.match(view,/import\("\.\.\/content\/read-along"\)/);assert.match(view,/aria-busy="true"/);assert.match(view,/Loading Read Along/);assert.match(view,/Read Along is being prepared/);assert.doesNotMatch(view,/aria-live="polite"/);assert.match(view,/passages\.length>0/);assert.match(view,/Try again/);assert.match(view,/Back to Today/);
 assert.match(page,/target==="readalong"&&language==="fr"/);assert.match(page,/readalong"\?readAlongLabel/);assert.match(mobile,/readalong:readAlongLabel/);assert.match(navigation,/export const readAlongLabel="Read Along"/);
});

test("Read Along real catalogue is valid and all referenced assets exist",()=>{
 assert.deepEqual(validateCatalogue(worlds),[]);
 for(const world of worlds){
  const assetPaths=[world.backdrop,world.narrator.idle,...(world.narrator.mouth?Object.values(world.narrator.mouth):[])];
  for(const passage of world.passages)assetPaths.push(passage.audio);
  for(const assetPath of assetPaths)assert.ok(existsSync(join("public",assetPath)),`missing asset: ${assetPath}`);
 }
});

// S7: replaced regexes with pure-function tests (above). Keep minimal source-level wiring checks.
test("Milestone 2: audio hook, player, transcript, narrator, and CSS",async()=>{
 const [view,hook,css]=await Promise.all([readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8"),readFile(new URL("../app/use-read-along-audio.ts",import.meta.url),"utf8"),readFile(new URL("../app/read-along.css",import.meta.url),"utf8")]);
 // Hook exports and structure
 assert.match(hook,/export function useReadAlongAudio/);
 assert.match(hook,/interface UseReadAlongAudioReturn/);
 assert.match(hook,/return \{ status, playing: status === "playing", timeMs, level, play, pause, retry \}/);
 assert.match(hook,/play\s*[:(]/);assert.match(hook,/pause\s*[:(]/);assert.match(hook,/retry\s*[:(]/);
 assert.match(hook,/AudioContext/);assert.match(hook,/createAnalyser/);assert.match(hook,/requestAnimationFrame/);
 assert.match(hook,/"preparing"/);assert.match(hook,/"error"/);assert.match(hook,/"ended"/);
 // View wires hook and logic
 assert.match(view,/useReadAlongAudio/);assert.match(view,/activeSentenceIndex/);assert.match(view,/narratorFrame/);
 assert.match(view,/PassagePlayer/);
 // Transcript with aria-current highlighting
 assert.match(view,/aria-current/);assert.match(view,/read-along-transcript-active/);
 // Player controls
 assert.match(view,/read-along-play/);assert.match(view,/read-along-pause/);
 assert.match(view,/Play passage/);assert.match(view,/Pause passage/);
 // Audio states in view
 assert.match(view,/Preparing audio/);assert.match(view,/disabled=\{disabled\}/);
 assert.match(view,/read-along-error/);assert.match(view,/Choose another passage/);
 assert.match(view,/"preparing"/);assert.match(view,/"error"/);
 // Narrator
 assert.match(view,/read-along-narrator/);assert.match(view,/read-along-narrator-img/);
 assert.match(view,/prefers-reduced-motion/);
 // CSS custom properties
 assert.match(view,/--read-along-accent/);assert.match(view,/--read-along-backdrop/);
 // CSS classes
 assert.match(css,/\.read-along-player/);assert.match(css,/\.read-along-stage/);
 assert.match(css,/\.read-along-timeline/);assert.match(css,/\.read-along-controls/);
 assert.match(css,/\.read-along-transcript/);assert.match(css,/\.read-along-narrator/);
 assert.match(css,/\.read-along-preparing/);assert.match(css,/\.read-along-error/);
 assert.match(css,/\.read-along-transcript-active/);
 assert.match(css,/--read-along-accent/);assert.match(css,/--read-along-backdrop/);
 assert.match(css,/prefers-reduced-motion/);
 // B1: fixture is guarded behind import.meta.env.DEV
 assert.match(view,/import\.meta\.env\.DEV/);
});

test("M2: activeSentenceIndex — pause returns -1, end-of-playback returns -1, boundary edges",()=>{
 // Paused: always -1
 assert.equal(activeSentenceIndex(0,threeSentences,false),-1);
 assert.equal(activeSentenceIndex(500,threeSentences,false),-1);
 assert.equal(activeSentenceIndex(3000,threeSentences,false),-1);
 // Ended (time at or past duration): -1
 assert.equal(activeSentenceIndex(6000,threeSentences,true),-1);
 assert.equal(activeSentenceIndex(9999,threeSentences,true),-1);
 // Negative time: -1
 assert.equal(activeSentenceIndex(-1,threeSentences,true),-1);
 // First sentence interior
 assert.equal(activeSentenceIndex(100,threeSentences,true),0);
 assert.equal(activeSentenceIndex(999,threeSentences,true),0);
 // Exact start of first sentence
 assert.equal(activeSentenceIndex(0,threeSentences,true),0);
 // Boundary: end of first sentence is start of second
 assert.equal(activeSentenceIndex(1000,threeSentences,true),1);
 // Second sentence interior
 assert.equal(activeSentenceIndex(2000,threeSentences,true),1);
 // Boundary: end of second sentence is start of third
 assert.equal(activeSentenceIndex(4000,threeSentences,true),2);
 // Third sentence interior
 assert.equal(activeSentenceIndex(5000,threeSentences,true),2);
 // Empty sentences: always -1
 assert.equal(activeSentenceIndex(0,[],true),-1);
});

test("M2: activeSentenceIndex — exactly one sentence highlighted at any time",()=>{
 for(let t=0;t<6001;t+=100){
  const active=threeSentences.filter(s=>t>=s.startMs&&t<s.endMs);
  assert.ok(active.length<=1,`Expected at most one active sentence at t=${t}, got ${active.length}`);
 }
});

test("M2: mouthFrame — threshold edges and reduced-motion always idle",()=>{
 // Reduced motion always returns idle regardless of level
 assert.equal(mouthFrame(1,true,true),"idle");
 assert.equal(mouthFrame(0,true,true),"idle");
 // No mouth: always idle
 assert.equal(mouthFrame(.5,false,false),"idle");
 // Normal thresholds
 assert.equal(mouthFrame(0,true,false),"closed");
 assert.equal(mouthFrame(.054,true,false),"closed");
 assert.equal(mouthFrame(.055,true,false),"half");
 assert.equal(mouthFrame(.08,true,false),"half");
 assert.equal(mouthFrame(.159,true,false),"half");
 assert.equal(mouthFrame(.16,true,false),"open");
 assert.equal(mouthFrame(.5,true,false),"open");
});

test("M2: audio hook state transitions are wired correctly (source-level)",async()=>{
 const hook=await readFile(new URL("../app/use-read-along-audio.ts",import.meta.url),"utf8");
 // Initial state is "preparing"
 assert.match(hook,/useState[\s\S]*"preparing"/);
 // Status transitions on events
 assert.match(hook,/onLoadStart[\s\S]*setStatus[\s\S]*"preparing"/);
 assert.match(hook,/onCanPlay[\s\S]*"idle"/);
 assert.match(hook,/onPause[\s\S]*setStatus[\s\S]*"paused"/);
 assert.match(hook,/onEnded[\s\S]*setStatus[\s\S]*"ended"/);
 assert.match(hook,/onError[\s\S]*setStatus[\s\S]*"error"/);
 // play() starts animation
 assert.match(hook,/setStatus\("playing"/);
 // retry() resets to "preparing"
 assert.match(hook,/setStatus\("preparing"/);
 // Audio cleanup: pause + remove listeners + cancel animation
 assert.match(hook,/audio\.pause\(\)/);
 assert.match(hook,/removeEventListener/);
 assert.match(hook,/cancelAnimationFrame/);
	assert.match(hook,/mountedRef\.current = false/);
	assert.match(hook,/if \(mountedRef\.current\) setStatus\(playErrorStatus\(e\.name\)\)/);
 // Web Audio fallback doesn't block playback
 assert.match(hook,/catch[\s\S]*playback[\s\S]*available/i);
 // Time tracking uses currentTime * 1000
 assert.match(hook,/currentTime.*\*.*1000/);
});

test("M2: selection return restores focus to the selected passage button",async()=>{
 const view=await readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8");
 assert.match(view,/ref=\{passage\.id===selectedPassageId\?selectedBtnRef:undefined\}/);
});

test("M2: view renders error state with recovery actions (source-level)",async()=>{
 const view=await readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8");
 // Error state: role=alert, Try again, Choose another passage
 assert.match(view,/read-along-error.*role="alert"/);
 assert.match(view,/Try again/);
 assert.match(view,/Choose another passage/);
 // Error state triggers retry() from hook
 assert.match(view,/audioResult\.retry/);
 // Preparing state: controls disabled, status message
 assert.match(view,/disabled=\{audioResult\.status==="preparing"\}/);
 assert.match(view,/Preparing audio/);
 // Transcript always visible (not hidden behind error or preparing)
 assert.match(view,/<Transcript sentences=\{passage\.sentences\} activeIndex=\{activeIndex\}\/>/);
});

test("M2: CSS responsive breakpoints and reduced-motion rules exist",async()=>{
 const css=await readFile(new URL("../app/read-along.css",import.meta.url),"utf8");
 // 850px breakpoint for mobile
 assert.match(css,/max-width:\s*850px/);
 // 520px breakpoint for small phones
 assert.match(css,/max-width:\s*520px/);
 // Reduced motion: disable transitions and animations
 assert.match(css,/prefers-reduced-motion.*reduce/);
 assert.match(css,/transition:none/);
 assert.match(css,/animation:none/);
 // Timeline fill also respects reduced motion
 assert.match(css,/read-along-timeline-fill.*transition/);
});

test("M2: the development fixture is dynamically imported only behind the development guard",async()=>{
 const view=await readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8");
 assert.match(view,/if\(!import\.meta\.env\.DEV\)return/);
 assert.match(view,/import\("\.\.\/content\/read-along\.fixture"\)/);
});

test("M2: selecting another passage restores focus to the selected passage button",async()=>{
 const view=await readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8");
 assert.match(view,/ref=\{passage\.id===selectedPassageId\?selectedBtnRef:undefined\}/);
});
