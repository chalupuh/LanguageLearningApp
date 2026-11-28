import type {ReadAlongSentence,ReadAlongWorld} from "../content/read-along";

export function validateCatalogue(worlds:readonly ReadAlongWorld[]):string[]{
 const errors:string[]=[];
 if(worlds.length!==0&&worlds.length!==3)errors.push("The catalogue must contain three worlds.");
 const worldIds=new Set<string>();const passageIds=new Set<string>();
 for(const world of worlds){
  if(worldIds.has(world.id))errors.push(`Duplicate world id: ${world.id}.`);worldIds.add(world.id);
  const narratorIds=new Set(world.narrators.map(narrator=>narrator.id));
  if(narratorIds.size!==world.narrators.length)errors.push(`${world.name} has duplicate narrator ids.`);
  const b1=world.passages.filter(passage=>passage.level==="B1").length,b2=world.passages.filter(passage=>passage.level==="B2").length;
  if(b1!==2||b2!==2||world.passages.length!==4)errors.push(`${world.name} must contain two B1 and two B2 passages.`);
  for(const passage of world.passages){
   if(passage.worldId!==world.id)errors.push(`${passage.id} belongs to the wrong world.`);
   if(!narratorIds.has(passage.narratorId))errors.push(`${passage.id} has no matching narrator.`);
   if(passageIds.has(passage.id))errors.push(`Duplicate passage id: ${passage.id}.`);passageIds.add(passage.id);
   if(passage.durationMs<=0||passage.sentences.length===0||passage.comprehensionPoints.length===0)errors.push(`${passage.id} is missing required passage content.`);
   let previousEnd=0;
   for(const sentence of passage.sentences){
    if(!sentence.text.trim()||sentence.startMs<previousEnd||sentence.endMs<=sentence.startMs||sentence.endMs>passage.durationMs)errors.push(`${passage.id} has invalid sentence timings.`);
    previousEnd=sentence.endMs;
   }
  }
 }
 return errors;
}

export function activeSentenceIndex(timeMs:number,sentences:readonly ReadAlongSentence[],playing:boolean):number{
 if(!playing)return -1;
 return sentences.findIndex(sentence=>timeMs>=sentence.startMs&&timeMs<sentence.endMs);
}

export function mouthFrame(rms:number,hasMouth:boolean,reducedMotion:boolean):"idle"|"closed"|"half"|"open"{
 if(!hasMouth||reducedMotion)return "idle";
 if(rms>=.16)return "open";
 if(rms>=.055)return "half";
 return "closed";
}

// S7: pure helper so tests can verify narrator frame selection without regexing the view.
export function narratorFrame(rms:number,hasMouth:boolean,reducedMotion:boolean,playing:boolean):"idle"|"closed"|"half"|"open"{
 return mouthFrame(rms,hasMouth,reducedMotion||!playing);
}

// S7: pure helper so tests can verify how play() rejections are classified.
export function playErrorStatus(name:string):"idle"|"error"{
 if(name==="AbortError")return "idle";
 if(name==="NotAllowedError")return "idle";
 return "error";
}

export const readAlongSummaryLimit=1200;
export function isSubmittableSummary(text:string):boolean{
 const length=text.trim().length;
 return length>0&&length<=readAlongSummaryLimit;
}
