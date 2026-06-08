import { useState } from 'react';
import { ShieldPlus, Ban, Link, Plus, Trash2, Users, X, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { generateConstraintId } from '@/utils/grouping';
import type { Constraints, ConstraintRule } from '@/types';

interface ConstraintSettingsProps {
  constraints: Constraints;
  onChange: (constraints: Constraints) => void;
  members: string[];
}

type TabType = 'mutex' | 'same-group';

export function ConstraintSettings({ constraints, onChange, members }: ConstraintSettingsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('mutex');
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  const currentRules = activeTab === 'mutex' ? constraints.mutexRules : constraints.sameGroupRules;

  const handleAddRule = () => {
    if (selectedMembers.length < 2) return;

    const newRule: ConstraintRule = {
      id: generateConstraintId(),
      type: activeTab,
      members: [...selectedMembers],
    };

    if (activeTab === 'mutex') {
      onChange({
        ...constraints,
        mutexRules: [...constraints.mutexRules, newRule],
      });
    } else {
      onChange({
        ...constraints,
        sameGroupRules: [...constraints.sameGroupRules, newRule],
      });
    }

    setSelectedMembers([]);
    setShowAddModal(false);
  };

  const handleRemoveRule = (ruleId: string) => {
    if (activeTab === 'mutex') {
      onChange({
        ...constraints,
        mutexRules: constraints.mutexRules.filter(r => r.id !== ruleId),
      });
    } else {
      onChange({
        ...constraints,
        sameGroupRules: constraints.sameGroupRules.filter(r => r.id !== ruleId),
      });
    }
  };

  const toggleMemberSelection = (member: string) => {
    setSelectedMembers(prev =>
      prev.includes(member)
        ? prev.filter(m => m !== member)
        : [...prev, member]
    );
  };

  const totalRules = constraints.mutexRules.length + constraints.sameGroupRules.length;

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center">
            <ShieldPlus className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">约束设置</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {totalRules > 0 ? `已设置 ${totalRules} 条规则` : '设置分组约束规则'}
            </p>
          </div>
        </div>
        <button
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          aria-label={isExpanded ? '收起' : '展开'}
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-4">
          <div className="flex gap-2 p-1 bg-gray-100 dark:bg-gray-700/50 rounded-xl">
            <button
              onClick={() => setActiveTab('mutex')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all',
                activeTab === 'mutex'
                  ? 'bg-white dark:bg-gray-800 text-red-500 dark:text-red-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              )}
            >
              <Ban className="w-4 h-4" />
              互斥规则
            </button>
            <button
              onClick={() => setActiveTab('same-group')}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-medium transition-all',
                activeTab === 'same-group'
                  ? 'bg-white dark:bg-gray-800 text-green-500 dark:text-green-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              )}
            >
              <Link className="w-4 h-4" />
              同组规则
            </button>
          </div>

          <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 rounded-lg p-3">
            {activeTab === 'mutex' ? (
              <span>💡 <strong>互斥规则</strong>：指定的人员不能被分到同一组</span>
            ) : (
              <span>💡 <strong>同组规则</strong>：指定的人员必须被分到同一组</span>
            )}
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {currentRules.length === 0 ? (
              <div className="text-center py-6 text-gray-400 dark:text-gray-500">
                <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">暂无{activeTab === 'mutex' ? '互斥' : '同组'}规则</p>
                <p className="text-xs mt-1">点击下方按钮添加规则</p>
              </div>
            ) : (
              currentRules.map((rule, index) => (
                <div
                  key={rule.id}
                  className={cn(
                    'flex items-center justify-between p-3 rounded-xl border transition-all group',
                    activeTab === 'mutex'
                      ? 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800/30'
                      : 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800/30'
                  )}
                >
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className={cn(
                      'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0',
                      activeTab === 'mutex'
                        ? 'bg-red-500 text-white'
                        : 'bg-green-500 text-white'
                    )}>
                      {index + 1}
                    </span>
                    <div className="flex flex-wrap gap-1 min-w-0">
                      {rule.members.map((member, i) => (
                        <span key={i} className="text-sm text-gray-700 dark:text-gray-200">
                          {member}
                          {i < rule.members.length - 1 && (
                            <span className="mx-1 text-gray-400 dark:text-gray-500">
                              {activeTab === 'mutex' ? '≠' : '='}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveRule(rule.id);
                    }}
                    className={cn(
                      'p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all flex-shrink-0 ml-2',
                      activeTab === 'mutex'
                        ? 'hover:bg-red-200 dark:hover:bg-red-800/50 text-red-500 dark:text-red-400'
                        : 'hover:bg-green-200 dark:hover:bg-green-800/50 text-green-500 dark:text-green-400'
                    )}
                    aria-label="删除规则"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <button
            onClick={() => {
              setSelectedMembers([]);
              setShowAddModal(true);
            }}
            disabled={members.length < 2}
            className={cn(
              'w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all border-2 border-dashed',
              members.length < 2
                ? 'border-gray-200 dark:border-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                : activeTab === 'mutex'
                  ? 'border-red-200 dark:border-red-800/50 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20'
                  : 'border-green-200 dark:border-green-800/50 text-green-500 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'
            )}
          >
            <Plus className="w-5 h-5" />
            添加{activeTab === 'mutex' ? '互斥' : '同组'}规则
          </button>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">
                添加{activeTab === 'mutex' ? '互斥' : '同组'}规则
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {members.length === 0 ? (
                <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                  <AlertTriangle className="w-10 h-10 mx-auto mb-3 opacity-50" />
                  <p>请先在人员名单中添加人员</p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    选择至少 2 人（已选 {selectedMembers.length} 人）
                  </p>
                  <div className="space-y-2">
                    {members.map((member) => {
                      const isSelected = selectedMembers.includes(member);
                      return (
                        <button
                          key={member}
                          onClick={() => toggleMemberSelection(member)}
                          className={cn(
                            'w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left',
                            isSelected
                              ? activeTab === 'mutex'
                                ? 'border-red-400 bg-red-50 dark:bg-red-900/30 dark:border-red-500/50'
                                : 'border-green-400 bg-green-50 dark:bg-green-900/30 dark:border-green-500/50'
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                          )}
                        >
                          <div
                            className={cn(
                              'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0',
                              isSelected
                                ? activeTab === 'mutex'
                                  ? 'bg-red-500 border-red-500'
                                  : 'bg-green-500 border-green-500'
                                : 'border-gray-300 dark:border-gray-500'
                            )}
                          >
                            {isSelected && (
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className="text-gray-700 dark:text-gray-200 font-medium">{member}</span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="p-5 border-t border-gray-100 dark:border-gray-700 flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 rounded-xl font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleAddRule}
                disabled={selectedMembers.length < 2}
                className={cn(
                  'flex-1 py-3 rounded-xl font-medium text-white transition-all',
                  selectedMembers.length < 2
                    ? 'bg-gray-300 dark:bg-gray-600 cursor-not-allowed'
                    : activeTab === 'mutex'
                      ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
                      : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                )}
              >
                确认添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
