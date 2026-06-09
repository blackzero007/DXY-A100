import { Shuffle, Users, Layers, Gauge, Hash } from 'lucide-react';
import type { DrawMode, GroupMode } from '@/types';

export type AnimationSpeed = 'slow' | 'medium' | 'fast';

interface GroupSettingsProps {
  groupSize: number;
  onGroupSizeChange: (size: number) => void;
  groupCount?: number;
  onGroupCountChange?: (count: number) => void;
  groupMode?: GroupMode;
  onGroupModeChange?: (mode: GroupMode) => void;
  totalMembers: number;
  onStartDraw: () => void;
  disabled: boolean;
  isDrawing: boolean;
  drawMode?: DrawMode;
  onDrawModeChange?: (mode: DrawMode) => void;
  roundCount?: number;
  onRoundCountChange?: (count: number) => void;
  animationSpeed?: AnimationSpeed;
  onAnimationSpeedChange?: (speed: AnimationSpeed) => void;
}

export function GroupSettings({
  groupSize,
  onGroupSizeChange,
  groupCount = 3,
  onGroupCountChange,
  groupMode = 'bySize',
  onGroupModeChange,
  totalMembers,
  onStartDraw,
  disabled,
  isDrawing,
  drawMode = 'single',
  onDrawModeChange,
  roundCount = 3,
  onRoundCountChange,
  animationSpeed = 'medium',
  onAnimationSpeedChange,
}: GroupSettingsProps) {
  const computedGroupCount = groupMode === 'bySize'
    ? (totalMembers > 0 && groupSize > 0 ? Math.ceil(totalMembers / groupSize) : 0)
    : groupCount;

  const computedGroupSize = groupMode === 'byCount'
    ? (totalMembers > 0 && groupCount > 0 ? Math.ceil(totalMembers / groupCount) : 0)
    : groupSize;

  const speedOptions: { value: AnimationSpeed; label: string }[] = [
    { value: 'slow', label: '慢' },
    { value: 'medium', label: '中' },
    { value: 'fast', label: '快' },
  ];

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
          <Shuffle className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">分组设置</h2>
      </div>

      <div className="space-y-5">
        {onGroupModeChange && (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              分组方式
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => onGroupModeChange('bySize')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  groupMode === 'bySize'
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'
                }`}
              >
                按每组人数
              </button>
              <button
                onClick={() => onGroupModeChange('byCount')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  groupMode === 'byCount'
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'
                }`}
              >
                按组数
              </button>
            </div>
          </div>
        )}

        {groupMode === 'bySize' ? (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              每组人数
            </label>
            <div className="flex items-center gap-3 mb-3">
              <input
                type="number"
                min="1"
                value={groupSize}
                onChange={(e) => onGroupSizeChange(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-24 px-4 py-3 border border-gray-200 dark:border-gray-600/50 dark:bg-gray-900/50 rounded-xl text-center text-lg font-bold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
              />
              <span className="text-gray-500 dark:text-gray-400">人 / 组</span>
            </div>
            <div className="flex gap-2">
              {[2, 3, 4, 5, 6].map((size) => (
                <button
                  key={size}
                  onClick={() => onGroupSizeChange(size)}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    groupSize === size
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'
                  }`}
                >
                  {size}人/组
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              总组数
            </label>
            <div className="flex items-center gap-3 mb-3">
              <input
                type="number"
                min="1"
                value={groupCount}
                onChange={(e) => onGroupCountChange?.(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-24 px-4 py-3 border border-gray-200 dark:border-gray-600/50 dark:bg-gray-900/50 rounded-xl text-center text-lg font-bold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
              />
              <span className="text-gray-500 dark:text-gray-400">组</span>
            </div>
            <div className="flex gap-2">
              {[2, 3, 4, 5, 6].map((count) => (
                <button
                  key={count}
                  onClick={() => onGroupCountChange?.(count)}
                  className={`flex-1 py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    groupCount === count
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'
                  }`}
                >
                  {count}组
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4 transition-colors duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {groupMode === 'bySize' ? (
                <>
                  <Users className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">预计分组数</span>
                </>
              ) : (
                <>
                  <Hash className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">预计每组人数</span>
                </>
              )}
            </div>
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {groupMode === 'bySize' ? computedGroupCount : computedGroupSize}
              <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                {groupMode === 'bySize' ? ' 组' : ' 人/组'}
              </span>
            </span>
          </div>
          {totalMembers > 0 && computedGroupSize > 0 && totalMembers % computedGroupSize !== 0 && (
            <p className="mt-2 text-xs text-primary-500 dark:text-primary-400">
              最后一组 {totalMembers % computedGroupSize} 人
            </p>
          )}
        </div>

        {onDrawModeChange && (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              抽签模式
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => onDrawModeChange('single')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  drawMode === 'single'
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'
                }`}
              >
                单轮抽签
              </button>
              <button
                onClick={() => onDrawModeChange('multi')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all ${
                  drawMode === 'multi'
                    ? 'bg-primary-500 text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700/50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600/50'
                }`}
              >
                多轮抽签
              </button>
            </div>
          </div>
        )}

        {drawMode === 'multi' && onRoundCountChange && (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              抽签轮数
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="2"
                max="20"
                value={roundCount}
                onChange={(e) => onRoundCountChange(Math.max(2, Math.min(20, parseInt(e.target.value) || 2)))}
                className="w-24 px-4 py-3 border border-gray-200 dark:border-gray-600/50 dark:bg-gray-900/50 rounded-xl text-center text-lg font-bold text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all"
              />
              <span className="text-gray-500 dark:text-gray-400">轮</span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Layers className="w-4 h-4 text-primary-500 dark:text-primary-400" />
              <span className="text-xs text-gray-500 dark:text-gray-400">
                将生成 {roundCount} 轮分组结果，每轮结果独立随机
              </span>
            </div>
          </div>
        )}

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

        {onAnimationSpeedChange && (
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-300 mb-2">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                动画速度
              </div>
            </label>
            <div className="relative">
              <input
                type="range"
                min="0"
                max="2"
                step="1"
                value={speedOptions.findIndex(s => s.value === animationSpeed)}
                onChange={(e) => {
                  const index = parseInt(e.target.value);
                  onAnimationSpeedChange(speedOptions[index].value);
                }}
                className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between mt-2">
                {speedOptions.map((option) => (
                  <span
                    key={option.value}
                    className={`text-xs font-medium transition-colors ${
                      animationSpeed === option.value
                        ? 'text-primary-600 dark:text-primary-400 font-bold'
                        : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {option.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
