"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { wordSearchLevels, wordSearchTopics } from "../content/french-word-search";
import { wordSearchDraftSource } from "../lib/session-drafts";
import { generateWordSearch, matchWordSearch, newWordSearchDraft, readWordSearchDraft, wordSearchLine } from "../lib/word-search";
import { useSessionDraft } from "./session-recovery";
import "./word-search.css";

type SavedState = Parameters<typeof useSessionDraft>[1];

function roundSummary(state: SavedState | null) {
 const round = readWordSearchDraft(state);
 return round?.seed ? `${round.topic} · ${round.level} · ${round.found.length} found` : "No playable round";
}

export default function WordSearch() {
 const [draft, setDraft] = useState(newWordSearchDraft);
 const [unrecognizedDraft, setUnrecognizedDraft] = useState<SavedState | null>(null);
 const [start, setStart] = useState<number | null>(null);
 const [focus, setFocus] = useState(0);
 const [status, setStatus] = useState("");
 const [confirmNew, setConfirmNew] = useState(false);
 const cells = useRef(new Map<number, HTMLButtonElement>());
 const focusNextBoard = useRef(false);
 const { level, topic, seed } = draft;
 const puzzle = useMemo(() => seed ? generateWordSearch(level, topic, seed) : null, [level, topic, seed]);
 const recovery = useSessionDraft(wordSearchDraftSource, unrecognizedDraft ?? draft, saved => {
  const restored = readWordSearchDraft(saved);
  setUnrecognizedDraft(saved && !restored ? saved : null);
  setDraft(restored ?? newWordSearchDraft());
  setStart(null);
  setFocus(0);
  setStatus("");
  setConfirmNew(false);
 });

 useEffect(() => {
  if (seed && focusNextBoard.current) {
   focusNextBoard.current = false;
   cells.current.get(0)?.focus();
  }
 }, [seed]);

 const resetToSetup = () => {
  setDraft(current => ({ ...current, seed: null, found: [], done: false }));
  setStart(null);
  setFocus(0);
  setStatus("");
  setConfirmNew(false);
 };

 const foundWords = new Set(draft.found.map(pick => pick.word));
 const foundCells = new Set(puzzle ? draft.found.flatMap(pick => wordSearchLine(puzzle.size, pick.start, pick.end)) : []);

 const selectCell = (index: number) => {
  if (!puzzle || draft.done) return;
  setFocus(index);
  if (start === null) {
   setStart(index);
   setStatus("First letter selected. Choose the last letter.");
   return;
  }
  setStart(null);
  if (start === index) {
   setStatus("Selection cleared.");
   return;
  }
  const word = matchWordSearch(puzzle, start, index);
  if (!word) {
   setStatus("That selection doesn’t match a word in the list. Try again.");
   return;
  }
  if (foundWords.has(word)) {
   setStatus(`You’ve already found “${word}”.`);
   return;
  }
  const done = draft.found.length + 1 === puzzle.words.length;
  setDraft(current => current.seed !== seed || current.found.some(pick => pick.word === word) ? current : ({
   ...current, found: [...current.found, { word, start, end: index }],
   done: current.found.length + 1 === puzzle.words.length,
  }));
  setStatus(done ? "Bien joué ! You found every word." : `Found “${word}”.`);
 };

 const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
  if (!puzzle) return;
  if (event.key === "Escape" && start !== null) {
   event.preventDefault();
   setStart(null);
   setStatus("Selection cleared.");
   return;
  }
  const row = Math.floor(index / puzzle.size);
  const column = index % puzzle.size;
  const next = {
   ArrowUp: row > 0 ? index - puzzle.size : index,
   ArrowDown: row + 1 < puzzle.size ? index + puzzle.size : index,
   ArrowLeft: column > 0 ? index - 1 : index,
   ArrowRight: column + 1 < puzzle.size ? index + 1 : index,
   Home: row * puzzle.size,
   End: (row + 1) * puzzle.size - 1,
  }[event.key as "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Home" | "End"];
  if (next === undefined) return;
  event.preventDefault();
  cells.current.get(next)?.focus();
 };

 return <section className="games-view word-search standalone-view" aria-labelledby="word-search-title">
  <header className="word-search-heading">
   <div>
    <h1 id="word-search-title">French Word Search</h1>
    {puzzle ? <p>{topic} · {level}</p> : <p>Find French words in the grid and read what they mean.</p>}
   </div>
   {puzzle && <button type="button" onClick={() => draft.found.length && !draft.done ? setConfirmNew(true) : resetToSetup()}>New round</button>}
  </header>
  {!recovery.ready ? <>
   <p role={recovery.loadError ? "alert" : "status"}>{recovery.loadError || "Opening your saved round…"}</p>
   {recovery.loadError && <button type="button" onClick={recovery.retry}>Retry loading</button>}
  </> : <>
   {recovery.conflict && <section className="word-search-notice" aria-label="Saved round conflict">
    <h2>Choose which round to keep</h2>
    <p>This device · {roundSummary(recovery.conflict.local)}</p>
    <p>Other device · {roundSummary(recovery.conflict.remote)}</p>
    <div className="word-search-actions">
     <button type="button" onClick={() => void recovery.resolveConflict(true)}>Keep this round</button>
     <button type="button" onClick={() => void recovery.resolveConflict(false)}>Use saved round</button>
     <button type="button" onClick={recovery.download}>Download backup</button>
    </div>
   </section>}
   {unrecognizedDraft ? <section className="word-search-notice">
    <p role="alert">This saved round couldn’t be opened.</p>
    <div className="word-search-actions">
     <button type="button" onClick={recovery.download}>Download backup</button>
     <button type="button" onClick={() => setUnrecognizedDraft(null)}>Replace with a new round</button>
    </div>
   </section> : !puzzle ? <form className="game-picker word-search-setup" onSubmit={event => {
    event.preventDefault();
    focusNextBoard.current = true;
    setDraft(current => ({ ...current, seed: crypto.randomUUID() }));
   }}>
    <div className="word-search-options">
     <label>Level<select value={level} onChange={event => {
      const next = wordSearchLevels.find(value => value === event.target.value);
      if (next) setDraft(current => ({ ...current, level: next }));
     }}>{wordSearchLevels.map(option => <option key={option}>{option}</option>)}</select></label>
     <label>Topic<select value={topic} onChange={event => {
      const next = wordSearchTopics.find(value => value === event.target.value);
      if (next) setDraft(current => ({ ...current, topic: next }));
     }}>{wordSearchTopics.map(option => <option key={option}>{option}</option>)}</select></label>
    </div>
    <button className="primary game-generate" type="submit">Start word search</button>
   </form> : <>
    {confirmNew && <section className="word-search-notice" aria-label="Start a new round">
     <p>Replace this unfinished Word Search round?</p>
     <div className="word-search-actions">
      <button type="button" onClick={resetToSetup}>Replace this round</button>
      <button type="button" onClick={() => setConfirmNew(false)}>Keep playing</button>
     </div>
    </section>}
    <div className="word-search-layout">
     <div className="word-search-board">
      <p id="word-search-instructions">Select the first and last letter of a word{level === "B1–B2" ? ". Words can run backwards" : ""}. Use the arrow keys to move and Enter or Space to select.</p>
      <div role="grid" aria-label="French word search grid" aria-describedby="word-search-instructions"
       className="word-search-grid" style={{ "--word-columns": puzzle.size } as CSSProperties}>
       {Array.from({ length: puzzle.size }, (_, row) => <div className="word-search-row" role="row" key={row}>
        {puzzle.letters.slice(row * puzzle.size, (row + 1) * puzzle.size).map((letter, col) => {
         const index = row * puzzle.size + col;
         const found = foundCells.has(index);
         return <div role="gridcell" aria-selected={found || start === index} key={col}>
          <button type="button" data-found={found} data-start={start === index}
           aria-label={`${letter}, row ${row + 1}, column ${col + 1}${found ? ", found" : ""}`}
           tabIndex={focus === index ? 0 : -1}
           ref={node => { if (node) cells.current.set(index, node); else cells.current.delete(index); }}
           onFocus={() => setFocus(index)} onKeyDown={event => moveFocus(event, index)}
           onClick={() => selectCell(index)}><span lang="fr">{letter}</span></button>
         </div>;
        })}
       </div>)}
      </div>
      <p className="word-search-feedback" role="status">{status || (draft.done ? "Bien joué ! You found every word." : "")}</p>
     </div>
     <aside className="word-search-list" aria-labelledby="word-search-list-title">
      <div><h2 id="word-search-list-title">Words to find</h2><strong>{foundWords.size} / {puzzle.words.length} found</strong></div>
      <ul lang="fr">{puzzle.words.map(({ word, description }) => <li key={word} data-found={foundWords.has(word)}>
       <span aria-hidden="true">{foundWords.has(word) ? "✓" : "○"}</span>
       <div><strong>{word}</strong>{foundWords.has(word) && <span className="word-search-sr"> · trouvé</span>}<p>{description}</p></div>
      </li>)}</ul>
     </aside>
    </div>
   </>}
   <div className="word-search-actions">
    <p className="crossword-save-status" role="status">{recovery.status.replace(/ · audio paused$/, "")}</p>
    {!recovery.conflict && /retry|offline|couldn|unavailable|not synced/i.test(recovery.status) && <button type="button" onClick={recovery.retry}>Retry save</button>}
   </div>
  </>}
 </section>;
}
