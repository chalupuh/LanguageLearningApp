import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {activeSentenceIndex,isSubmittableSummary,mouthFrame,validateCatalogue} from "../lib/read-along.ts";
import {worlds} from "../content/read-along.ts";

const sentences=[{text:"Bonjour.",startMs:0,endMs:500},{text:"Au revoir.",startMs:500,endMs:1000}];
test("Read Along helpers cover timing edges, pauses, summaries, and reduced motion",()=>{
 assert.equal(activeSentenceIndex(0,sentences,true),0);assert.equal(activeSentenceIndex(500,sentences,true),1);assert.equal(activeSentenceIndex(1000,sentences,true),-1);assert.equal(activeSentenceIndex(200,sentences,false),-1);
 assert.equal(isSubmittableSummary("   "),false);assert.equal(isSubmittableSummary("Une histoire"),true);
 assert.equal(mouthFrame(.2,true,false),"open");assert.equal(mouthFrame(.08,true,false),"half");assert.equal(mouthFrame(.01,true,true),"idle");
});
test("Read Along catalogue validation catches duplicate and overlapping fixture data",()=>{
 const passage={id:"one",worldId:"elden-ring",level:"B1",title:"One",audio:"/audio/one.mp3",durationMs:1000,sentences,comprehensionPoints:[]};
 const worlds=[{id:"elden-ring",name:"Elden Ring",accent:"#000000",backdrop:"/image.webp",narrator:{idle:"/idle.webp",alt:"Narrator"},passages:[passage,{...passage,id:"two",level:"B2"},{...passage,id:"three",level:"B1"},{...passage,id:"four",level:"B2"}]}];
 assert.match(validateCatalogue(worlds).join(" "),/three worlds/);
 assert.match(validateCatalogue([{...worlds[0],passages:[passage,{...passage,sentences:[{text:"Bad",startMs:400,endMs:700}]}]}]).join(" "),/Duplicate passage id|two B1 and two B2/);
});
test("Read Along shell dynamically imports the catalogue and includes recovery states",async()=>{
 const [view,page,mobile]=await Promise.all([readFile(new URL("../app/read-along.tsx",import.meta.url),"utf8"),readFile(new URL("../app/page.tsx",import.meta.url),"utf8"),readFile(new URL("../app/mobile-navigation.tsx",import.meta.url),"utf8")]);
 assert.match(view,/import\("\.\.\/content\/read-along"\)/);assert.match(view,/aria-busy="true"/);assert.match(view,/Loading Read Along/);assert.match(view,/Read Along is being prepared/);assert.match(view,/aria-live="polite"/);assert.match(view,/Try again/);assert.match(view,/Back to Today/);
 assert.match(page,/readalong/);assert.match(page,/readalong"\?"Read Along"/);assert.match(mobile,/readalong:"Read Along"/);
});
test("Read Along fixture catalogue has three worlds with four passages each",()=>{
 assert.equal(worlds.length,3,"fixture catalogue should have three worlds");
 const expectedIds=["elden-ring","dark-souls","tainted-grail"];
 assert.deepEqual(worlds.map(w=>w.id),expectedIds,"world ids should match expected set");
 const errors=validateCatalogue(worlds);
 assert.deepEqual(errors,[],`fixture catalogue should pass validation: ${errors.join("; ")}`);
 for(const world of worlds){
  const b1=world.passages.filter(p=>p.level==="B1").length;
  const b2=world.passages.filter(p=>p.level==="B2").length;
  assert.equal(b1,2,`${world.name} should have two B1 passages`);
  assert.equal(b2,2,`${world.name} should have two B2 passages`);
  for(const passage of world.passages){
   assert.ok(passage.sentences.length>0,`${passage.id} should have sentences`);
   assert.ok(passage.comprehensionPoints.length>0,`${passage.id} should have comprehension points`);
  }
 }
});
