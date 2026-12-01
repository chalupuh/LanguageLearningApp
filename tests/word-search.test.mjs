import assert from "node:assert/strict";
import test from "node:test";
import {wordSearchLevels, wordSearchPacks, wordSearchTopics} from "../content/french-word-search.ts";
import {generateWordSearch, matchWordSearch, newWordSearchDraft, readWordSearchDraft, wordSearchLine} from "../lib/word-search.ts";

function solutionFor(puzzle, word) {
 for (let start = 0; start < puzzle.letters.length; start++) {
  for (let end = start + 1; end < puzzle.letters.length; end++) {
   if (matchWordSearch(puzzle, start, end) === word) return {word, start, end};
  }
 }
 assert.fail(`Missing “${word}” from a ${puzzle.size}-cell board`);
}

test("all packs produce repeatable, complete grids with French spellings", () => {
 for (const level of wordSearchLevels) {
  for (const topic of wordSearchTopics) {
   const deck = wordSearchPacks[level][topic];
   assert.equal(new Set(deck.map(([word]) => word)).size, deck.length);
   for (const [word, description] of deck) {
    assert.match(word, /^\p{L}{3,11}$/u);
    assert.ok(description.length > 10);
   }
   for (const seed of ["0", "short", "same-round-on-another-device", "french-2026", "end"]) {
    const puzzle = generateWordSearch(level, topic, seed);
    assert.deepEqual(generateWordSearch(level, topic, seed), puzzle);
    assert.equal(puzzle.words.length, level === "A1–A2" ? 6 : 8);
    assert.equal(puzzle.letters.length, puzzle.size ** 2);
    assert.ok(puzzle.letters.every(letter => /^\p{Lu}$/u.test(letter)));
    for (const {word} of puzzle.words) {
     const {start,end} = solutionFor(puzzle, word);
     assert.equal(matchWordSearch(puzzle, end, start), word);
     const line = wordSearchLine(puzzle.size, start, end).map(index => puzzle.letters[index]).join("");
     assert.ok(line === word.toUpperCase() || [...line].reverse().join("") === word.toUpperCase());
    }
   }
  }
 }
});

test("invalid paths and duplicate or malformed saved selections are rejected", () => {
 const blank = newWordSearchDraft();
 assert.deepEqual(readWordSearchDraft(blank), blank);
 const draft = {...blank, seed:"draft-example"};
 const puzzle = generateWordSearch(draft.level,draft.topic,draft.seed);
 const picks = puzzle.words.map(({word}) => solutionFor(puzzle, word));
 const one = {...draft,found:[picks[0]]};
 assert.deepEqual(readWordSearchDraft(JSON.parse(JSON.stringify(one))), one);
 assert.deepEqual(readWordSearchDraft({...draft,found:picks,done:true})?.found, picks);
 assert.equal(readWordSearchDraft({...one,done:true}), null);
 assert.equal(readWordSearchDraft({...one,puzzleVersion:2}), null);
 assert.equal(readWordSearchDraft({...one,found:[picks[0],picks[0]]}), null);
 assert.equal(readWordSearchDraft({...one,found:[{...picks[0],end:999}]}), null);
 assert.equal(readWordSearchDraft({...one,found:[{...picks[0],word:"unknown"}]}), null);
 assert.deepEqual(wordSearchLine(10, 0, 22), [0,11,22]);
 assert.deepEqual(wordSearchLine(10, 23, 1), [23,12,1]);
 assert.deepEqual(wordSearchLine(10, 9, 10), []);
 assert.deepEqual(wordSearchLine(10, 0, -1), []);
 assert.deepEqual(wordSearchLine(10, 1.1, 2), []);
 assert.equal(matchWordSearch(puzzle, 1, 1), undefined);
});
