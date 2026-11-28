import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swedishRepeatLesson, swedishStarterClips } from "../content/swedish-starter.ts";
import { mergeProgress } from "../lib/progress-sync.ts";
import { validSwedishLabState } from "../lib/swedish-lab.ts";
import {
  advanceSwedishStarter, emptySwedishStarter, nextSwedishStarterStep,
  readSwedishStarter, reviewSwedishStarter, swedishStarterAction, swedishRepeatAction, swedishTodayStarterAction,
  readSwedishStarterDestination, swedishStarterHash,
} from "../lib/swedish-starter.ts";

const now = Date.parse("2026-11-27T12:00:00Z");

test("the Swedish starter resumes in order and schedules one milestone", () => {
  assert.equal(swedishStarterAction(emptySwedishStarter, false, now).label, "Start Swedish · 3 min");
  assert.equal(swedishStarterAction(emptySwedishStarter, true, now).label, "Try the Swedish starter");
  assert.equal(advanceSwedishStarter(emptySwedishStarter, "reply", now), emptySwedishStarter);
  const heard = advanceSwedishStarter(emptySwedishStarter, "greeting", now);
  assert.equal(nextSwedishStarterStep(heard), "meaning");
  assert.equal(swedishStarterAction(heard, false, now).label, "Continue Swedish");
  const understood = advanceSwedishStarter(heard, "meaning", now);
  const finished = advanceSwedishStarter(understood, "reply", now);
  assert.equal(nextSwedishStarterStep(finished), "finished");
  assert.equal(advanceSwedishStarter(finished, "reply", now + 1), finished);
  assert.equal(validSwedishLabState({ completedMissionIds: ["cafe"], starter: finished }).completedMissionIds[0], "cafe");
  assert.deepEqual(readSwedishStarter({ steps: ["greeting", "greeting", "unexpected"], review: finished.review }), heard);
  assert.equal(swedishStarterAction(finished, false, now).destination, "swedish-start");
  assert.equal(swedishStarterAction(finished, false, Date.parse(finished.review.due)).destination, "swedish-review");
});

test("a stale device cannot replace completion or split a newer review from its due date", () => {
  const heard = advanceSwedishStarter(emptySwedishStarter, "greeting", now);
  const understood = advanceSwedishStarter(heard, "meaning", now);
  const finished = advanceSwedishStarter(understood, "reply", now);
  const reviewed = reviewSwedishStarter(finished, false, now + 86400000);
  const olderReview = reviewSwedishStarter(finished, true, now + 60000);
  const state = starter => ({ swedishLab: { starter } });
  const merged = mergeProgress(state(heard), state(understood), state(reviewed));
  assert.deepEqual(readSwedishStarter(merged.swedishLab.starter), reviewed);
  const concurrent = mergeProgress(state(finished), state(olderReview), state(reviewed));
  assert.deepEqual(readSwedishStarter(concurrent.swedishLab.starter), reviewed);
});

test("the repeat lesson follows greetings and keeps its own progress, review and links", () => {
  const practice = (now) => ["greeting", "meaning", "reply"].reduce(
    (progress, step) => advanceSwedishStarter(progress, step, now), emptySwedishStarter);
  const greeting = practice(now);
  const partial = advanceSwedishStarter(emptySwedishStarter, "greeting", now);
  const repeat = practice(now + 3600000);
  assert.equal(swedishTodayStarterAction(emptySwedishStarter, emptySwedishStarter, false, now).destination, "swedish-start");
  assert.equal(swedishTodayStarterAction(greeting, emptySwedishStarter, true, now).destination, "swedish-repeat");
  assert.equal(swedishTodayStarterAction(greeting, emptySwedishStarter, true, Date.parse(greeting.review.due)).destination, "swedish-review");
  assert.equal(swedishTodayStarterAction(greeting, partial, true, now).label, "Continue asking for repetition");
  assert.equal(swedishTodayStarterAction(greeting, repeat, true, Date.parse(greeting.review.due)).destination, "swedish-review");
  assert.equal(swedishRepeatAction(repeat, Date.parse(repeat.review.due)).destination, "swedish-repeat-review");
  const baseline = { swedishLab: { starter: greeting } };
  const local = { swedishLab: { starter: greeting, repeatStarter: repeat } };
  const updatedGreeting = reviewSwedishStarter(greeting, true, now + 86400000);
  const remote = { swedishLab: { starter: updatedGreeting } };
  const merged = validSwedishLabState(mergeProgress(baseline, local, remote).swedishLab);
  assert.deepEqual(merged.starter, updatedGreeting);
  assert.deepEqual(merged.repeatStarter, repeat);
  assert.equal(validSwedishLabState(baseline.swedishLab).repeatStarter, undefined);
  for (const [fragment, destination] of [["start", "swedish-start"], ["review", "swedish-review"], ["repeat", "swedish-repeat"], ["repeat-review", "swedish-repeat-review"]]) {
    assert.equal(readSwedishStarterDestination(fragment), destination);
    assert.equal(swedishStarterHash(destination), `#swedish/${fragment}`);
  }
  assert.equal(readSwedishStarterDestination("other"), undefined);
  assert.equal(swedishRepeatLesson.reply.choices[swedishRepeatLesson.reply.correct].text, "Kan du säga det igen?");
  assert.equal(swedishRepeatLesson.reply.followUp.clip, swedishStarterClips.roomAgain);
});

test("every Swedish starter clip is a short bundled mono PCM asset", () => {
  for (const { audio } of Object.values(swedishStarterClips)) {
    const wave = readFileSync(new URL("../public" + audio, import.meta.url));
    assert.equal(wave.toString("ascii", 0, 4), "RIFF");
    assert.equal(wave.toString("ascii", 8, 12), "WAVE");
    assert.equal(wave.readUInt16LE(22), 1);
    assert.equal(wave.readUInt32LE(24), 24000);
    assert.equal(wave.readUInt16LE(34), 16);
    assert.equal(wave.readUInt32LE(40), wave.length - 44);
    assert.ok(wave.length > 12044 && wave.length < 144044, audio);
  }
});
