import { useState, useMemo } from 'react';
import { History, ChevronDown, ChevronUp, Trash2, Calendar, Users, Search, X, Settings, CheckSquare, Square, Star } from 'lucide-react';
import type { GroupResult } from '@/types';

interface HistoryListProps {
  history: GroupResult[];
  onDelete: (id: string) => void;
  onDeleteBatch: (ids: string[]) => void;
  onClearAll: () => void;
  onToggleFavorite: (id: string) => void;
}

export function HistoryList({ history, onDelete, onDeleteBatch, onClearAll, onToggleFavorite }: HistoryListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const getGroupName = (item: GroupResult, groupIndex: number): string => {
    if (item.groupNames?.[groupIndex]) {
      return item.groupNames[groupIndex];
    }
    return `第 ${groupIndex + 1} 组`;
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const sortedHistory = useMemo(() => {
    const sorted = [...history].sort((a, b) => {
      if (a.isFavorite && !b.isFavorite) return -1;
      if (!a.isFavorite && b.isFavorite) return 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return sorted;
  }, [history]);

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) return sortedHistory;
    const query = searchQuery.toLowerCase().trim();
    return sortedHistory.filter(item =>
      item.groups.some(group =>
        group.some(name => name.toLowerCase().includes(query))
      )
    );
  }, [sortedHistory, searchQuery]);

  const clearSearch = () => {
    setSearchQuery('');
  };

  const toggleManageMode = () => {
    setIsManageMode(prev => !prev);
    setSelectedIds(new Set());
  };

  const toggleSelectItem = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const visibleSelectedIds = useMemo(() => {
    const filteredIds = new Set(filteredHistory.map(item => item.id));
    return Array.from(selectedIds).filter(id => filteredIds.has(id));
  }, [selectedIds, filteredHistory]);

  const toggleSelectAll = () => {
    const filteredIds = new Set(filteredHistory.map(item => item.id));
    if (visibleSelectedIds.length === filteredHistory.length) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredIds.forEach(id => next.delete(id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredIds.forEach(id => next.add(id));
        return next;
      });
    }
  };

  const handleDeleteSelected = () => {
    if (visibleSelectedIds.length === 0) return;
    const hiddenCount = selectedIds.size - visibleSelectedIds.length;
    let message = `确定要删除选中的 ${visibleSelectedIds.length} 条记录吗？`;
    if (hiddenCount > 0) {
      message += `\n（另有 ${hiddenCount} 条隐藏的选中记录不会被删除，可清除搜索条件后查看）`;
    }
    if (confirm(message)) {
      onDeleteBatch(visibleSelectedIds);
      setSelectedIds(prev => {
        const next = new Set(prev);
        visibleSelectedIds.forEach(id => next.delete(id));
        return next;
      });
      if (selectedIds.size - visibleSelectedIds.length === 0) {
        setIsManageMode(false);
      }
    }
  };

  const isAllSelected = filteredHistory.length > 0 && visibleSelectedIds.length === filteredHistory.length;
  const isIndeterminate = visibleSelectedIds.length > 0 && visibleSelectedIds.length < filteredHistory.length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
            <History className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">历史记录</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {searchQuery.trim() ? `找到 ${filteredHistory.length} 条结果` : `共 ${history.length} 条记录`}
            </p>
          </div>
        </div>
        {history.length > 0 && (
          <div className="flex items-center gap-2">
            {!isManageMode ? (
              <>
                <button
                  onClick={toggleManageMode}
                  className="text-sm text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-400 transition-colors flex items-center gap-1"
                >
                  <Settings className="w-4 h-4" />
                  管理
                </button>
                {!searchQuery.trim() && (
                  <button
                    onClick={onClearAll}
                    className="text-sm text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-4 h-4" />
                    清空全部
                  </button>
                )}
              </>
            ) : (
              <button
                onClick={toggleManageMode}
                className="text-sm text-primary-500 dark:text-primary-400 font-medium"
              >
                取消
              </button>
            )}
          </div>
        )}
      </div>

      {isManageMode && history.length > 0 && (
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between px-1">
            <button
              onClick={toggleSelectAll}
              className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
            >
              {isAllSelected ? (
                <CheckSquare className="w-5 h-5 text-primary-500 dark:text-primary-400" />
              ) : isIndeterminate ? (
                <div className="w-5 h-5 border-2 border-gray-300 dark:border-gray-600 rounded flex items-center justify-center">
                  <div className="w-2.5 h-0.5 bg-gray-400 dark:bg-gray-500 rounded-sm" />
                </div>
              ) : (
                <Square className="w-5 h-5 text-gray-300 dark:text-gray-600" />
              )}
              全选
            </button>
            <button
              onClick={handleDeleteSelected}
              disabled={visibleSelectedIds.length === 0}
              className={`text-sm flex items-center gap-1 transition-colors ${
                visibleSelectedIds.length > 0
                  ? 'text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300'
                  : 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
              }`}
            >
              <Trash2 className="w-4 h-4" />
              删除选中 ({visibleSelectedIds.length})
            </button>
          </div>
          {selectedIds.size > 0 && selectedIds.size !== visibleSelectedIds.length && (
            <div className="text-xs text-gray-400 dark:text-gray-500 px-1">
              另有 {selectedIds.size - visibleSelectedIds.length} 条选中记录在搜索结果外
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="搜索人名..."
            className="w-full pl-10 pr-10 py-2 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600/50 rounded-xl text-sm text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-400/50 focus:border-primary-400/50 transition-all"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {history.length === 0 ? (
        <div className="h-40 flex items-center justify-center">
          <div className="text-center text-gray-400 dark:text-gray-500">
            <div className="text-4xl mb-2">📋</div>
            <p className="text-sm">暂无历史记录</p>
            <p className="text-xs mt-1">保存分组后将显示在这里</p>
          </div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="h-40 flex items-center justify-center">
          <div className="text-center text-gray-400 dark:text-gray-500">
            <div className="text-4xl mb-2">🔍</div>
            <p className="text-sm">未找到匹配的记录</p>
            <p className="text-xs mt-1">尝试更换关键词再试试看</p>
          </div>
        </div>
      ) : (
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {filteredHistory.map((item, index) => (
            <div
              key={item.id}
              className={`border rounded-xl overflow-hidden transition-colors ${
                selectedIds.has(item.id)
                  ? 'border-primary-300 dark:border-primary-600 bg-primary-50/50 dark:bg-primary-900/20'
                  : 'border-gray-100 dark:border-gray-700/50 hover:border-gray-200 dark:hover:border-gray-600/50'
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className={`flex items-center justify-between p-4 transition-colors ${
                  isManageMode ? '' : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30'
                }`}
                onClick={() => !isManageMode && toggleExpand(item.id)}
              >
                <div className="flex items-center gap-3">
                  {isManageMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSelectItem(item.id);
                      }}
                      className="flex-shrink-0"
                    >
                      {selectedIds.has(item.id) ? (
                        <CheckSquare className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-300 dark:text-gray-600" />
                      )}
                    </button>
                  )}
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-orange-100 dark:from-primary-900/30 dark:to-orange-900/30 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-700 dark:text-gray-200 flex items-center gap-1">
                      {item.isFavorite && (
                        <Star className="w-4 h-4 text-yellow-500 dark:text-yellow-400 fill-current" />
                      )}
                      {item.groups.length} 组 · {item.totalMembers} 人
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(item.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!isManageMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      className={`p-2 rounded-lg transition-colors ${
                        item.isFavorite
                          ? 'text-yellow-500 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                          : 'text-gray-300 dark:text-gray-600 hover:text-yellow-500 dark:hover:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  )}
                  {!isManageMode && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      className="p-2 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  {!isManageMode && (
                    expandedId === item.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                    )
                  )}
                </div>
              </div>

              {expandedId === item.id && (
                <div className="px-4 pb-4 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900/30 transition-colors duration-300">
                  <div className="pt-4 space-y-2">
                    {item.groups.map((group, groupIndex) => (
                      <div
                        key={groupIndex}
                        className="bg-white dark:bg-gray-800/50 rounded-lg p-3 border border-gray-100 dark:border-gray-700/30 transition-colors duration-300"
                      >
                        <div className="text-xs font-bold text-primary-500 dark:text-primary-400 mb-2">
                          {getGroupName(item, groupIndex)} ({group.length}人)
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {group.map((name, nameIndex) => (
                            <span
                              key={nameIndex}
                              className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700/50 rounded text-xs text-gray-600 dark:text-gray-300 transition-colors duration-300"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
