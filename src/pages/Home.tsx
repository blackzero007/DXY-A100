import { useState, useEffect, useMemo, useCallback } from 'react';
import { Shuffle, Sun, Moon, X, Share2, HelpCircle, Keyboard, Check } from 'lucide-react';
import { NameInput } from '@/components/NameInput';
import { GroupSettings, AnimationSpeed } from '@/components/GroupSettings';
import { ConstraintSettings } from '@/components/ConstraintSettings';
import { GroupResultDisplay } from '@/components/GroupResultDisplay';
import { MultiRoundResultDisplay } from '@/components/MultiRoundResultDisplay';
import { HistoryList } from '@/components/HistoryList';
import { DrawAnimation } from '@/components/DrawAnimation';
import { SoundToggle } from '@/components/SoundToggle';
import { parseNames, groupMembersWithConstraints, checkConstraintsFeasibility, generateMultipleRounds } from '@/utils/grouping';
import { getHistory, addHistoryItem, removeHistoryItem, removeHistoryItems, clearHistory, generateId, updateHistoryItem, toggleFavorite } from '@/utils/storage';
import { decodeShareUrl, clearShareParam } from '@/utils/share';
import { useTheme } from '@/hooks/useTheme';
import type { GroupResult, Constraints, MultiRoundResult, DrawMode, GroupMode } from '@/types';

