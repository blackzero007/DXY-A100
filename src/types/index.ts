export interface GroupResult {
  id: string;
  createdAt: string;
  groupSize: number;
  totalMembers: number;
  groups: string[][];
}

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
