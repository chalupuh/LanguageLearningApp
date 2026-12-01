import {frenchCourseContext} from "../french-course";
import {frenchAccess} from "../../../lib/french-progression";
import { authorizeLearningRequest as authorizeAppRequest } from "../learning-track";
import { earnedXp, rewards, localDay } from "../../../lib/journey";
import { passages } from "../../../content/passages";
import { hasContextVocabulary } from "../../../content/french-context-vocabulary";
import { checkpoints } from "../../../content/checkpoints";
import { releases, unseenReleases } from "../../../content/releases";
import {crosswordLevels,crosswordTopics,entriesForLevel,type CrosswordLevel,type CrosswordTopic} from "../../../content/french-crosswords";
import {generateCrossword} from "../../../lib/crossword";
const headers = { "Cache-Control": "private, no-store" };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });
const spanishA1LessonIds=new Set(["es-hola","es-cafe","es-desayuno","es-precio","es-direccion","es-restaurante","es-hotel","es-taxi"]);
const spanishA2LessonIds=new Set(["es-planes","es-mercado","es-ayer","es-farmacia","es-devolucion","es-finsemana","es-aeropuerto","es-habitacion","es-cita","es-cuenta"]);
const spanishLesson=(source:unknown)=>{if(typeof source!=="string"||!source.startsWith("library:"))return;const id=source.slice(8),level=spanishA1LessonIds.has(id)?"A1":spanishA2LessonIds.has(id)?"A2":undefined;return level?{id,language:"es",level,topic:"Spanish beginner",speaker:{name:"Spanish conversation"}}:undefined};
async function context(userId: string, accountUserId=userId) {
  const [{ getDb }, schema, ops] = await Promise.all([import("../../../db"), import("../../../db/schema"), import("drizzle-orm")]);
  const db = getDb();
  const [old] = await db.select().from(schema.learnerProgress).where(ops.eq(schema.learnerProgress.userId,userId));
  let legacy: any = {}; try { legacy = JSON.parse(old?.state || "{}"); } catch {}
  await db.insert(schema.journeyProfiles).values({userId,historicalXp:Math.max(0,Number.isFinite(legacy.xp)?legacy.xp:0)}).onConflictDoNothing();
  const events = await db.select().from(schema.journeyEvents).where(ops.eq(schema.journeyEvents.userId,userId));
  const [profile] = await db.select().from(schema.journeyProfiles).where(ops.eq(schema.journeyProfiles.userId,userId));
  await db.insert(schema.journeyProfiles).values({userId:accountUserId,historicalXp:0}).onConflictDoNothing();
  const [appearance]=await db.select().from(schema.journeyProfiles).where(ops.eq(schema.journeyProfiles.userId,accountUserId));
  const combined=await db.select().from(schema.journeyEvents).where(ops.or(ops.eq(schema.journeyEvents.userId,accountUserId),ops.eq(schema.journeyEvents.userId,`track:sv:${accountUserId}`),ops.eq(schema.journeyEvents.userId,`track:es:${accountUserId}`)));
  const collectionXp=earnedXp(combined);
  const frenchXp=earnedXp(combined.filter(event=>event.userId===accountUserId));
  const swedishXp=earnedXp(combined.filter(event=>event.userId===`track:sv:${accountUserId}`));
  const spanishXp=earnedXp(combined.filter(event=>event.userId===`track:es:${accountUserId}`));
  return {db,schema,ops,events,accountEvents:combined,profile:{...profile,avatar:appearance.avatar,frame:appearance.frame,background:appearance.background},legacy,collectionXp,frenchXp,swedishXp,spanishXp};
}
export async function GET(request: Request) {
  const auth = authorizeAppRequest(request); if (!auth.identity) return reply({error:"Sign in to see your journey."},auth.status);
  try {
    const course=auth.language==="fr"?await frenchCourseContext(auth.identity.userId):null;
    const {events,profile,legacy,collectionXp,frenchXp,swedishXp,spanishXp,accountEvents} = await context(auth.identity.userId,auth.accountUserId);
    const used = new Set(events.filter(e=>e.kind==="checkpoint").map(e=>e.source));
    const candidate=auth.language==="fr"?checkpoints.find(c=>!used.has(c.id)):undefined;
    const next=candidate&&(!course||frenchAccess(candidate.level.startsWith("B2")?"B2":"B1",course.course,course.completed))?candidate:undefined;
    const last = Math.max(0,...events.filter(e=>e.kind==="checkpoint").map(e=>e.createdAt));
    return reply({...profile,collectionXp,frenchXp,swedishXp,spanishXp,userId:undefined,releases:unseenReleases(accountEvents,legacy.lastSeenUpdateId),events:events.map(({userId,...e})=>e).sort((a,b)=>b.createdAt-a.createdAt),checkpoint:next?{...next,questions:next.questions.map(({answer,...q})=>q)}:null,checkpointAvailableAt:last?last+7*86400000:0});
  } catch { return reply({error:"Your journey could not be loaded. Please retry."},503); }
}
export async function POST(request: Request) {
  const auth = authorizeAppRequest(request); if (!auth.identity) return reply({error:"Sign in to record practice."},auth.status);
  if (request.headers.get("origin") && request.headers.get("origin")!==new URL(request.url).origin) return reply({error:"Invalid origin."},403);
  const body = await request.json().catch(()=>null);
  if (!body || typeof body.kind!=="string" || typeof body.source!=="string" || !body.source || body.source.length>240) return reply({error:"Invalid activity."},400);
  try {
    const userId=auth.identity.userId, c=await context(userId,auth.accountUserId), now=Date.now(), day=localDay(new Date(now));
    if(auth.language==="fr"){
      const course=await frenchCourseContext(userId);
      const lesson=passages.find(p=>body.source==="library:"+p.id);
      const checkpoint=checkpoints.find(check=>check.id===body.source);
      if((lesson&&!frenchAccess(lesson.level,course.course,course.completed))||(body.kind==="checkpoint"&&!frenchAccess(checkpoint?.level.startsWith("B2")?"B2":"B1",course.course,course.completed)))return reply({error:"Complete the previous course stage first."},403);
    }
    let kind=body.kind, xp=0, id="", data:Record<string,unknown>={};
    const confirmUsage=async()=>{
      const usageId=typeof body.usageSessionId==="string"&&/^[-\w]{36}$/.test(body.usageSessionId)?body.usageSessionId:`confirmed:${auth.language}:${body.source}:${day}`;
      // Analytics must not prevent saving the learning loop if its storage is unavailable.
      try{await c.db.insert(c.schema.usageSessions).values({userId:auth.accountUserId!,id:usageId,email:auth.identity!.email,source:body.source,startedAt:now,lastActiveAt:now,stage:3,completedAt:now}).onConflictDoUpdate({target:[c.schema.usageSessions.userId,c.schema.usageSessions.id],set:{completedAt:now,lastActiveAt:now,stage:3},setWhere:c.ops.and(c.ops.eq(c.schema.usageSessions.source,body.source),c.ops.isNull(c.schema.usageSessions.completedAt))})}catch{}
    };
    if(kind==="release-seen"){
      const index=releases.findIndex(r=>r.id===body.source);
      if(index<0)return reply({error:"Unknown update."},400);
      // Keep each insert below D1's 100 bound-parameter limit as history grows.
      const seen=releases.slice(0,index+1);
      for(let start=0;start<seen.length;start+=10)await c.db.insert(c.schema.journeyEvents).values(seen.slice(start,start+10).map(r=>({userId:auth.accountUserId!,id:"release-seen:"+r.id,kind,source:r.id,xp:0,createdAt:now,details:"{}"}))).onConflictDoNothing();
      return reply({saved:true});
    }
    if (kind==="equip") {
      const category=body.category;
      if (!["avatar","background","frame"].includes(category)) return reply({error:"Unknown cosmetic type."},400);
      const reward=rewards.find(r=>r.id===body.source&&r.kind===category);
      if (body.source!=="default" && (!reward || c.collectionXp<reward.xp)) return reply({error:"This item has not been unlocked yet."},403);
      await c.db.update(c.schema.journeyProfiles).set({[category]:body.source}).where(c.ops.eq(c.schema.journeyProfiles.userId,auth.accountUserId!));
      return reply({saved:true});
    }
    if (body.kind==="goal") {
      if (![2,3,4,5,6,7].includes(body.goal)) return reply({error:"Choose 2–7 practice days."},400);
      await c.db.update(c.schema.journeyProfiles).set({weeklyGoal:body.goal}).where(c.ops.eq(c.schema.journeyProfiles.userId,userId));
      return reply({saved:true});
    }
    const passage=passages.find(p=>"library:"+p.id===body.source&&(p.language||"fr")===auth.language)||(auth.language==="es"?spanishLesson(body.source):undefined);
    const studio=/^studio:[\w-]{11}:\d+:\d+$/.test(body.source);
    if (kind==="loop" || kind==="review") {
      // The pilot is optional. Earlier clients can still send the shadowed flag.
      const vocabularyPilot = passage && hasContextVocabulary(passage);
      const finishedStepThree = vocabularyPilot || body.rehearsed===true || (body.rehearsed===undefined && body.shadowed===true);
      if ((!passage&&!studio) || typeof body.summary!=="string" || body.summary.trim().length<(auth.language==="sv"||passage?.level==="A1"?5:15) || body.summary.length>1200 || typeof body.retell!=="string" || body.retell.trim().length<(auth.language==="sv"||passage?.level==="A1"?5:15) || body.retell.length>10000 || body.decoded!==true || !finishedStepThree) return reply({error:vocabularyPilot?"Complete your summary, Listen closer activity, and retell first.":"Complete your summary, Listen closer activity, rehearsal, and retell first."},400);
      const prior=c.events.find(e=>e.source===body.source&&(e.kind==="loop"||e.kind==="review"));
      const legacyDone=passage&&c.legacy.completed?.includes(passage.id);
      if (prior || legacyDone || kind==="review") {
        kind="review";
        const due=passage?Date.parse(c.legacy.reviews?.[passage.id]||""):prior?prior.createdAt+86400000:NaN;
        if (!Number.isFinite(due)||due>now || c.events.some(e=>e.source===body.source&&(e.kind==="loop"||e.kind==="review")&&e.createdAt>now-86400000)) { await confirmUsage(); return reply({awarded:0,message:"Practice saved in your lesson. XP returns when this passage is due for review."}); }
        xp=20; id="review:"+body.source+":"+day;
      } else { xp=40; id="loop:"+body.source; }
      data={speaker:passage?.speaker.name||"Studio",topic:passage?.topic||"Personal video",level:passage?.level||"Uncalibrated Studio",day};
    } else if (kind==="crossword") {
      const sizes={quick:{board:13,words:7,xp:5},standard:{board:15,words:9,xp:8},challenge:{board:17,words:11,xp:10}} as const;
      const level=body.level as CrosswordLevel,size=body.size as keyof typeof sizes,topic=body.topic as CrosswordTopic,config=sizes[size];
      if(auth.language!=="fr"||typeof body.seed!=="string"||!/^crossword:[A-Za-z0-9:-]{1,100}$/.test(body.source)||body.source!=="crossword:"+body.seed||!crosswordLevels.includes(level)||!config||!crosswordTopics.includes(topic)||!body.answers||typeof body.answers!=="object"||Array.isArray(body.answers)||!Number.isInteger(body.hints)||body.hints<0||body.hints>50||!Number.isInteger(body.reveals)||body.reveals<0||body.reveals>config.words)return reply({error:"Complete a valid French crossword first."},400);
      const puzzle=generateCrossword(entriesForLevel(level),{level,seed:body.seed,size:config.board,wordCount:config.words,preferredTopic:topic});
      const expected=new Map<string,string>();for(const word of puzzle.words)for(let index=0;index<word.answerKey.length;index++)expected.set(`${word.row+(word.direction==="down"?index:0)}:${word.col+(word.direction==="across"?index:0)}`,word.answerKey[index]);
      const submitted=body.answers as Record<string,unknown>;
      if(Object.keys(submitted).length>expected.size||[...expected].some(([key,letter])=>submitted[key]!==letter))return reply({error:"Finish every crossword square before recording it."},400);
      id="crossword:"+body.seed;const assistance=Math.min(config.xp-2,Math.min(5,body.hints)+body.reveals*2);xp=Math.max(2,config.xp-assistance);
      data={level,size,topic,hints:body.hints,reveals:body.reveals,wordCount:puzzle.words.length,day,evidence:"Completed vocabulary practice; not a proficiency score."};
    } else if (kind==="phrase") {
      if (!c.legacy.savedPhrases?.includes(body.source) || !["Again","Hard","Good","Easy"].includes(body.rating)) return reply({error:"Review a saved phrase first."},400);
      const due=c.legacy.phraseReviews?.[body.source];
      if (due&&Date.parse(due)>now) return reply({awarded:0});
      if(c.events.some(e=>e.kind==="phrase"&&e.source===body.source&&localDay(new Date(e.createdAt))===day))return reply({awarded:0});
      id="phrase:"+body.source+":"+day; data={rating:body.rating,day};
      // One review-set award per practice day, independent of how many phrases it contains.
      xp=0;
    } else if (kind==="shadow" || kind==="rehearse") {
      if ((!passage&&!studio)||body.repeated!==true) return reply({error:"Complete a listen-and-repeat retry first."},400);
      // Share the historical daily key so renamed activities cannot double XP.
      if(c.events.some(e=>(e.kind==="shadow"||e.kind==="rehearse")&&e.source===body.source&&localDay(new Date(e.createdAt))===day))return reply({awarded:0,message:"Practice already recorded today."});
      id="shadow:"+body.source+":"+day; xp=10; data={day};
    } else if (kind==="observation") {
      if ((!passage&&!studio)||!Number.isFinite(body.score)||body.score<0||body.score>100||!["first","replay","familiar","unknown","slowed","transcript"].includes(body.condition)) return reply({error:"Invalid listening observation."},400);
      const familiar=c.events.some(e=>e.source===body.source&&(e.kind==="observation"||e.kind==="loop"||e.kind==="review"))||(passage&&c.legacy.completed?.includes(passage.id));
      id="observation:"+body.source+":"+day; data={score:body.score,condition:familiar?"familiar":body.condition,level:passage?.level||"Uncalibrated Studio",topic:passage?.topic||"Personal video",day};
    } else if (kind==="checkpoint") {
      const check=auth.language==="fr"?checkpoints.find(c=>c.id===body.source):undefined;
      if (!check||!Array.isArray(body.answers)||body.answers.length!==check.questions.length||body.answers.some((a:unknown)=>!Number.isInteger(a)||Number(a)<0||Number(a)>2)||!Number.isInteger(body.listens)||body.listens<1||body.listens>100) return reply({error:"Listen and answer all checkpoint questions."},400);
      const previous=c.events.find(e=>e.kind==="checkpoint"&&e.source===check.id);
      if(previous)return reply({awarded:0,result:JSON.parse(previous.details),message:"Already recorded — no duplicate XP."});
      const next=checkpoints.find(check=>!c.events.some(e=>e.kind==="checkpoint"&&e.source===check.id));
      if(next?.id!==check.id)return reply({error:"Complete the next available checkpoint in order."},409);
      if (c.events.some(e=>e.kind==="checkpoint"&&e.source!==check.id&&e.createdAt>now-7*86400000)) return reply({error:"Your next checkpoint opens seven days after the last one."},409);
      id="checkpoint:"+check.id; xp=25;
      data={score:Math.round(check.questions.filter((q,i)=>q.answer===body.answers[i]).length/check.questions.length*100),skills:check.questions.map((q,i)=>({skill:q.skill,correct:q.answer===body.answers[i],answer:q.options[q.answer]})),condition:body.listens===1?"first":"replay",level:check.level,day};
    } else return reply({error:"Unknown activity."},400);
    data.weeklyGoal=c.profile.weeklyGoal;
    const inserted=await c.db.insert(c.schema.journeyEvents).values({userId,id,kind,source:body.source,xp,createdAt:now,details:JSON.stringify(data)}).onConflictDoNothing().returning();
    let awarded=inserted.length?xp:0;
    if(kind==="loop"||kind==="review")await confirmUsage();
    if(kind==="phrase"){
      const alreadyAwarded=c.events.some(e=>e.kind==="phrase-set"&&localDay(new Date(e.createdAt))===day);
      const bonus=alreadyAwarded?[]:await c.db.insert(c.schema.journeyEvents).values({userId,id:"phrase-set:"+day,kind:"phrase-set",source:day,xp:10,createdAt:now,details:JSON.stringify({day,weeklyGoal:c.profile.weeklyGoal})}).onConflictDoNothing().returning();
      awarded=bonus.length?10:0;
    }
    return reply({awarded,result:inserted.length?data:undefined,message:inserted.length?"Practice recorded.":"Already recorded — no duplicate XP."});
  } catch { return reply({error:"Practice could not be saved. Retry to record it safely without duplicate XP."},503); }
}
