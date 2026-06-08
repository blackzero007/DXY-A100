import { useState, useRef } from 'react';
import { Users, Trash2, Upload, Check } from 'lucide-react';
import { parseNames } from '@/utils/grouping';
import { TemplateLibrary } from './TemplateLibrary';

interface NameInputProps {
  value: string;
  onChange: (value: string) => void;
  count: number;
}

export function NameInput({ value, onChange, count }: NameInputProps) {
  const [importSuccess, setImportSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-primary-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">人员名单</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            共 <span className="font-bold text-primary-600 dark:text-primary-400 text-lg">{count}</span> 人
          </span>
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
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="请输入人员名单，每行一个姓名，或用逗号/空格分隔&#10;&#10;例如：&#10;张三&#10;李四&#10;王五"
        className="w-full h-48 p-4 border border-gray-200 dark:border-gray-600/50 dark:bg-gray-900/50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
      />
      <p className="mt-2 text-xs text-gray-400 dark:text-gray-500">
        提示：支持换行、逗号、空格分隔，自动去重，支持从 .txt/.csv 文件导入
      </p>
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
