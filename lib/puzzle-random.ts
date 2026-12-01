export function seededRandom(seed: string) {
 let state = 2166136261;
 for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
 return () => {
  state += 0x6D2B79F5;
  let result = Math.imul(state ^ state >>> 15, state | 1);
  result ^= result + Math.imul(result ^ result >>> 7, result | 61);
  return ((result ^ result >>> 14) >>> 0) / 4294967296;
 };
}

export function shuffled<T>(items: readonly T[], random: () => number) {
 const copy = [...items];
 for (let index = copy.length - 1; index > 0; index--) {
  const swap = Math.floor(random() * (index + 1));
  [copy[index], copy[swap]] = [copy[swap], copy[index]];
 }
 return copy;
}
