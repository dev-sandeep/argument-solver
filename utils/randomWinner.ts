/**
 * Random winner selection and best-of-3 logic.
 */

/**
 * Pick a random index from 0 to optionCount - 1
 */
export function pickRandomWinnerIndex(optionCount: number): number {
  return Math.floor(Math.random() * optionCount);
}

/**
 * Best of 3: spin 3 times, return the option that won most often.
 * Ties: first to reach 2 wins wins; if 1-1-1, return the last winner.
 */
export function getBestOfThreeWinnerIndices(optionCount: number): [number, number, number] {
  return [
    pickRandomWinnerIndex(optionCount),
    pickRandomWinnerIndex(optionCount),
    pickRandomWinnerIndex(optionCount),
  ];
}

export function resolveBestOfThree(indices: [number, number, number]): number {
  const count: Record<number, number> = {};
  indices.forEach((i) => {
    count[i] = (count[i] ?? 0) + 1;
  });
  let best = indices[0];
  let maxCount = count[best] ?? 0;
  for (const idx of indices) {
    const c = count[idx] ?? 0;
    if (c > maxCount) {
      maxCount = c;
      best = idx;
    }
  }
  return best;
}

/**
 * Get a random funny message for the result modal
 */
export function getRandomFunnyMessage(messages: string[]): string {
  return messages[Math.floor(Math.random() * messages.length)];
}
