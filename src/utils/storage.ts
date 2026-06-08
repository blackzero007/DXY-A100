import type { GroupResult } from '@/types';

const STORAGE_KEY = 'draw_history';

export function getHistory(): GroupResult[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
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
