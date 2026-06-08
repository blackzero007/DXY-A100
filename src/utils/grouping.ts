import type { Constraints, ConstraintRule, GroupResult } from '@/types';
import { generateId } from '@/utils/storage';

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

export function findGroupIndex(groups: string[][], member: string): number {
  for (let i = 0; i < groups.length; i++) {
    if (groups[i].includes(member)) {
      return i;
    }
  }
  return -1;
}

export function validateMutexRule(groups: string[][], rule: ConstraintRule): boolean {
  if (rule.members.length < 2) return true;

  const seenGroupIndices = new Set<number>();
  for (const member of rule.members) {
    const groupIndex = findGroupIndex(groups, member);
    if (groupIndex === -1) continue;
    if (seenGroupIndices.has(groupIndex)) {
      return false;
    }
    seenGroupIndices.add(groupIndex);
  }

  return true;
}

export function validateSameGroupRule(groups: string[][], rule: ConstraintRule): boolean {
  if (rule.members.length < 2) return true;

  const firstMember = rule.members[0];
  const groupIndex = findGroupIndex(groups, firstMember);
  if (groupIndex === -1) return true;

  for (let i = 1; i < rule.members.length; i++) {
    if (!groups[groupIndex].includes(rule.members[i])) {
      return false;
    }
  }

  return true;
}

export function validateConstraints(groups: string[][], constraints: Constraints): boolean {
  for (const rule of constraints.mutexRules) {
    if (!validateMutexRule(groups, rule)) {
      return false;
    }
  }

  for (const rule of constraints.sameGroupRules) {
    if (!validateSameGroupRule(groups, rule)) {
      return false;
    }
  }

  return true;
}

export function checkConstraintsFeasibility(
  members: string[],
  groupSize: number,
  constraints: Constraints
): { feasible: boolean; reason?: string } {
  if (members.length === 0 || groupSize <= 0) {
    return { feasible: false, reason: '人员名单为空或每组人数无效' };
  }

  const groupCount = Math.ceil(members.length / groupSize);

  for (const rule of constraints.sameGroupRules) {
    if (rule.members.length > groupSize) {
      return {
        feasible: false,
        reason: `同组规则"${rule.members.join('、')}"人数(${rule.members.length})超过每组人数(${groupSize})`,
      };
    }
    for (const member of rule.members) {
      if (!members.includes(member)) {
        return {
          feasible: false,
          reason: `同组规则中的"${member}"不在人员名单中`,
        };
      }
    }
  }

  for (const rule of constraints.mutexRules) {
    if (rule.members.length > groupCount) {
      return {
        feasible: false,
        reason: `互斥规则"${rule.members.join('、')}"人数(${rule.members.length})超过分组数(${groupCount})`,
      };
    }
    for (const member of rule.members) {
      if (!members.includes(member)) {
        return {
          feasible: false,
          reason: `互斥规则中的"${member}"不在人员名单中`,
        };
      }
    }
  }

  return { feasible: true };
}

const MAX_RETRY_ATTEMPTS = 1000;

export function groupMembersWithConstraints(
  members: string[],
  groupSize: number,
  constraints: Constraints
): { groups: string[][]; attempts: number; success: boolean } {
  if (groupSize <= 0 || members.length === 0) {
    return { groups: [], attempts: 0, success: false };
  }

  const hasConstraints =
    constraints.mutexRules.length > 0 || constraints.sameGroupRules.length > 0;

  if (!hasConstraints) {
    const groups = groupMembers(members, groupSize);
    return { groups, attempts: 1, success: true };
  }

  for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
    const groups = groupMembers(members, groupSize);
    if (validateConstraints(groups, constraints)) {
      return { groups, attempts: attempt, success: true };
    }
  }

  const fallbackGroups = groupMembers(members, groupSize);
  return { groups: fallbackGroups, attempts: MAX_RETRY_ATTEMPTS, success: false };
}

export function generateConstraintId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function isValidName(name: string): boolean {
  if (!name || name.length === 0) return false;

  const trimmed = name.trim();
  if (trimmed.length === 0) return false;

  if (/[<>]/.test(trimmed)) return false;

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
    .filter(raw => !/[<>]/.test(raw))
    .map(name => cleanName(name))
    .filter(name => isValidName(name));
}

export function generateMultipleRounds(
  members: string[],
  groupSize: number,
  constraints: Constraints,
  roundCount: number
): { rounds: GroupResult[]; allSuccess: boolean } {
  const rounds: GroupResult[] = [];
  let allSuccess = true;

  for (let i = 0; i < roundCount; i++) {
    const result = groupMembersWithConstraints(members, groupSize, constraints);
    if (!result.success) {
      allSuccess = false;
    }
    rounds.push({
      id: generateId(),
      createdAt: new Date().toISOString(),
      groupSize,
      totalMembers: members.length,
      groups: result.groups,
    });
  }

  return { rounds, allSuccess };
}
