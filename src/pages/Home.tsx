import { useState, useEffect } from 'react';
import { Shuffle } from 'lucide-react';
import { NameInput } from '@/components/NameInput';
import { GroupSettings } from '@/components/GroupSettings';
import { GroupResultDisplay } from '@/components/GroupResultDisplay';
import { HistoryList } from '@/components/HistoryList';
import { DrawAnimation } from '@/components/DrawAnimation';
import { parseNames, groupMembers } from '@/utils/grouping';
import { getHistory, addHistoryItem, removeHistoryItem, clearHistory, generateId } from '@/utils/storage';
import type { GroupResult } from '@/types';

export default function Home() {
  const [nameInput, setNameInput] = useState('');
  const [groupSize, setGroupSize] = useState(4);
  const [members, setMembers] = useState<string[]>([]);
  const [currentResult, setCurrentResult] = useState<GroupResult | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawGroups, setDrawGroups] = useState<string[][]>([]);
  const [history, setHistory] = useState<GroupResult[]>([]);
  const [isCurrentSaved, setIsCurrentSaved] = useState(false);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    const names = parseNames(nameInput);
    const uniqueNames = [...new Set(names)];
    setMembers(uniqueNames);
  }, [nameInput]);

  const handleStartDraw = () => {
    if (members.length < 2 || groupSize < 1) return;

    const groups = groupMembers(members, groupSize);
    setDrawGroups(groups);
    setIsDrawing(true);
  };

  const handleDrawComplete = () => {
    const result: GroupResult = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      groupSize,
      totalMembers: members.length,
      groups: drawGroups,
    };
    setCurrentResult(result);
    setIsDrawing(false);
    setIsCurrentSaved(false);
  };

  const handleSave = () => {
    if (!currentResult || isCurrentSaved) return;

    const updated = addHistoryItem(currentResult);
    setHistory(updated);
    setIsCurrentSaved(true);
  };

  const handleDeleteHistory = (id: string) => {
    const updated = removeHistoryItem(id);
    setHistory(updated);
  };

  const handleClearHistory = () => {
    if (confirm('确定要清空所有历史记录吗？')) {
      clearHistory();
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      <DrawAnimation
        members={members}
        groups={drawGroups}
        isDrawing={isDrawing}
        onComplete={handleDrawComplete}
      />

      <header className="py-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Shuffle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-500 to-orange-500 bg-clip-text text-transparent">
                抽签分组工具
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">随机分组 · 公平公正</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <NameInput
              value={nameInput}
              onChange={setNameInput}
              count={members.length}
            />
            <GroupSettings
              groupSize={groupSize}
              onGroupSizeChange={setGroupSize}
              totalMembers={members.length}
              onStartDraw={handleStartDraw}
              disabled={members.length < 2}
              isDrawing={isDrawing}
            />
          </div>

          <div className="space-y-6">
            <GroupResultDisplay
              result={currentResult}
              onSave={handleSave}
              saved={isCurrentSaved}
            />
            <HistoryList
              history={history}
              onDelete={handleDeleteHistory}
              onClearAll={handleClearHistory}
            />
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-gray-400 text-sm">
        <p>🎲 抽签分组工具 · 让分组更有趣</p>
      </footer>
    </div>
  );
}
