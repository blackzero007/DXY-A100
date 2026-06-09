export interface GroupResult {
  id: string;
  createdAt: string;
  groupSize: number;
  totalMembers: number;
  groups: string[][];
  groupNames?: string[];
  isFavorite?: boolean;
}

export interface MultiRoundResult {
  id: string;
  createdAt: string;
  groupSize: number;
  totalMembers: number;
  rounds: GroupResult[];
  totalRounds: number;
}

export type DrawMode = 'single' | 'multi';

export type GroupMode = 'bySize' | 'byCount';

export type DrawStatus = 'idle' | 'drawing' | 'done';

export type ConstraintType = 'mutex' | 'same-group';

export interface ConstraintRule {
  id: string;
  type: ConstraintType;
  members: string[];
}

export interface Constraints {
  mutexRules: ConstraintRule[];
  sameGroupRules: ConstraintRule[];
}

export interface NameTemplate {
  id: string;
  name: string;
  description: string;
  content: string;
  isPreset: boolean;
  createdAt: string;
}
