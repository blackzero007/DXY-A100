import { Shuffle, Users } from 'lucide-react';

interface GroupSettingsProps {
  groupSize: number;
  onGroupSizeChange: (size: number) => void;
  totalMembers: number;
  onStartDraw: () => void;
  disabled: boolean;
  isDrawing: boolean;
}

export function GroupSettings({
  groupSize,
  onGroupSizeChange,
  totalMembers,
  onStartDraw,
  disabled,
  isDrawing,
}: GroupSettingsProps) {
  const groupCount = totalMembers > 0 && groupSize > 0
    ? Math.ceil(totalMembers / groupSize)
    : 0;

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
          <Shuffle className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">分组设置</h2>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
            每组人数
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="1"
              value={groupSize}
              onChange={(e) => onGroupSizeChange(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-24 px-4 py-3 border border-gray-200 dark:border-gray-600/50 dark:bg-gray-900/50 rounded-xl text-center text-lg font-bold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
            />
            <span className="text-gray-500 dark:text-gray-400">人 / 组</span>
          </div>
        </div>

        <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4 transition-colors duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500 dark:text-primary-400" />
              <span className="text-sm text-gray-600 dark:text-gray-300">预计分组数</span>
            </div>
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {groupCount} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">组</span>
            </span>
          </div>
          {totalMembers > 0 && groupSize > 0 && totalMembers % groupSize !== 0 && (
            <p className="mt-2 text-xs text-primary-500 dark:text-primary-400">
              最后一组 {totalMembers % groupSize} 人
            </p>
          )}
        </div>

        <button
          onClick={onStartDraw}
          disabled={disabled || isDrawing}
          className={`
            w-full py-4 rounded-xl font-bold text-white text-lg
            transition-all duration-300 transform
            ${disabled || isDrawing
              ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
              : 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0'
            }
          `}
        >
          {isDrawing ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              抽签中...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Shuffle className="w-5 h-5" />
              开始抽签
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
