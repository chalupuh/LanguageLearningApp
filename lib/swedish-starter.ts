import { nextReview, type ReviewMemory } from "./review-schedule.ts";

export const swedishStarterSteps = ["greeting", "meaning", "reply"] as const;
export type SwedishStarterStep = typeof swedishStarterSteps[number];
type StarterReview = ReviewMemory & { due: string };
export type SwedishStarterProgress = {
  steps: SwedishStarterStep[];
  review?: StarterReview;
};

export const emptySwedishStarter: SwedishStarterProgress = { steps: [] };
export const swedishAddedUnits = ["numbers", "cafe", "directions", "shopping", "plans"] as const;
export type SwedishAddedUnit = typeof swedishAddedUnits[number];
export const swedishCourseUnits = ["greeting", "repeat", ...swedishAddedUnits] as const;
export type SwedishCourseUnit = typeof swedishCourseUnits[number];
const starterRoutes = {
  "swedish-start": { fragment: "start", unit: "greeting", review: false },
  "swedish-review": { fragment: "review", unit: "greeting", review: true },
  "swedish-repeat": { fragment: "repeat", unit: "repeat", review: false },
  "swedish-repeat-review": { fragment: "repeat-review", unit: "repeat", review: true },
  "swedish-numbers": { fragment: "numbers", unit: "numbers", review: false },
  "swedish-numbers-review": { fragment: "numbers-review", unit: "numbers", review: true },
  "swedish-cafe": { fragment: "cafe", unit: "cafe", review: false },
  "swedish-cafe-review": { fragment: "cafe-review", unit: "cafe", review: true },
  "swedish-directions": { fragment: "directions", unit: "directions", review: false },
  "swedish-directions-review": { fragment: "directions-review", unit: "directions", review: true },
  "swedish-shopping": { fragment: "shopping", unit: "shopping", review: false },
  "swedish-shopping-review": { fragment: "shopping-review", unit: "shopping", review: true },
  "swedish-plans": { fragment: "plans", unit: "plans", review: false },
  "swedish-plans-review": { fragment: "plans-review", unit: "plans", review: true },
} as const satisfies Record<string, { fragment: string; unit: SwedishCourseUnit; review: boolean }>;
export type SwedishStarterDestination = keyof typeof starterRoutes;
export type SwedishStarterAction = { label: string; destination: SwedishStarterDestination };

export function isSwedishStarterDestination(value: string): value is SwedishStarterDestination {
  return Object.hasOwn(starterRoutes, value);
}

export const swedishStarterRoute = (destination: SwedishStarterDestination) => starterRoutes[destination];
export const swedishStarterHash = (destination: SwedishStarterDestination) => `#swedish/${starterRoutes[destination].fragment}`;
export function swedishCourseDestination(unit: SwedishCourseUnit, review = false): SwedishStarterDestination {
  if (unit === "greeting") return review ? "swedish-review" : "swedish-start";
  return review ? `swedish-${unit}-review` : `swedish-${unit}`;
}

export function readSwedishStarterDestination(fragment: string | undefined) {
  return (Object.keys(starterRoutes) as SwedishStarterDestination[]).find(destination => starterRoutes[destination].fragment === fragment);
}

export function readSwedishStarter(value: unknown): SwedishStarterProgress {
  if (!value || typeof value !== "object") return emptySwedishStarter;
  const { steps, review } = value as Partial<SwedishStarterProgress>;
  const validSteps = swedishStarterSteps.filter(step => Array.isArray(steps) && steps.includes(step));
  const validReview = validSteps.length === swedishStarterSteps.length && review
    && (review.rating === "Good" || review.rating === "Hard")
    && Number.isFinite(review.interval) && review.interval >= 1 && review.interval <= 90
    && Number.isSafeInteger(review.successes) && review.successes > 0
    && review.lapses === 0
    && typeof review.reviewedAt === "string" && Number.isFinite(Date.parse(review.reviewedAt))
    && typeof review.due === "string" && Date.parse(review.due) > Date.parse(review.reviewedAt);
  if (!validReview) return { steps: validSteps };
  const { interval, successes, lapses, reviewedAt, rating, due } = review;
  return { steps: validSteps, review: { interval, successes, lapses, reviewedAt, rating, due } };
}

