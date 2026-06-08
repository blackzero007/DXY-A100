import { describe, it, expect } from 'vitest';
import {
  parseNames,
  isValidName,
  cleanName,
  shuffleArray,
  groupMembers,
  validateMutexRule,
  validateSameGroupRule,
  validateConstraints,
  checkConstraintsFeasibility,
  groupMembersWithConstraints,
  findGroupIndex,
} from '../grouping';
import type { Constraints, ConstraintRule } from '@/types';

describe('shuffleArray', () => {
  it('should return an array of the same length', () => {
    const arr = ['a', 'b', 'c', 'd'];
    const shuffled = shuffleArray(arr);
    expect(shuffled.length).toBe(arr.length);
  });

  it('should contain all original elements', () => {
    const arr = ['a', 'b', 'c', 'd'];
    const shuffled = shuffleArray(arr);
    expect(shuffled.sort()).toEqual(arr.sort());
  });

  it('should not mutate the original array', () => {
    const arr = ['a', 'b', 'c', 'd'];
    const original = [...arr];
    shuffleArray(arr);
    expect(arr).toEqual(original);
  });
});

describe('groupMembers', () => {
  it('should return empty array when groupSize <= 0', () => {
    expect(groupMembers(['a', 'b'], 0)).toEqual([]);
    expect(groupMembers(['a', 'b'], -1)).toEqual([]);
  });

  it('should return empty array when members is empty', () => {
    expect(groupMembers([], 3)).toEqual([]);
  });

  it('should group members correctly', () => {
    const members = ['a', 'b', 'c', 'd', 'e'];
    const groups = groupMembers(members, 2);
    const flat = groups.flat();
    expect(flat.sort()).toEqual(members.sort());
    expect(groups.length).toBe(3);
    expect(groups[0].length).toBe(2);
    expect(groups[1].length).toBe(2);
    expect(groups[2].length).toBe(1);
  });
});

describe('isValidName', () => {
  it('should return false for empty string', () => {
    expect(isValidName('')).toBe(false);
    expect(isValidName('   ')).toBe(false);
  });

  it('should return false for null/undefined', () => {
    expect(isValidName(null as any)).toBe(false);
    expect(isValidName(undefined as any)).toBe(false);
  });

  it('should return false for pure symbols', () => {
    expect(isValidName('!!!')).toBe(false);
    expect(isValidName('###')).toBe(false);
    expect(isValidName('---')).toBe(false);
    expect(isValidName('___')).toBe(false);
    expect(isValidName('...')).toBe(false);
    expect(isValidName('@#$%')).toBe(false);
  });

  it('should return false for pure numbers', () => {
    expect(isValidName('123')).toBe(false);
    expect(isValidName('456789')).toBe(false);
  });

  it('should return false for any string containing angle brackets', () => {
    expect(isValidName('<div>')).toBe(false);
    expect(isValidName('</span>')).toBe(false);
    expect(isValidName('<img')).toBe(false);
    expect(isValidName('img/>')).toBe(false);
    expect(isValidName('<br/>')).toBe(false);
    expect(isValidName('<>')).toBe(false);
    expect(isValidName('</>')).toBe(false);
    expect(isValidName('<span>张三</span>')).toBe(false);
    expect(isValidName('张三<div>李四')).toBe(false);
  });

  it('should return true for valid Chinese names', () => {
    expect(isValidName('张三')).toBe(true);
    expect(isValidName('李四')).toBe(true);
    expect(isValidName('王五')).toBe(true);
    expect(isValidName('欧阳锋')).toBe(true);
  });

  it('should return true for valid English names', () => {
    expect(isValidName('Alice')).toBe(true);
    expect(isValidName('Bob')).toBe(true);
  });

  it('should return true for mixed names with numbers', () => {
    expect(isValidName('张三123')).toBe(true);
    expect(isValidName('user001')).toBe(true);
  });
});

describe('cleanName', () => {
  it('should trim whitespace', () => {
    expect(cleanName('  张三  ')).toBe('张三');
  });

  it('should remove HTML tags', () => {
    expect(cleanName('<span>张三</span>')).toBe('张三');
    expect(cleanName('<div class="name">李四</div>')).toBe('李四');
    expect(cleanName('<br/>王五')).toBe('王五');
  });

  it('should remove leading and trailing symbols', () => {
    expect(cleanName('-张三-')).toBe('张三');
    expect(cleanName('_李四_')).toBe('李四');
    expect(cleanName('·王五·')).toBe('王五');
    expect(cleanName('【赵六】')).toBe('赵六');
    expect(cleanName('"钱七"')).toBe('钱七');
    expect(cleanName("'孙八'")).toBe('孙八');
  });
});

