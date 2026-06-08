import { useState, useMemo } from 'react';
import { History, ChevronDown, ChevronUp, Trash2, Calendar, Users, Search, X } from 'lucide-react';
import type { GroupResult } from '@/types';

interface HistoryListProps {
  history: GroupResult[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryList({ history, onDelete, onClearAll }: HistoryListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const filteredHistory = useMemo(() => {
    if (!searchQuery.trim()) return history;
    const query = searchQuery.toLowerCase().trim();
    return history.filter(item =>
      item.groups.some(group =>
        group.some(name => name.toLowerCase().includes(query))
      )
    );
  }, [history, searchQuery]);

  const clearSearch = () => {
    setSearchQuery('');
  };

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
        {history.length > 0 && !searchQuery.trim() && (
          <button
            onClick={onClearAll}
            className="text-sm text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            清空全部
          </button>
        )}
      </div>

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
              className="border border-gray-100 dark:border-gray-700/50 rounded-xl overflow-hidden hover:border-gray-200 dark:hover:border-gray-600/50 transition-colors"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                onClick={() => toggleExpand(item.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-orange-100 dark:from-primary-900/30 dark:to-orange-900/30 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary-500 dark:text-primary-400" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-700 dark:text-gray-200">
                      {item.groups.length} 组 · {item.totalMembers} 人
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(item.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="p-2 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {expandedId === item.id ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 dark:text-gray-500" />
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
                          第 {groupIndex + 1} 组 ({group.length}人)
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
