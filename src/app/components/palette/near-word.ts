/** Edits between two words: a letter added, dropped, changed, or two side by side swapped (optimal string alignment). */
function edits(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) rows[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        best = Math.min(best, rows[i - 2]![j - 2]! + 1);
      rows[i]![j] = best;
    }
  return rows[a.length]![b.length]!;
}

/**
 * A typed word (4 letters or more) one slip from the start of a word of the text: "histroy" finds History, "enviroment"
 * Environments. Shorter words must match as typed: at 3 letters one edit reaches too many words.
 */
export function nearWord(typed: string, text: string): boolean {
  if (typed.length < 4) return false;
  return text
    .split(/[^\p{L}\p{N}]+/u)
    .some((word) =>
      [typed.length - 1, typed.length, typed.length + 1].some(
        (length) => length >= typed.length - 1 && edits(typed, word.slice(0, length)) <= 1,
      ),
    );
}
