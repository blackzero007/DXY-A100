import { useState, useRef, useMemo } from 'react';
import { Users, Trash2, Upload, Check, ClipboardList, AlertTriangle } from 'lucide-react';
import { parseNames } from '@/utils/grouping';
import { TemplateLibrary } from './TemplateLibrary';
import { cn } from '@/lib/utils';

interface NameInputProps {
  value: string;
  onChange: (value: string) => void;
  count: number;
  checkInMode?: boolean;
  onCheckInModeChange?: (enabled: boolean) => void;
  checkedInMembers?: string[];
  onToggleCheckIn?: (member: string) => void;
  onClearCheckIn?: () => void;
  onCheckInAll?: () => void;
}

export function NameInput({
  value,
  onChange,
  count,
  checkInMode = false,
  onCheckInModeChange,
  checkedInMembers = [],
  onToggleCheckIn,
  onClearCheckIn,
  onCheckInAll,
}: NameInputProps) {
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  const allNames = useMemo(() => parseNames(value), [value]);

  const members = useMemo(() => {
    return [...new Set(allNames)];
  }, [allNames]);

  const duplicateCount = useMemo(() => {
    return allNames.length - members.length;
  }, [allNames, members]);

  const duplicateNameSet = useMemo(() => {
    const seen = new Set<string>();
    const duplicates = new Set<string>();
    allNames.forEach((name) => {
      if (seen.has(name)) {
        duplicates.add(name);
      } else {
        seen.add(name);
      }
    });
    return duplicates;
  }, [allNames]);

  const lines = useMemo(() => value.split('\n'), [value]);

  const duplicateLineIndices = useMemo(() => {
    const indices: number[] = [];
    lines.forEach((line, index) => {
      const namesInLine = parseNames(line);
      if (namesInLine.some((name) => duplicateNameSet.has(name))) {
        indices.push(index);
      }
    });
    return indices;
  }, [lines, duplicateNameSet]);

  const checkedInSet = useMemo(
    () => new Set(checkedInMembers),
    [checkedInMembers]
  );

  const checkedInCount = checkedInMembers.length;

  const sortedMembers = useMemo(() => {
    const checked: string[] = [];
    const unchecked: string[] = [];
    members.forEach((m) => {
      if (checkedInSet.has(m)) {
        checked.push(m);
      } else {
        unchecked.push(m);
      }
    });
    return { checked, unchecked };
  }, [members, checkedInSet]);

  const handleScroll = () => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleClear = () => {
    onChange('');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['text/plain', 'text/csv', '.txt', '.csv'];
    const fileName = file.name.toLowerCase();
    if (!validTypes.includes(file.type) && !fileName.endsWith('.txt') && !fileName.endsWith('.csv')) {
      alert('请上传 .txt 或 .csv 格式的文件');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const names = parseNames(content);
      const uniqueNames = [...new Set(names)];
      
      if (uniqueNames.length === 0) {
        alert('文件中未找到有效的人员名单');
        e.target.value = '';
        return;
      }

      onChange(uniqueNames.join('\n'));
      setImportSuccess(true);
      setTimeout(() => setImportSuccess(false), 2000);
    };
    reader.onerror = () => {
      alert('文件读取失败，请重试');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderToggle = () => {
    if (!onCheckInModeChange) return null;

    return (
      <button
        onClick={() => onCheckInModeChange(!checkInMode)}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all',
          checkInMode
            ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
            : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600/50'
        )}
      >
        <ClipboardList className="w-4 h-4" />
        <span>{checkInMode ? '签到中' : '签到模式'}</span>
        <div
          className={cn(
            'w-8 h-4 rounded-full relative transition-colors',
            checkInMode ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
          )}
        >
          <div
            className={cn(
              'absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm',
              checkInMode ? 'translate-x-4' : 'translate-x-0.5'
            )}
          />
        </div>
      </button>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">人员名单</h2>
            {checkInMode && checkedInCount > 0 && (
              <p className="text-xs text-green-500 dark:text-green-400 font-medium">
                已签到 {checkedInCount} / {count} 人
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          {!checkInMode && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                共 <span className="font-bold text-primary-600 dark:text-primary-400 text-lg">{count}</span> 人
              </span>
              {duplicateCount > 0 && (
                <div className="flex items-center gap-1 text-orange-500 dark:text-orange-400">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-xs font-medium">包含 {duplicateCount} 个重复项</span>
                </div>
              )}
            </div>
          )}
          {checkInMode && checkedInCount > 0 && (
            <span className="text-sm font-bold text-green-600 dark:text-green-400">
              {checkedInCount} / {count} 人
            </span>
          )}
          {renderToggle()}
          <TemplateLibrary
            onSelectTemplate={onChange}
            currentContent={value}
          />
          <button
            onClick={handleImportClick}
            className={`flex items-center gap-1 text-sm transition-colors ${
              importSuccess
                ? 'text-green-500 dark:text-green-400'
                : 'text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-400'
            }`}
          >
            {importSuccess ? <Check className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            {importSuccess ? '导入成功' : '从文件导入'}
          </button>
          <button
            onClick={handleClear}
            className="flex items-center gap-1 text-sm text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            清空
          </button>
        </div>
      </div>

      {checkInMode ? (
        <div className="space-y-3">
          {onCheckInAll && onClearCheckIn && count > 0 && (
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-700/50">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                点击姓名进行签到
              </span>
              <div className="flex gap-2">
                <button
                  onClick={onCheckInAll}
                  className="text-xs px-2 py-1 rounded-md bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                >
                  全部签到
                </button>
                <button
                  onClick={onClearCheckIn}
                  className="text-xs px-2 py-1 rounded-md bg-gray-50 dark:bg-gray-700/30 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                >
                  清除签到
                </button>
              </div>
            </div>
          )}

          <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
            {sortedMembers.checked.length > 0 && (
              <>
                <p className="text-xs text-green-600 dark:text-green-400 font-medium px-1 pt-1">
                  已签到 ({sortedMembers.checked.length})
                </p>
                {sortedMembers.checked.map((member) => (
                  <button
                    key={member}
                    onClick={() => onToggleCheckIn?.(member)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/30 hover:bg-green-100 dark:hover:bg-green-900/30 transition-all group"
                  >
                    <span className="text-gray-800 dark:text-gray-200 font-medium">
                      {member}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                        已签到
                      </span>
                      <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  </button>
                ))}
              </>
            )}

            {sortedMembers.unchecked.length > 0 && (
              <>
                <p className="text-xs text-gray-400 dark:text-gray-500 font-medium px-1 pt-2">
                  未签到 ({sortedMembers.unchecked.length})
                </p>
                {sortedMembers.unchecked.map((member) => (
                  <button
                    key={member}
                    onClick={() => onToggleCheckIn?.(member)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/30 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-all group opacity-60 hover:opacity-100"
                  >
                    <span className="text-gray-400 dark:text-gray-500">
                      {member}
                    </span>
                    <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600" />
                  </button>
                ))}
              </>
            )}

            {members.length === 0 && (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p>暂无人员名单</p>
                <p className="text-xs mt-1">请在上方输入或导入名单</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="relative w-full h-48">
            <div
              ref={highlightRef}
              aria-hidden="true"
              className="absolute inset-0 w-full h-48 p-4 border border-gray-200 dark:border-gray-600/50 dark:bg-gray-900/50 rounded-xl overflow-auto pointer-events-none font-sans text-base leading-normal scrollbar-thin"
            >
              {lines.map((line, index) => (
                <div
                  key={index}
                  className={cn(
                    'min-h-[1.5rem] text-transparent whitespace-pre-wrap break-words',
                    duplicateLineIndices.includes(index) &&
                      'bg-red-100 dark:bg-red-900/30'
                  )}
                >
                  {line || '\u00A0'}
                </div>
              ))}
            </div>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onScroll={handleScroll}
              placeholder="请输入人员名单，每行一个姓名，或用逗号/空格分隔&#10;&#10;例如：&#10;张三&#10;李四&#10;王五"
              className="relative w-full h-48 p-4 bg-transparent rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-400 transition-all text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 font-sans text-base leading-normal"
            />
          </div>
          <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
            提示：支持换行、逗号、空格分隔，自动去重，支持从 .txt/.csv 文件导入
          </p>
        </>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.csv,text/plain,text/csv"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