export default function Home() {
  const { toggleTheme, isDark } = useTheme();
  const [nameInput, setNameInput] = useState('');
  const [groupSize, setGroupSize] = useState(4);
  const [groupCount, setGroupCount] = useState(3);
  const [groupMode, setGroupMode] = useState<GroupMode>('bySize');
  const [members, setMembers] = useState<string[]>([]);
  const [currentResult, setCurrentResult] = useState<GroupResult | null>(null);
  const [multiRoundResult, setMultiRoundResult] = useState<MultiRoundResult | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawGroups, setDrawGroups] = useState<string[][]>([]);
  const [history, setHistory] = useState<GroupResult[]>([]);
  const [isCurrentSaved, setIsCurrentSaved] = useState(false);
  const [isMultiSaved, setIsMultiSaved] = useState(false);
  const [drawMode, setDrawMode] = useState<DrawMode>('single');
  const [roundCount, setRoundCount] = useState(3);
  const [animationSpeed, setAnimationSpeed] = useState<AnimationSpeed>('medium');
  const [constraints, setConstraints] = useState<Constraints>({
    mutexRules: [],
    sameGroupRules: [],
  });
  const [isFromShare, setIsFromShare] = useState(false);
  const [checkInMode, setCheckInMode] = useState(false);
  const [checkedInMembers, setCheckedInMembers] = useState<string[]>([]);
  const [showShortcutPanel, setShowShortcutPanel] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    const shareData = decodeShareUrl();
    if (shareData) {
      setIsFromShare(true);
      if (shareData.type === 'single') {
        const result = shareData.data;
        setCurrentResult(result);
        setMultiRoundResult(null);
        setDrawMode('single');
        setGroupSize(result.groupSize);
        const allMembers = result.groups.flat();
        setNameInput(allMembers.join('\n'));
        setMembers(allMembers);
      } else if (shareData.type === 'multi') {
        const result = shareData.data;
        setMultiRoundResult(result);
        setCurrentResult(null);
        setDrawMode('multi');
        setGroupSize(result.groupSize);
        setRoundCount(result.totalRounds);
        const allMembers = result.rounds[0]?.groups.flat() || [];
        setNameInput(allMembers.join('\n'));
        setMembers(allMembers);
      }
      clearShareParam();
    }
  }, []);

  useEffect(() => {
    const names = parseNames(nameInput);
    const uniqueNames = [...new Set(names)];
    setMembers(uniqueNames);
  }, [nameInput]);

  useEffect(() => {
    setCheckedInMembers((prev) =>
      prev.filter((m) => members.includes(m))
    );
  }, [members]);

  const activeMembers = useMemo(() => {
    if (checkInMode) {
      return checkedInMembers;
    }
    return members;
  }, [checkInMode, checkedInMembers, members]);

  const activeConstraints = useMemo(() => {
    if (!checkInMode) return constraints;

    const activeSet = new Set(activeMembers);

    const filteredMutexRules = constraints.mutexRules.filter((rule) =>
      rule.members.every((m) => activeSet.has(m))
    );

    const filteredSameGroupRules = constraints.sameGroupRules.filter((rule) =>
      rule.members.every((m) => activeSet.has(m))
    );

    return {
      mutexRules: filteredMutexRules,
      sameGroupRules: filteredSameGroupRules,
    };
  }, [checkInMode, activeMembers, constraints]);

  const handleToggleCheckIn = (member: string) => {
    setCheckedInMembers((prev) =>
      prev.includes(member)
        ? prev.filter((m) => m !== member)
        : [...prev, member]
    );
  };

  const handleCheckInAll = () => {
    setCheckedInMembers([...members]);
  };

  const handleClearCheckIn = () => {
    setCheckedInMembers([]);
  };

  const handleCheckInModeChange = (enabled: boolean) => {
    setCheckInMode(enabled);
  };

  useEffect(() => {
    if (activeMembers.length === 0) return;

    if (groupMode === 'byCount' && groupCount > 0) {
      const size = Math.ceil(activeMembers.length / groupCount);
      setGroupSize(Math.max(1, size));
    } else if (groupMode === 'bySize' && groupSize > 0) {
      const count = Math.ceil(activeMembers.length / groupSize);
      setGroupCount(Math.max(1, count));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeMembers.length, groupMode]);

  const handleGroupModeChange = (mode: GroupMode) => {
    setGroupMode(mode);
    if (mode === 'byCount' && activeMembers.length > 0) {
      const count = Math.ceil(activeMembers.length / groupSize);
      setGroupCount(Math.max(1, count));
    } else if (mode === 'bySize' && activeMembers.length > 0 && groupCount > 0) {
      const size = Math.ceil(activeMembers.length / groupCount);
      setGroupSize(Math.max(1, size));
    }
  };

  const handleGroupCountChange = (count: number) => {
    setGroupCount(count);
    if (groupMode === 'byCount' && activeMembers.length > 0) {
      const size = Math.ceil(activeMembers.length / count);
      setGroupSize(Math.max(1, size));
    }
  };

  const handleGroupSizeChange = (size: number) => {
    setGroupSize(size);
    if (groupMode === 'bySize' && activeMembers.length > 0) {
      const count = Math.ceil(activeMembers.length / size);
      setGroupCount(Math.max(1, count));
    }
  };

  const handleStartDraw = useCallback(() => {
    if (activeMembers.length < 2 || groupSize < 1) return;

    const feasibility = checkConstraintsFeasibility(activeMembers, groupSize, activeConstraints);
    if (!feasibility.feasible) {
      alert(`约束规则不可行：${feasibility.reason}`);
      return;
    }

    if (drawMode === 'single') {
      const result = groupMembersWithConstraints(activeMembers, groupSize, activeConstraints);
      if (!result.success && result.attempts > 0) {
        alert(`经过 ${result.attempts} 次尝试仍未找到满足所有约束的分组方案，请检查约束是否过于严格或减少约束数量`);
      }
      setDrawGroups(result.groups);
      setMultiRoundResult(null);
      setIsDrawing(true);
    } else {
      const { rounds, allSuccess } = generateMultipleRounds(activeMembers, groupSize, activeConstraints, roundCount);
      if (!allSuccess) {
        alert(`部分轮次经过多次尝试仍未找到完全满足所有约束的分组方案，请检查约束是否过于严格或减少约束数量`);
      }
      const multiResult: MultiRoundResult = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        groupSize,
        totalMembers: activeMembers.length,
        rounds,
        totalRounds: roundCount,
      };
      setMultiRoundResult(multiResult);
      setCurrentResult(null);
      setIsMultiSaved(false);
    }
  }, [activeMembers, groupSize, activeConstraints, drawMode, roundCount]);

  const handleDrawComplete = () => {
    const result: GroupResult = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      groupSize,
      totalMembers: activeMembers.length,
      groups: drawGroups,
    };
    setCurrentResult(result);
    setIsDrawing(false);
    setIsCurrentSaved(false);
  };

  const handleSave = useCallback(() => {
    if (!currentResult || isCurrentSaved) return;

    const updated = addHistoryItem(currentResult);
    setHistory(updated);
    setIsCurrentSaved(true);
  }, [currentResult, isCurrentSaved]);

  const handleSaveMulti = useCallback(() => {
    if (!multiRoundResult || isMultiSaved) return;

    multiRoundResult.rounds.forEach(round => {
      addHistoryItem(round);
    });
    setHistory(getHistory());
    setIsMultiSaved(true);
  }, [multiRoundResult, isMultiSaved]);

  const handleDeleteHistory = (id: string) => {
    const updated = removeHistoryItem(id);
    setHistory(updated);
  };

  const handleDeleteHistoryBatch = (ids: string[]) => {
    const updated = removeHistoryItems(ids);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    if (confirm('确定要清空所有历史记录吗？')) {
      clearHistory();
      setHistory([]);
    }
  };

  const handleUpdateResult = (updatedResult: GroupResult) => {
    setCurrentResult(updatedResult);
    if (isCurrentSaved) {
      const updatedHistory = updateHistoryItem(updatedResult);
      setHistory(updatedHistory);
    }
  };

  const handleToggleFavorite = (id: string) => {
    const updated = toggleFavorite(id);
    setHistory(updated);
  };

  const getGroupName = (result: GroupResult, groupIndex: number): string => {
    if (result?.groupNames?.[groupIndex]) {
      return result.groupNames[groupIndex];
    }
    return `第 ${groupIndex + 1} 组`;
  };

  const handleCopyResult = useCallback(async () => {
    if (drawMode === 'single' && currentResult) {
      const text = currentResult.groups
        .map((group, index) => `${getGroupName(currentResult, index)}：${group.join('、')}`)
        .join('\n');
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else if (drawMode === 'multi' && multiRoundResult) {
      const text = multiRoundResult.rounds
        .map((round, roundIndex) => {
          const groupsText = round.groups
            .map((group, groupIndex) => `  ${getGroupName(round, groupIndex)}：${group.join('、')}`)
            .join('\n');
          return `【第${roundIndex + 1}轮】\n${groupsText}`;
        })
        .join('\n\n');
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [drawMode, currentResult, multiRoundResult]);

  const handleClearNames = useCallback(() => {
    if (nameInput && confirm('确定要清空所有名单吗？')) {
      setNameInput('');
    }
  }, [nameInput]);

  const handleSaveCurrent = useCallback(() => {
    if (drawMode === 'single') {
      handleSave();
    } else {
      handleSaveMulti();
    }
  }, [drawMode, handleSave, handleSaveMulti]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showShortcutPanel && e.key === 'Escape') {
        setShowShortcutPanel(false);
        return;
      }

      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.ctrlKey && e.key === 'Enter') {
          e.preventDefault();
          handleStartDraw();
        }
        return;
      }

      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleStartDraw();
      }

      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSaveCurrent();
      }

      if (e.ctrlKey && e.key === 'c' && !e.shiftKey) {
        if (currentResult || multiRoundResult) {
          e.preventDefault();
          handleCopyResult();
        }
      }

      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        handleClearNames();
      }

      if (e.key === '?' && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.metaKey) {
        if (!(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
          e.preventDefault();
          setShowShortcutPanel(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleStartDraw, handleSaveCurrent, handleCopyResult, handleClearNames, showShortcutPanel, currentResult, multiRoundResult]);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDark ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-br from-orange-50 via-white to-amber-50'}`}>
      <DrawAnimation
        members={activeMembers}
        groups={drawGroups}
        isDrawing={isDrawing}
        onComplete={handleDrawComplete}
        animationSpeed={animationSpeed}
      />

      <header className="py-6 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Shuffle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-2xl font-bold transition-colors duration-300 ${isDark ? 'text-white' : 'bg-gradient-to-r from-primary-500 to-orange-500 bg-clip-text text-transparent'}`}>
                  抽签分组工具
                </h1>
                <p className={`text-sm mt-0.5 transition-colors duration-300 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>随机分组 · 公平公正</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`p-3 rounded-xl transition-all duration-300 ${isDark ? 'bg-gray-700/50 hover:bg-gray-600/50 text-yellow-400' : 'bg-white hover:bg-gray-50 text-gray-600 shadow-md hover:shadow-lg'}`}
              aria-label="切换主题"
            >
              {isDark ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {isFromShare && (
        <div className="max-w-6xl mx-auto px-4 mb-4">
          <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <Share2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-medium text-blue-800 dark:text-blue-300">这是分享的分组结果</p>
                <p className="text-sm text-blue-600 dark:text-blue-400">您可以查看分组结果，或修改名单后重新抽签</p>
              </div>
            </div>
            <button
              onClick={() => setIsFromShare(false)}
              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-800/50 rounded-lg transition-colors"
              aria-label="关闭提示"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <NameInput
              value={nameInput}
              onChange={setNameInput}
              count={members.length}
              checkInMode={checkInMode}
              onCheckInModeChange={handleCheckInModeChange}
              checkedInMembers={checkedInMembers}
              onToggleCheckIn={handleToggleCheckIn}
              onClearCheckIn={handleClearCheckIn}
              onCheckInAll={handleCheckInAll}
            />
            <GroupSettings
              groupSize={groupSize}
              onGroupSizeChange={handleGroupSizeChange}
              groupCount={groupCount}
              onGroupCountChange={handleGroupCountChange}
              groupMode={groupMode}
              onGroupModeChange={handleGroupModeChange}
              totalMembers={activeMembers.length}
              onStartDraw={handleStartDraw}
              disabled={activeMembers.length < 2}
              isDrawing={isDrawing}
              drawMode={drawMode}
              onDrawModeChange={setDrawMode}
              roundCount={roundCount}
              onRoundCountChange={setRoundCount}
              animationSpeed={animationSpeed}
              onAnimationSpeedChange={setAnimationSpeed}
            />
            <ConstraintSettings
              constraints={constraints}
              onChange={setConstraints}
              members={members}
            />
          </div>

          <div className="space-y-6">
            {drawMode === 'single' ? (
              <GroupResultDisplay
                result={currentResult}
                onSave={handleSave}
                saved={isCurrentSaved}
                onRedraw={handleStartDraw}
                onUpdate={handleUpdateResult}
              />
            ) : (
              <MultiRoundResultDisplay
                result={multiRoundResult}
                onSave={handleSaveMulti}
                saved={isMultiSaved}
                onRedraw={handleStartDraw}
              />
            )}
            <HistoryList
              history={history}
              onDelete={handleDeleteHistory}
              onDeleteBatch={handleDeleteHistoryBatch}
              onClearAll={handleClearHistory}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        </div>
      </main>

      <footer className={`text-center py-6 text-sm transition-colors duration-300 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
        <div className="flex items-center justify-center gap-3">
          <SoundToggle isDark={isDark} />
          <p>🎲 抽签分组工具 · 让分组更有趣</p>
        </div>
      </footer>

      <button
        onClick={() => setShowShortcutPanel(true)}
        className={`fixed bottom-6 right-6 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 ${
          isDark
            ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-200'
        }`}
        aria-label="快捷键帮助"
      >
        <HelpCircle className="w-6 h-6" />
      </button>

      {copied && (
        <div className="fixed bottom-20 right-6 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in-up z-50">
          <Check className="w-4 h-4" />
          <span className="text-sm">已复制到剪贴板</span>
        </div>
      )}

      {showShortcutPanel && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowShortcutPanel(false)}
        >
          <div
            className={`w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
                  <Keyboard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                    快捷键
                  </h2>
                  <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    提高操作效率
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowShortcutPanel(false)}
                className={`p-2 rounded-lg transition-colors ${
                  isDark
                    ? 'hover:bg-gray-700 text-gray-400'
                    : 'hover:bg-gray-100 text-gray-500'
                }`}
                aria-label="关闭"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  开始抽签
                </span>
                <div className="flex items-center gap-1">
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Ctrl
                  </kbd>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>+</span>
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Enter
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  保存当前结果
                </span>
                <div className="flex items-center gap-1">
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Ctrl
                  </kbd>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>+</span>
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    S
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  复制分组结果
                </span>
                <div className="flex items-center gap-1">
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Ctrl
                  </kbd>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>+</span>
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    C
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  清空名单
                </span>
                <div className="flex items-center gap-1">
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Ctrl
                  </kbd>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>+</span>
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Shift
                  </kbd>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>+</span>
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    L
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  显示/关闭快捷键面板
                </span>
                <div className="flex items-center gap-1">
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    ?
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  关闭面板
                </span>
                <div className="flex items-center gap-1">
                  <kbd className={`px-2 py-1 text-xs font-mono rounded-md border ${
                    isDark ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600'
                  }`}>
                    Esc
                  </kbd>
                </div>
              </div>
            </div>

            <div className={`px-6 py-4 border-t ${isDark ? 'border-gray-700' : 'border-gray-100'}`}>
              <p className={`text-xs text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                提示：在输入框中也可以使用 Ctrl+Enter 快速开始抽签
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
