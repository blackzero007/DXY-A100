import type { GroupResult } from '@/types';

const STORAGE_KEY = 'draw_history';

function isValidGroupResult(item: unknown): item is GroupResult {
  if (typeof item !== 'object' || item === null) return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.createdAt === 'string' &&
    typeof obj.groupSize === 'number' &&
    typeof obj.totalMembers === 'number' &&
    Array.isArray(obj.groups) &&
    obj.groups.every(
      (group: unknown) =>
        Array.isArray(group) && group.every((name: unknown) => typeof name === 'string')
    )
  );
}

export function getHistory(): GroupResult[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      console.warn('历史数据格式不兼容，已重置为空数组');
      return [];
    }

    const validItems = parsed.filter(isValidGroupResult);

    if (validItems.length !== parsed.length) {
      console.warn(
        `历史数据中存在 ${parsed.length - validItems.length} 条无效记录，已过滤`
      );
    }

    return validItems;
  } catch (error) {
    console.error('读取历史记录失败，已重置为空数组:', error);
    return [];
  }
}

export function saveHistory(history: GroupResult[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function addHistoryItem(item: GroupResult): GroupResult[] {
  const history = getHistory();
  const updated = [item, ...history];
  saveHistory(updated);
  return updated;
}

export function removeHistoryItem(id: string): GroupResult[] {
  const history = getHistory();
  const updated = history.filter(item => item.id !== id);
  saveHistory(updated);
  return updated;
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}