describe('parseNames', () => {
  it('should parse names separated by newlines', () => {
    const input = '张三\n李四\n王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should parse names separated by commas', () => {
    const input = '张三,李四,王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should parse names separated by Chinese commas', () => {
    const input = '张三，李四，王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should parse names separated by spaces', () => {
    const input = '张三 李四 王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should filter out empty lines', () => {
    const input = '张三\n\n李四\n\n王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should filter out pure symbol entries', () => {
    const input = '张三\n!!!\n李四\n###\n王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should filter out pure number entries', () => {
    const input = '张三\n123\n李四\n456\n王五';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should filter out HTML tag fragments', () => {
    const input = '张三\n<div>\n李四\n</span>\n王五\n<br/>';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should clean names wrapped in symbols', () => {
    const input = '-张三-\n_李四_\n【王五】';
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五']);
  });

  it('should filter out entries containing HTML tags entirely', () => {
    const input = '<span>张三</span>\n<div>李四</div>\n王五<br/>';
    const result = parseNames(input);
    expect(result).toEqual([]);
  });

  it('should handle mixed separators and invalid entries', () => {
    const input = `
      张三
      ---
      李四, 王五
      
      <div>
      赵六
      123
      钱七、孙八
      !!!
      <span>周九</span>
    `;
    const result = parseNames(input);
    expect(result).toEqual(['张三', '李四', '王五', '赵六', '钱七', '孙八']);
  });

  it('should handle CSV-style input with headers', () => {
    const input = `name,age
张三,20
李四,25
王五,30`;
    const result = parseNames(input);
    expect(result).toContain('张三');
    expect(result).toContain('李四');
    expect(result).toContain('王五');
  });

  it('should return empty array for completely invalid input', () => {
    const input = '!!!\n###\n123\n<div>\n</span>';
    const result = parseNames(input);
    expect(result).toEqual([]);
  });

  it('should handle empty input', () => {
    expect(parseNames('')).toEqual([]);
    expect(parseNames('   ')).toEqual([]);
    expect(parseNames('\n\n\n')).toEqual([]);
  });
});

describe('findGroupIndex', () => {
  it('should find the correct group index for a member', () => {
    const groups = [['a', 'b'], ['c', 'd'], ['e']];
    expect(findGroupIndex(groups, 'a')).toBe(0);
    expect(findGroupIndex(groups, 'c')).toBe(1);
    expect(findGroupIndex(groups, 'e')).toBe(2);
  });

  it('should return -1 for member not found', () => {
    const groups = [['a', 'b'], ['c', 'd']];
    expect(findGroupIndex(groups, 'z')).toBe(-1);
  });
});

describe('validateMutexRule', () => {
  const mutexRule: ConstraintRule = {
    id: 'test-mutex',
    type: 'mutex',
    members: ['a', 'b', 'c'],
  };

  it('should return true when all mutex members are in different groups', () => {
    const groups = [['a', 'x'], ['b', 'y'], ['c', 'z']];
    expect(validateMutexRule(groups, mutexRule)).toBe(true);
  });

  it('should return false when two mutex members are in the same group', () => {
    const groups = [['a', 'b'], ['c', 'd']];
    expect(validateMutexRule(groups, mutexRule)).toBe(false);
  });

  it('should return false when two mutex members (not the first) are in the same group', () => {
    const groups = [['a', 'x'], ['b', 'c', 'y']];
    expect(validateMutexRule(groups, mutexRule)).toBe(false);
  });

  it('should return false when multiple pairs of mutex members share groups', () => {
    const groups = [['a', 'b'], ['c', 'd']];
    const fourMemberRule: ConstraintRule = {
      id: 'four-mutex',
      type: 'mutex',
      members: ['a', 'b', 'c', 'd'],
    };
    expect(validateMutexRule(groups, fourMemberRule)).toBe(false);
  });

  it('should return true for three members all in different groups', () => {
    const groups = [['a'], ['b'], ['c']];
    expect(validateMutexRule(groups, mutexRule)).toBe(true);
  });

  it('should return true for rule with fewer than 2 members', () => {
    const singleMemberRule: ConstraintRule = {
      id: 'single',
      type: 'mutex',
      members: ['a'],
    };
    const groups = [['a', 'b']];
    expect(validateMutexRule(groups, singleMemberRule)).toBe(true);
  });

  it('should return true when member not in any group', () => {
    const groups = [['x', 'y']];
    expect(validateMutexRule(groups, mutexRule)).toBe(true);
  });
});

describe('validateSameGroupRule', () => {
  const sameGroupRule: ConstraintRule = {
    id: 'test-same',
    type: 'same-group',
    members: ['a', 'b'],
  };

  it('should return true when all same-group members are in the same group', () => {
    const groups = [['a', 'b', 'c'], ['d', 'e']];
    expect(validateSameGroupRule(groups, sameGroupRule)).toBe(true);
  });

  it('should return false when same-group members are in different groups', () => {
    const groups = [['a', 'c'], ['b', 'd']];
    expect(validateSameGroupRule(groups, sameGroupRule)).toBe(false);
  });

  it('should return true for rule with fewer than 2 members', () => {
    const singleMemberRule: ConstraintRule = {
      id: 'single',
      type: 'same-group',
      members: ['a'],
    };
    const groups = [['a', 'b']];
    expect(validateSameGroupRule(groups, singleMemberRule)).toBe(true);
  });
});

describe('validateConstraints', () => {
  it('should return true when all constraints are satisfied', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'b'] },
      ],
      sameGroupRules: [
        { id: 's1', type: 'same-group', members: ['c', 'd'] },
      ],
    };
    const groups = [['a', 'c', 'd'], ['b', 'e', 'f']];
    expect(validateConstraints(groups, constraints)).toBe(true);
  });

  it('should return false when mutex rule is violated', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'b'] },
      ],
      sameGroupRules: [],
    };
    const groups = [['a', 'b', 'c'], ['d', 'e', 'f']];
    expect(validateConstraints(groups, constraints)).toBe(false);
  });

  it('should return false when same-group rule is violated', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [
        { id: 's1', type: 'same-group', members: ['a', 'b'] },
      ],
    };
    const groups = [['a', 'c'], ['b', 'd']];
    expect(validateConstraints(groups, constraints)).toBe(false);
  });

  it('should return true for empty constraints', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [],
    };
    const groups = [['a', 'b'], ['c', 'd']];
    expect(validateConstraints(groups, constraints)).toBe(true);
  });
});

