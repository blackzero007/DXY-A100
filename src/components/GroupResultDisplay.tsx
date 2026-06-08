import { Save, Copy, Check, Users } from 'lucide-react';
import { useState } from 'react';
import type { GroupResult } from '@/types';

interface GroupResultDisplayProps {
  result: GroupResult | null;
  onSave: () => void;
  saved?: boolean;
}

export function GroupResultDisplay({ result, onSave, saved = false }: GroupResultDisplayProps) {
  const [copied, setCopied] = useState(false);

  if (!result) {
    return (
      <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">分组结果</h2>
        </div>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center text-gray-400 dark:text-gray-500">
            <div className="text-5xl mb-3">🎯</div>
            <p>输入名单并开始抽签</p>
            <p className="text-sm mt-1">分组结果将显示在这里</p>
          </div>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    const text = result.groups
      .map((group, index) => `第${index + 1}组：${group.join('、')}`)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">分组结果</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              共 {result.groups.length} 组 · {result.totalMembers} 人
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            onClick={onSave}
            disabled={saved}
            className={`
              flex items-center gap-1 px-4 py-2 text-sm rounded-lg transition-all
              ${saved
                ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 cursor-default'
                : 'bg-primary-500 text-white hover:bg-primary-600'
              }
            `}
          >
            <Save className="w-4 h-4" />
            {saved ? '已保存' : '保存'}
          </button>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {result.groups.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className="bg-gradient-to-r from-primary-50 to-orange-50 dark:from-primary-900/20 dark:to-orange-900/20 rounded-xl p-4 border border-primary-100 dark:border-primary-800/30 animate-fade-in-up transition-colors duration-300"
            style={{ animationDelay: `${groupIndex * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-primary-600 dark:text-primary-400 flex items-center gap-2">
                <span className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs">
                  {groupIndex + 1}
                </span>
                第 {groupIndex + 1} 组
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">{group.length} 人</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.map((name, nameIndex) => (
                <span
                  key={nameIndex}
                  className="px-3 py-1.5 bg-white dark:bg-gray-700/50 rounded-full text-sm text-gray-700 dark:text-gray-200 shadow-sm border border-gray-100 dark:border-gray-600/30 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-default"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
