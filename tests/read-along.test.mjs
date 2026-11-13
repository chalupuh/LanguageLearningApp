import test from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {readFile} from "node:fs/promises";
import {join} from "node:path";
import {activeSentenceIndex,isSubmittableSummary,mouthFrame,validateCatalogue} from "../lib/read-along.ts";
import {worlds} from "../content/read-along.ts";

const sentences=[{text:"Bonjour.",startMs:0,endMs:500},{text:"Au revoir.",startMs:500,endMs:1000}];
const fixtureWorlds=["elden-ring","dark-souls","tainted-grail"].map((id,index)=>({id,name:`World ${index+1}`,accent:"#000000",backdrop:`/images/read-along/${id}/backdrop.webp`,narrator:{idle:`/images/read-along/${id}/idle.webp`,alt:"Narrator"},passages:["B1","B2"].flatMap(level=>[0,1].map(number=>({id:`${id}-${level}-${number}`,worldId:id,level,title:`${level} passage ${number+1}`,audio:`/audio/read-along/${id}/${level}-${number}.mp3`,durationMs:1000,sentences,comprehensionPoints:["What happened?"]})))}));
test("Read Along helpers cover timing edges, pauses, summaries, and reduced motion",()=>{
 assert.equal(activeSentenceIndex(0,sentences,true),0);assert.equal(activeSentenceIndex(500,sentences,true),1);assert.equal(activeSentenceIndex(1000,sentences,true),-1);assert.equal(activeSentenceIndex(200,sentences,false),-1);
 assert.equal(isSubmittableSummary("   "),false);assert.equal(isSubmittableSummary("Une histoire"),true);
 assert.equal(mouthFrame(.2,true,false),"open");assert.equal(mouthFrame(.08,true,false),"half");assert.equal(mouthFrame(.01,true,true),"idle");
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
