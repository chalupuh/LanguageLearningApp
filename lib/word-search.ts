import { wordSearchLevels, wordSearchPacks, wordSearchTopics, type WordSearchLevel, type WordSearchTopic } from "../content/french-word-search.ts";
import { seededRandom, shuffled } from "./puzzle-random.ts";

export const wordSearchPuzzleVersion = 1;
const settings = { "A1–A2": { size: 10, count: 6 }, "B1–B2": { size: 11, count: 8 } } as const;
const directions = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]] as const;
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÂÇÉÈÊÎÔÙÛ";
const lettersFor = (word: string) => word.normalize("NFC").toUpperCase();

export type WordSearchPuzzle = { size: number; letters: string[]; words: { word: string; description: string }[] };
export type WordSearchPick = { word: string; start: number; end: number };
export type WordSearchDraft = {
 version: 1; title: string; step: 0; done: boolean;
 puzzleVersion: typeof wordSearchPuzzleVersion;
 level: WordSearchLevel; topic: WordSearchTopic; seed: string | null; found: WordSearchPick[];
};

export function wordSearchLine(size: number, start: number, end: number): number[] {
 if (![start, end].every(index => Number.isInteger(index) && index >= 0 && index < size * size)) return [];
 const rows = Math.floor(end / size) - Math.floor(start / size);
 const columns = end % size - start % size;
 if (rows && columns && Math.abs(rows) !== Math.abs(columns)) return [];
 const step = Math.sign(rows) * size + Math.sign(columns);
 return Array.from({ length: Math.max(Math.abs(rows), Math.abs(columns)) + 1 }, (_, index) => start + index * step);
}

export function generateWordSearch(level: WordSearchLevel, topic: WordSearchTopic, seed: string): WordSearchPuzzle {
 const { size, count } = settings[level];
 const random = seededRandom(`${wordSearchPuzzleVersion}:${level}:${topic}:${seed}`);
 const words = shuffled(wordSearchPacks[level][topic], random).slice(0, count)
  .map(([word, description]) => ({ word, description }));
 const grid = Array<string>(size * size).fill("");
 const vectors = level === "A1–A2" ? directions.slice(0, 3) : directions;
 const place = (line: readonly number[], text: string) => line.forEach((cell, index) => { grid[cell] = text[index]; });
 const byLength = words.map(({ word }) => lettersFor(word)).sort((a, b) => b.length - a.length);
 const placed = byLength.every(word => {
  const candidates: number[][] = [];
  for (let start = 0; start < grid.length; start++) {
   for (const [rowStep, columnStep] of vectors) {
    const row = Math.floor(start / size) + rowStep * (word.length - 1);
    const column = start % size + columnStep * (word.length - 1);
    if (row < 0 || column < 0 || row >= size || column >= size) continue;
    const line = wordSearchLine(size, start, row * size + column);
    if (line.every((cell, index) => !grid[cell] || grid[cell] === word[index])) candidates.push(line);
   }
  }
  if (!candidates.length) return false;
  place(candidates[Math.floor(random() * candidates.length)], word);
  return true;
 });

 // Every pack has fewer words than rows, and every word fits in one row.
 // If a crowded layout runs out of space, distinct rows guarantee a full puzzle.
 if (!placed) {
  grid.fill("");
  const rows = shuffled(Array.from({ length: size }, (_, row) => row), random);
  byLength.forEach((word, index) => {
   const first = rows[index] * size + Math.floor(random() * (size - word.length + 1));
   place(wordSearchLine(size, first, first + word.length - 1), word);
  });
 }
 return { size, words, letters: grid.map(letter => letter || alphabet[Math.floor(random() * alphabet.length)]) };
}

export function matchWordSearch(puzzle: WordSearchPuzzle, start: number, end: number) {
 const line = wordSearchLine(puzzle.size, start, end);
 if (line.length < 2) return undefined;
 const letters = line.map(cell => puzzle.letters[cell]).join("");
 const reversed = [...letters].reverse().join("");
 return puzzle.words.find(({ word }) => letters === lettersFor(word) || reversed === lettersFor(word))?.word;
}

export function newWordSearchDraft(): WordSearchDraft {
 return { version: 1, title: "French Word Search", step: 0, done: false, puzzleVersion: wordSearchPuzzleVersion, level: "A1–A2", topic: "Food", seed: null, found: [] };
}

export function readWordSearchDraft(value: unknown): WordSearchDraft | null {
 if (typeof value !== "object" || value === null) return null;
 const draft = value as WordSearchDraft;
 if (draft.version !== 1 || typeof draft.title !== "string" || draft.step !== 0 || draft.puzzleVersion !== wordSearchPuzzleVersion ||
     !wordSearchLevels.includes(draft.level) || !wordSearchTopics.includes(draft.topic) ||
     !Array.isArray(draft.found) || draft.found.length > settings[draft.level].count || typeof draft.done !== "boolean") return null;
 if (draft.seed === null) return !draft.found.length && !draft.done ? draft : null;
 if (typeof draft.seed !== "string" || !/^[a-z0-9-]{1,80}$/i.test(draft.seed)) return null;
 const puzzle = generateWordSearch(draft.level, draft.topic, draft.seed);
 const validPicks = draft.found.every(pick => typeof pick?.word === "string" && matchWordSearch(puzzle, pick.start, pick.end) === pick.word);
 if (!validPicks || new Set(draft.found.map(pick => pick.word)).size !== draft.found.length ||
     draft.done !== (draft.found.length === puzzle.words.length)) return null;
 return draft;
}