export function nextSwedishStarterStep(progress: SwedishStarterProgress) {
  return swedishStarterSteps.find(step => !progress.steps.includes(step)) ?? "finished";
}

export function advanceSwedishStarter(progress: SwedishStarterProgress, step: SwedishStarterStep, now = Date.now()): SwedishStarterProgress {
  if (nextSwedishStarterStep(progress) !== step) return progress;
  const steps = [...progress.steps, step];
  return step === "reply" ? reviewSwedishStarter({ steps }, true, now) : { steps };
}

export function reviewSwedishStarter(progress: SwedishStarterProgress, supported: boolean, now = Date.now()): SwedishStarterProgress {
  if (nextSwedishStarterStep(progress) !== "finished") return progress;
  const { due, memory } = nextReview(progress.review, supported ? "Hard" : "Good", now);
  return { ...progress, review: { ...memory, due } };
}

export function swedishStarterAction(progress: SwedishStarterProgress, hasSwedishExperience: boolean, now = Date.now()) {
  if (nextSwedishStarterStep(progress) === "finished") {
    return swedishStarterReviewDue(progress, now)
      ? { label: "Review Swedish greetings", destination: "swedish-review" as const }
      : { label: "Practise greetings again", destination: "swedish-start" as const };
  }
  if (progress.steps.length) return { label: "Continue Swedish", destination: "swedish-start" as const };
  return { label: hasSwedishExperience ? "Try the Swedish starter" : "Start Swedish · 3 min", destination: "swedish-start" as const };
}

function swedishStarterReviewDue(progress: SwedishStarterProgress, now: number) {
  return Boolean(progress.review && Date.parse(progress.review.due) <= now);
}

export function swedishRepeatAction(progress: SwedishStarterProgress, now = Date.now()): SwedishStarterAction {
  if (nextSwedishStarterStep(progress) === "finished") {
    return swedishStarterReviewDue(progress, now)
      ? { label: "Review asking for repetition", destination: "swedish-repeat-review" }
      : { label: "Practise asking for repetition again", destination: "swedish-repeat" };
  }
  return {
    label: progress.steps.length ? "Continue asking for repetition" : "Start lesson 2 · 3 min",
    destination: "swedish-repeat",
  };
}

export function swedishCourseAction(unit: SwedishCourseUnit, progress: SwedishStarterProgress, experienced: boolean, now = Date.now()): SwedishStarterAction {
  if (unit === "greeting") return swedishStarterAction(progress, experienced, now);
  if (unit === "repeat") return swedishRepeatAction(progress, now);
  const number = swedishCourseUnits.indexOf(unit) + 1;
  const due = swedishStarterReviewDue(progress, now);
  const finished = nextSwedishStarterStep(progress) === "finished";
  const label = due ? `Review lesson ${number}` : finished ? `Practise lesson ${number} again`
    : progress.steps.length ? `Continue lesson ${number}` : `Start lesson ${number} · 3 min`;
  return { label, destination: swedishCourseDestination(unit, due) };
}

export function swedishCourseTodayAction(progress: (unit: SwedishCourseUnit) => SwedishStarterProgress, experienced: boolean, now = Date.now()) {
  const active = swedishCourseUnits.find(unit => progress(unit).steps.length > 0 && nextSwedishStarterStep(progress(unit)) !== "finished");
  const due = swedishCourseUnits.filter(unit => swedishStarterReviewDue(progress(unit), now))
    .sort((a, b) => Date.parse(progress(a).review!.due) - Date.parse(progress(b).review!.due))[0];
  const inCourse = swedishCourseUnits.some(unit => progress(unit).steps.length > 0);
  const next = (!experienced || inCourse) ? swedishCourseUnits.find(unit => nextSwedishStarterStep(progress(unit)) !== "finished") : undefined;
  const unit = active ?? due ?? next;
  return unit && swedishCourseAction(unit, progress(unit), experienced, now);
}

export function swedishCourseMilestone(progress: SwedishStarterProgress) {
  if (nextSwedishStarterStep(progress) !== "finished") return progress.steps.length ? "In progress" : "Ready to start";
  if (!progress.review || progress.review.successes < 2) return "Practised";
  return progress.review.rating === "Good" ? "Recalled in review" : "Reviewed with support";
}
