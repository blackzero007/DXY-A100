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

export function isValidName(name: string): boolean {
  if (!name || name.length === 0) return false;

  const trimmed = name.trim();
  if (trimmed.length === 0) return false;

  if (/^<|>$/.test(trimmed)) return false;

  if (/<[^>]*>/.test(trimmed)) {
    const textOnly = trimmed.replace(/<[^>]*>/g, '').trim();
    if (textOnly.length === 0) return false;
  }

  const hasLetterOrChinese = /[\u4e00-\u9fa5a-zA-Z]/.test(trimmed);
  if (!hasLetterOrChinese) return false;

  return true;
}

export function cleanName(name: string): string {
  let cleaned = name.trim();

  cleaned = cleaned.replace(/<[^>]*>/g, '');

  cleaned = cleaned.replace(/^[\s\-\_\.\,\;\:\!@#\$%\^&\*\(\)\[\]\{\}\|\=\+\~\`\'\"\·\u3000\u3001\u300a\u300b\u300c\u300d\u300e\u300f\u3010\u3011\u3014\u3015\u3016\u3017\u3018\u3019\uff08\uff09\uff3b\uff3d\uff5b\uff5d]+|[\s\-\_\.\,\;\:\!@#\$%\^&\*\(\)\[\]\{\}\|\=\+\~\`\'\"\·\u3000\u3001\u300a\u300b\u300c\u300d\u300e\u300f\u3010\u3011\u3014\u3015\u3016\u3017\u3018\u3019\uff08\uff09\uff3b\uff3d\uff5b\uff5d]+$/g, '');

  return cleaned.trim();
}

export function parseNames(input: string): string[] {
  return input
    .split(/[\n,，、\s]+/)
    .map(name => cleanName(name))
    .filter(name => isValidName(name));
}
