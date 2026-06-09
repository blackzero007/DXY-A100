import type { GroupResult, NameTemplate } from '@/types';

const STORAGE_KEY = 'draw_history';

function isValidGroupResult(item: unknown): item is GroupResult {
  if (typeof item !== 'object' || item === null) return false;
  const obj = item as Record<string, unknown>;
  const hasValidGroups =
    Array.isArray(obj.groups) &&
    obj.groups.every(
      (group: unknown) =>
        Array.isArray(group) && group.every((name: unknown) => typeof name === 'string')
    );

  if (!hasValidGroups) return false;

  const hasValidGroupNames =
    obj.groupNames === undefined ||
    (Array.isArray(obj.groupNames) &&
      obj.groupNames.every((name: unknown) => typeof name === 'string'));

  return (
    typeof obj.id === 'string' &&
    typeof obj.createdAt === 'string' &&
    typeof obj.groupSize === 'number' &&
    typeof obj.totalMembers === 'number' &&
    hasValidGroupNames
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

export function removeHistoryItems(ids: string[]): GroupResult[] {
  const history = getHistory();
  const idSet = new Set(ids);
  const updated = history.filter(item => !idSet.has(item.id));
  saveHistory(updated);
  return updated;
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function updateHistoryItem(updatedItem: GroupResult): GroupResult[] {
  const history = getHistory();
  const updated = history.map((item) =>
    item.id === updatedItem.id ? { ...item, ...updatedItem } : item
  );
  saveHistory(updated);
  return updated;
}

export function toggleFavorite(id: string): GroupResult[] {
  const history = getHistory();
  const updated = history.map((item) =>
    item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
  );
  saveHistory(updated);
  return updated;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

const TEMPLATE_STORAGE_KEY = 'name_templates';

const PRESET_TEMPLATES: NameTemplate[] = [
  {
    id: 'preset-class-30',
    name: '班级30人',
    description: '典型班级名单，30位同学',
    content: `张伟
王芳
李娜
刘洋
陈明
杨静
赵磊
黄丽
周杰
吴敏
徐强
孙艳
胡军
朱琳
高翔
何慧
罗亮
郑雪
梁宇
谢婷
宋涛
唐琳
许峰
韩梅
冯斌
邓红
曹阳
彭莉
曾勇
田静`,
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'preset-team-20',
    name: '团建20人',
    description: '公司团建活动名单',
    content: `张经理
王主管
李组长
刘专员
陈员工
杨助理
赵工程师
黄设计师
周测试
吴产品
徐运营
孙市场
胡销售
朱人事
高财务
何行政
罗客服
梁研发
谢运维
宋文案`,
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'preset-competition-16',
    name: '比赛抽签16队',
    description: '16支队伍比赛抽签名单',
    content: `雷霆队
闪电队
暴风队
烈焰队
寒冰队
疾风队
巨浪队
磐石队
雄鹰队
猛虎队
蛟龙队
麒麟队
凤凰队
玄武队
青龙队
白虎队`,
    isPreset: true,
    createdAt: new Date().toISOString(),
  },
];

function isValidNameTemplate(item: unknown): item is NameTemplate {
  if (typeof item !== 'object' || item === null) return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.name === 'string' &&
    typeof obj.description === 'string' &&
    typeof obj.content === 'string' &&
    typeof obj.isPreset === 'boolean' &&
    typeof obj.createdAt === 'string'
  );
}

export function getCustomTemplates(): NameTemplate[] {
  try {
    const data = localStorage.getItem(TEMPLATE_STORAGE_KEY);
    if (!data) return [];

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      console.warn('自定义模板数据格式不兼容，已重置为空数组');
      return [];
    }

    const validItems = parsed.filter(isValidNameTemplate);

    if (validItems.length !== parsed.length) {
      console.warn(
        `自定义模板中存在 ${parsed.length - validItems.length} 条无效记录，已过滤`
      );
    }

    return validItems;
  } catch (error) {
    console.error('读取自定义模板失败，已重置为空数组:', error);
    return [];
  }
}

export function saveCustomTemplates(templates: NameTemplate[]): void {
  localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(templates));
}

export function getAllTemplates(): NameTemplate[] {
  const customTemplates = getCustomTemplates();
  return [...PRESET_TEMPLATES, ...customTemplates];
}

export function addCustomTemplate(template: Omit<NameTemplate, 'id' | 'isPreset' | 'createdAt'>): NameTemplate[] {
  const customTemplates = getCustomTemplates();
  const newTemplate: NameTemplate = {
    ...template,
    id: generateId(),
    isPreset: false,
    createdAt: new Date().toISOString(),
  };
  const updated = [...customTemplates, newTemplate];
  saveCustomTemplates(updated);
  return updated;
}

export function removeCustomTemplate(id: string): NameTemplate[] {
  const customTemplates = getCustomTemplates();
  const updated = customTemplates.filter(template => template.id !== id);
  saveCustomTemplates(updated);
  return updated;
}
