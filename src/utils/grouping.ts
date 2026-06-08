export function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function groupMembers(members: string[], groupSize: number): string[][] {
  if (groupSize <= 0 || members.length === 0) return [];
  const shuffled = shuffleArray(members);
  const groups: string[][] = [];
  for (let i = 0; i < shuffled.length; i += groupSize) {
    groups.push(shuffled.slice(i, i + groupSize));
  }
  return groups;
}

export function parseNames(input: string): string[] {
  return input
    .split(/[\n,，\s]+/)
    .map(name => name.trim())
    .filter(name => name.length > 0);
}
