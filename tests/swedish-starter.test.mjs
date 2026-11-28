import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { audioRecordings } from "../content/audio-recordings.ts";
import { swedishMissions, swedishNouns, swedishSentences } from "../content/swedish-lab.ts";
import { swedishCourseAudio } from "../content/swedish-starter-audio.ts";
import { swedishCourseApplications, swedishCourseLessons } from "../content/swedish-starter-units.ts";
import { swedishPassages } from "../content/swedish-passages.ts";
import { swedishRepeatLesson, swedishStarterClips } from "../content/swedish-starter.ts";
import { mergeProgress } from "../lib/progress-sync.ts";
import { emptySwedishLabState, preserveSwedishCourseProgress, swedishUnitProgress, updateSwedishUnit, validSwedishLabState } from "../lib/swedish-lab.ts";
import { pcmWave } from "../lib/passage-speech.ts";
import {
  advanceSwedishStarter, emptySwedishStarter, nextSwedishStarterStep,
  readSwedishStarter, reviewSwedishStarter, swedishStarterAction, swedishRepeatAction,
  readSwedishStarterDestination, swedishStarterHash,
  swedishCourseUnits, swedishCourseDestination, swedishCourseMilestone, swedishCourseTodayAction,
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

test("all seven Swedish starter units have usable routes, distinct reviews, and A1 practice", () => {
  const finish = (state, unit) => ["greeting", "meaning", "reply"].reduce(
    (state, step) => updateSwedishUnit(state, unit, progress => advanceSwedishStarter(progress, step, now)), state);
  let state = emptySwedishLabState;
  for (const unit of swedishCourseUnits) {
    const lesson = swedishCourseLessons[unit], application = swedishCourseApplications[unit];
    const getProgress = unit => swedishUnitProgress(state, unit);
    assert.equal(swedishCourseTodayAction(getProgress, false, now).destination, swedishCourseDestination(unit));
    assert.ok(lesson.models.length >= 2);
    assert.notEqual(lesson.review.clip.text, lesson.meaning.clip.text);
    assert.ok(lesson.meaning.choices[lesson.meaning.correct]);
    assert.ok(lesson.reply.choices[lesson.reply.correct]);
    assert.ok("mission" in application ? swedishMissions.some(item => item.id === application.mission)
      : swedishPassages.some(item => item.id === application.passage && item.level === "A1"));
    for (const review of [false, true]) {
      const destination = swedishCourseDestination(unit, review);
      assert.equal(readSwedishStarterDestination(swedishStarterHash(destination).split("/")[1]), destination);
    }
    state = finish(state, unit);
    assert.equal(swedishCourseMilestone(getProgress(unit)), "Practised");
  }
  assert.equal(swedishCourseTodayAction(unit => swedishUnitProgress(state, unit), false, now), undefined);
  const supported = reviewSwedishStarter(swedishUnitProgress(state, "numbers"), true, now + 86400000);
  assert.equal(swedishCourseMilestone(supported), "Reviewed with support");
  assert.equal(swedishCourseMilestone(reviewSwedishStarter(supported, false, now + 172800000)), "Recalled in review");
  assert.deepEqual(swedishCourseLessons.numbers.models.slice(0, 11).map(({clip}) => clip.meaning), Array.from({ length: 11 }, (_, i) => String(i)));
});

test("new bundled audio matches the exact Swedish transcript turn", () => {
  assert.ok(Object.keys(swedishCourseAudio).length > 10);
  for (const [text, file] of Object.entries(swedishCourseAudio)) {
    const scene = Object.entries(audioRecordings).find(([id, record]) => id.startsWith("sv-") && record.turns.some(turn => turn.text === text))?.[1];
    assert.ok(scene, text);
    const turn = scene.turns.find(turn => turn.text === text);
    const offset = time => 44 + Math.round(time * 24000) * 2;
    const pcm = readFileSync(new URL("../public" + scene.file, import.meta.url)).subarray(offset(turn.start), offset(turn.end));
    assert.deepEqual(readFileSync(new URL("../public" + file, import.meta.url)), Buffer.from(pcmWave([pcm])));
  }
});

test("an earlier device can save a Lab activity without erasing newer Swedish units", () => {
  const completed = ["greeting", "meaning", "reply"].reduce(
    (progress, step) => advanceSwedishStarter(progress, step, now), emptySwedishStarter);
  const recent = reviewSwedishStarter(completed, false, now + 86400000);
  const oldApp = { completedActivityIds: ["dict-hej"], course: { numbers: completed } };
  const saved = { course: { numbers: recent, cafe: completed }, missionVariationIds: ["repair"] };
  const updated = preserveSwedishCourseProgress(oldApp, saved);
  assert.deepEqual(updated.completedActivityIds, ["dict-hej"]);
  assert.deepEqual(updated.course, saved.course);
  assert.deepEqual(updated.missionVariationIds, ["repair"]);
});

test("the builder starts with usable chunks and every mission has a supported variation", () => {
  assert.deepEqual(swedishSentences.slice(0, 3).map(item => item.id), ["starter-name", "starter-coffee", "starter-repeat"]);
  assert.ok(swedishNouns.every(noun => noun.example && noun.translation));
  for (const mission of swedishMissions) {
    assert.ok(mission.steps.some(turn => turn.answer !== mission.variation.answer));
    for (const turn of [...mission.steps, mission.variation]) {
      assert.equal(new Set([turn.answer, ...turn.alternatives]).size, 3);
      assert.ok(turn.hint && turn.answerMeaning && turn.feedback);
    }
  }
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
  const today = (greeting, repeat, experienced, time) =>
    swedishCourseTodayAction(unit => ({ greeting, repeat })[unit] ?? emptySwedishStarter, experienced, time);
  assert.equal(today(emptySwedishStarter, emptySwedishStarter, false, now).destination, "swedish-start");
  assert.equal(today(greeting, emptySwedishStarter, true, now).destination, "swedish-repeat");
  assert.equal(today(greeting, emptySwedishStarter, true, Date.parse(greeting.review.due)).destination, "swedish-review");
  assert.equal(today(greeting, partial, true, now).label, "Continue asking for repetition");
  assert.equal(today(greeting, repeat, true, Date.parse(greeting.review.due)).destination, "swedish-review");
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
