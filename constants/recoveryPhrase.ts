export const MOCK_RECOVERY_PHRASE = [
  'apple',
  'brave',
  'camel',
  'dance',
  'eagle',
  'flame',
  'grape',
  'heart',
  'igloo',
  'joker',
  'karma',
  'lemon',
];

export function pickRandomRecoveryIndices(total: number, count: number): number[] {
  const indices = Array.from({ length: total }, (_, index) => index);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, count).sort((a, b) => a - b);
}