describe('checkConstraintsFeasibility', () => {
  const members = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  it('should return feasible for valid constraints', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'b'] },
      ],
      sameGroupRules: [
        { id: 's1', type: 'same-group', members: ['c', 'd'] },
      ],
    };
    const result = checkConstraintsFeasibility(members, 4, constraints);
    expect(result.feasible).toBe(true);
  });

  it('should return not feasible when same-group size exceeds group size', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [
        { id: 's1', type: 'same-group', members: ['a', 'b', 'c', 'd', 'e'] },
      ],
    };
    const result = checkConstraintsFeasibility(members, 4, constraints);
    expect(result.feasible).toBe(false);
    expect(result.reason).toContain('同组规则');
  });

  it('should return not feasible when mutex members exceed group count', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'b', 'c', 'd', 'e'] },
      ],
      sameGroupRules: [],
    };
    const result = checkConstraintsFeasibility(members, 4, constraints);
    expect(result.feasible).toBe(false);
    expect(result.reason).toContain('互斥规则');
  });

  it('should return not feasible when member not in list', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'z'] },
      ],
      sameGroupRules: [],
    };
    const result = checkConstraintsFeasibility(members, 4, constraints);
    expect(result.feasible).toBe(false);
    expect(result.reason).toContain('不在人员名单中');
  });

  it('should return not feasible for empty members or invalid group size', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [],
    };
    expect(checkConstraintsFeasibility([], 4, constraints).feasible).toBe(false);
    expect(checkConstraintsFeasibility(members, 0, constraints).feasible).toBe(false);
  });
});

describe('groupMembersWithConstraints', () => {
  const members = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  it('should return groups when no constraints', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [],
    };
    const result = groupMembersWithConstraints(members, 4, constraints);
    expect(result.success).toBe(true);
    expect(result.groups.length).toBe(2);
    expect(result.attempts).toBe(1);
    expect(result.groups.flat().sort()).toEqual(members.sort());
  });

  it('should satisfy three-person mutex rules when possible', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'b', 'c'] },
      ],
      sameGroupRules: [],
    };
    const result = groupMembersWithConstraints(members, 2, constraints);
    expect(result.success).toBe(true);
    expect(validateConstraints(result.groups, constraints)).toBe(true);
    const groupIndices = ['a', 'b', 'c'].map(m => findGroupIndex(result.groups, m));
    const uniqueIndices = new Set(groupIndices);
    expect(uniqueIndices.size).toBe(3);
  });

  it('should satisfy same-group rules when possible', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [
        { id: 's1', type: 'same-group', members: ['a', 'b'] },
        { id: 's2', type: 'same-group', members: ['c', 'd'] },
      ],
    };
    const result = groupMembersWithConstraints(members, 4, constraints);
    expect(result.success).toBe(true);
    expect(validateConstraints(result.groups, constraints)).toBe(true);
  });

  it('should satisfy both mutex and same-group rules together', () => {
    const constraints: Constraints = {
      mutexRules: [
        { id: 'm1', type: 'mutex', members: ['a', 'e'] },
      ],
      sameGroupRules: [
        { id: 's1', type: 'same-group', members: ['a', 'b', 'c'] },
      ],
    };
    const result = groupMembersWithConstraints(members, 4, constraints);
    expect(result.success).toBe(true);
    expect(validateConstraints(result.groups, constraints)).toBe(true);
  });

  it('should return empty for invalid input', () => {
    const constraints: Constraints = {
      mutexRules: [],
      sameGroupRules: [],
    };
    expect(groupMembersWithConstraints([], 4, constraints).groups).toEqual([]);
    expect(groupMembersWithConstraints(members, 0, constraints).groups).toEqual([]);
  });
});
