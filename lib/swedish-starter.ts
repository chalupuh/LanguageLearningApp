import { nextReview, type ReviewMemory } from "./review-schedule.ts";

export const swedishStarterSteps = ["greeting", "meaning", "reply"] as const;
export type SwedishStarterStep = typeof swedishStarterSteps[number];
type StarterReview = ReviewMemory & { due: string };
export type SwedishStarterProgress = {
  steps: SwedishStarterStep[];
  review?: StarterReview;
};

export const emptySwedishStarter: SwedishStarterProgress = { steps: [] };
const starterRoutes = {
  "swedish-start": "start",
  "swedish-review": "review",
  "swedish-repeat": "repeat",
  "swedish-repeat-review": "repeat-review",
} as const;
export type SwedishStarterDestination = keyof typeof starterRoutes;
export type SwedishStarterAction = { label: string; destination: SwedishStarterDestination };

export const swedishStarterHash = (destination: SwedishStarterDestination) => `#swedish/${starterRoutes[destination]}`;

export function readSwedishStarterDestination(fragment: string | undefined) {
  return (Object.keys(starterRoutes) as SwedishStarterDestination[]).find(destination => starterRoutes[destination] === fragment);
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

export function swedishTodayStarterAction(greeting: SwedishStarterProgress, repeat: SwedishStarterProgress, experienced: boolean, now = Date.now()) {
  const greetingFinished = nextSwedishStarterStep(greeting) === "finished";
  const repeatFinished = nextSwedishStarterStep(repeat) === "finished";
  if (repeat.steps.length && !repeatFinished) return swedishRepeatAction(repeat, now);
  if (!greetingFinished && (greeting.steps.length || (!experienced && !repeatFinished))) {
    return swedishStarterAction(greeting, experienced, now);
  }
  if (swedishStarterReviewDue(repeat, now)) return swedishRepeatAction(repeat, now);
  if (swedishStarterReviewDue(greeting, now)) return swedishStarterAction(greeting, experienced, now);
  if (greetingFinished && !repeatFinished) return swedishRepeatAction(repeat, now);
}
