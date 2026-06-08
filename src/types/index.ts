export interface GroupResult {
  id: string;
  createdAt: string;
  groupSize: number;
  totalMembers: number;
  groups: string[][];
}

export type DrawStatus = 'idle' | 'drawing' | 'done';
