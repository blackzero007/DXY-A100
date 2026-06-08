import { useState, useEffect } from 'react';
import { BookTemplate, Plus, Trash2, X, Check, Star, LayoutGrid } from 'lucide-react';
import type { NameTemplate } from '@/types';
import { getAllTemplates, addCustomTemplate, removeCustomTemplate } from '@/utils/storage';
import { parseNames } from '@/utils/grouping';

interface TemplateLibraryProps {
  onSelectTemplate: (content: string) => void;
  currentContent: string;
}

export function TemplateLibrary({ onSelectTemplate, currentContent }: TemplateLibraryProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [templates, setTemplates] = useState<NameTemplate[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDesc, setTemplateDesc] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setTemplates(getAllTemplates());
  }, [isOpen]);

  const refreshTemplates = () => {
    setTemplates(getAllTemplates());
  };

  const handleSelectTemplate = (template: NameTemplate) => {
    onSelectTemplate(template.content);
    setIsOpen(false);
  };

  const handleSaveTemplate = () => {
    const names = parseNames(currentContent);
    if (names.length === 0) {
      alert('当前名单为空，无法保存模板');
      return;
    }
    if (!templateName.trim()) {
      alert('请输入模板名称');
      return;
    }

    addCustomTemplate({
      name: templateName.trim(),
      description: templateDesc.trim() || `${names.length}人名单`,
      content: currentContent,
    });

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setShowSaveDialog(false);
      setTemplateName('');
      setTemplateDesc('');
      refreshTemplates();
    }, 1500);
  };

  const handleDeleteTemplate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个模板吗？')) {
      removeCustomTemplate(id);
      refreshTemplates();
    }
  };

  const presetTemplates = templates.filter(t => t.isPreset);
  const customTemplates = templates.filter(t => !t.isPreset);

  const countNames = (content: string) => {
    return parseNames(content).length;
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1 text-sm text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
      >
        <BookTemplate className="w-4 h-4" />
        模板库
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => {
              setIsOpen(false);
              setShowSaveDialog(false);
            }}
          />
          <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700/50 z-50 overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-gray-700/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
                    <BookTemplate className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-800 dark:text-gray-100">模板库</h3>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto">
              <div className="p-3">
                <div className="flex items-center gap-1 mb-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">预设模板</span>
                </div>
                <div className="space-y-2">
                  {presetTemplates.map((template) => (
                    <div
                      key={template.id}
                      onClick={() => handleSelectTemplate(template)}
                      className="p-3 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:border-primary-200 dark:hover:border-primary-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20 cursor-pointer transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-primary-100 to-orange-100 dark:from-primary-900/30 dark:to-orange-900/30 rounded-lg flex items-center justify-center">
                            <LayoutGrid className="w-4 h-4 text-primary-500 dark:text-primary-400" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-700 dark:text-gray-200">
                              {template.name}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-gray-500">
                              {template.description}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-primary-500 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-2 py-1 rounded-lg">
                          {countNames(template.content)}人
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 border-t border-gray-100 dark:border-gray-700/50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1">
                    <Plus className="w-4 h-4 text-blue-500" />
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">我的模板</span>
                  </div>
                  <button
                    onClick={() => setShowSaveDialog(true)}
                    className="text-xs text-primary-500 dark:text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    保存当前
                  </button>
                </div>
                {customTemplates.length === 0 ? (
                  <div className="py-6 text-center">
                    <div className="text-2xl mb-1">📝</div>
                    <p className="text-xs text-gray-400 dark:text-gray-500">暂无自定义模板</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      输入名单后点击"保存当前"
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {customTemplates.map((template) => (
                      <div
                        key={template.id}
                        onClick={() => handleSelectTemplate(template)}
                        className="p-3 rounded-xl border border-gray-100 dark:border-gray-700/50 hover:border-blue-200 dark:hover:border-blue-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer transition-all group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 rounded-lg flex items-center justify-center">
                              <LayoutGrid className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-700 dark:text-gray-200">
                                {template.name}
                              </div>
                              <div className="text-xs text-gray-400 dark:text-gray-500">
                                {template.description}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-bold text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg">
                              {countNames(template.content)}人
                            </span>
                            <button
                              onClick={(e) => handleDeleteTemplate(template.id, e)}
                              className="p-1 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {showSaveDialog && (
              <div className="p-4 border-t border-gray-100 dark:border-gray-700/50 bg-gray-50 dark:bg-gray-900/30">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
                  保存为模板
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">
                      模板名称
                    </label>
                    <input
                      type="text"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="例如：项目组名单"
                      className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600/50 dark:bg-gray-800/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">
                      描述（可选）
                    </label>
                    <input
                      type="text"
                      value={templateDesc}
                      onChange={(e) => setTemplateDesc(e.target.value)}
                      placeholder="简单描述一下这个模板"
                      className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-600/50 dark:bg-gray-800/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent transition-all text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowSaveDialog(false)}
                      className="flex-1 py-2 text-sm text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600/50 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleSaveTemplate}
                      className={`flex-1 py-2 text-sm rounded-lg transition-colors flex items-center justify-center gap-1 ${
                        saveSuccess
                          ? 'bg-green-500 text-white'
                          : 'bg-primary-500 hover:bg-primary-600 text-white'
                      }`}
                    >
                      {saveSuccess ? (
                        <>
                          <Check className="w-4 h-4" />
                          保存成功
                        </>
                      ) : (
                        '保存'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
