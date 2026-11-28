import { emptySwedishStarter, readSwedishStarter, swedishAddedUnits, swedishCourseUnits, swedishStarterSteps, type SwedishAddedUnit, type SwedishCourseUnit, type SwedishStarterProgress } from "./swedish-starter.ts";

export type SwedishLabState={
  completedActivityIds:string[];
  masteredNounIds:string[];
  dailyMinuteDates:string[];
  completedMissionIds:string[];
  missionVariationIds?:string[];
  starter?: SwedishStarterProgress;
  repeatStarter?: SwedishStarterProgress;
  course?: Partial<Record<SwedishAddedUnit, SwedishStarterProgress>>;
};

export const emptySwedishLabState:SwedishLabState={completedActivityIds:[],masteredNounIds:[],dailyMinuteDates:[],completedMissionIds:[]};

const strings=(value:unknown,limit=120)=>Array.isArray(value)?[...new Set(value.filter((item):item is string=>typeof item==="string"&&item.length>0&&item.length<=120))].slice(0,limit):[];

export function validSwedishLabState(value:unknown):SwedishLabState{
  const state=value&&typeof value==="object"?value as Partial<SwedishLabState>:{};
  return {
    completedActivityIds:strings(state.completedActivityIds),
    masteredNounIds:strings(state.masteredNounIds,40),
    dailyMinuteDates:strings(state.dailyMinuteDates,400).filter(date=>/^\d{4}-\d{2}-\d{2}$/.test(date)),
    completedMissionIds:strings(state.completedMissionIds,20),
    ...(state.missionVariationIds ? { missionVariationIds: strings(state.missionVariationIds,20) } : {}),
    ...(state.starter ? { starter: readSwedishStarter(state.starter) } : {}),
    ...(state.repeatStarter ? { repeatStarter: readSwedishStarter(state.repeatStarter) } : {}),
    ...(state.course ? { course: Object.fromEntries(swedishAddedUnits
      .filter(unit => state.course?.[unit])
      .map(unit => [unit, readSwedishStarter(state.course?.[unit])])) } : {}),
  };
}

export function swedishUnitProgress(state: SwedishLabState, unit: SwedishCourseUnit) {
  return (unit === "greeting" ? state.starter : unit === "repeat" ? state.repeatStarter : state.course?.[unit]) ?? emptySwedishStarter;
}

export function updateSwedishUnit(state: SwedishLabState, unit: SwedishCourseUnit, update: (progress: SwedishStarterProgress) => SwedishStarterProgress): SwedishLabState {
  const current = swedishUnitProgress(state, unit);
  const progress = update(current);
  if (progress === current) return state;
  if (unit === "greeting") return { ...state, starter: progress };
  if (unit === "repeat") return { ...state, repeatStarter: progress };
  return { ...state, course: { ...state.course, [unit]: progress } };
}

// An earlier device can save other Lab activities without knowing the newer unit fields.
export function preserveSwedishCourseProgress(incoming: unknown, saved: unknown): SwedishLabState {
  let state = validSwedishLabState(incoming ?? saved);
  const previous = validSwedishLabState(saved);
  for (const unit of swedishCourseUnits) {
    const old = swedishUnitProgress(previous, unit);
    if (!old.steps.length) continue;
    state = updateSwedishUnit(state, unit, current => {
      const steps = swedishStarterSteps.filter(step => old.steps.includes(step) || current.steps.includes(step));
      const review = !current.review || (old.review && Date.parse(old.review.reviewedAt) > Date.parse(current.review.reviewedAt))
        ? old.review : current.review;
      return review ? { steps, review } : { steps };
    });
  }
  if (state.missionVariationIds || previous.missionVariationIds) {
    state.missionVariationIds = [...new Set([...(previous.missionVariationIds ?? []), ...(state.missionVariationIds ?? [])])].slice(0, 20);
  }
  return state;
}

export function normalizeSwedish(value:string,stripMarks=false){
  const base=value.toLocaleLowerCase("sv-SE").normalize("NFC").replace(/[.,!?;:”“"'’]/g,"").replace(/\s+/g," ").trim();
  return stripMarks?base.normalize("NFD").replace(/[\u0300-\u036f]/g,""):base;
}

export function evaluateSwedishDictation(input:string,answer:string):"correct"|"marks"|"retry"{
  if(normalizeSwedish(input)===normalizeSwedish(answer))return "correct";
  if(normalizeSwedish(input,true)===normalizeSwedish(answer,true))return "marks";
  return "retry";
}

export function swedishDictationLetterCorrections(input: string, answer: string) {
  if (evaluateSwedishDictation(input, answer) !== "marks") return [];
  const entered = normalizeSwedish(input).split(" ");
  return normalizeSwedish(answer).split(" ").flatMap((word, wordIndex) => {
    const letters = Array.from(entered[wordIndex] ?? "");
    return Array.from(word).flatMap((expected, index) => {
      const actual = letters[index];
      return actual && actual !== expected ? [{ actual, expected, word }] : [];
    });
  });
}

export function sentenceAnswerIsCorrect(tokens:string[],answers:readonly (readonly string[])[]){
  const candidate=normalizeSwedish(tokens.join(" "));
  return answers.some(answer=>normalizeSwedish(answer.join(" "))===candidate);
}

export function dailySwedishIndex(date:string,count:number){
  const parts=date.split("-").map(Number);const serial=(parts[0]||0)*372+(parts[1]||0)*31+(parts[2]||0);
  return count?serial%count:0;
}
