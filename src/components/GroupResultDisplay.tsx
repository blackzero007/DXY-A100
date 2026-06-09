import { Save, Copy, Check, Users, Image as ImageIcon, Download, Share2, Mail, Shuffle, Edit3, X } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import type { GroupResult } from '@/types';
import { encodeShareUrl, copyToClipboard } from '@/utils/share';
import { formatGroupResultToHtml, sendEmail, generateEmailSubject } from '@/utils/email';
import { EmailModal } from './EmailModal';

interface GroupResultDisplayProps {
  result: GroupResult | null;
  onSave: () => void;
  saved?: boolean;
  onRedraw?: () => void;
  onUpdate?: (result: GroupResult) => void;
}

export function GroupResultDisplay({ result, onSave, saved = false, onRedraw, onUpdate }: GroupResultDisplayProps) {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [editingGroupIndex, setEditingGroupIndex] = useState<number | null>(null);
  const [editingGroupName, setEditingGroupName] = useState('');
  const posterRef = useRef<HTMLDivElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const isCancellingRef = useRef(false);

  useEffect(() => {
    if (editingGroupIndex !== null && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingGroupIndex]);

  const getGroupName = (groupIndex: number): string => {
    if (result?.groupNames?.[groupIndex]) {
      return result.groupNames[groupIndex];
    }
    return `第 ${groupIndex + 1} 组`;
  };

  const handleStartEditGroupName = (groupIndex: number) => {
    setEditingGroupName(getGroupName(groupIndex));
    setEditingGroupIndex(groupIndex);
  };

  const handleSaveGroupName = () => {
    if (isCancellingRef.current) {
      isCancellingRef.current = false;
      return;
    }

    if (editingGroupIndex === null || !result) return;

    const newName = editingGroupName.trim();
    if (!newName) {
      setEditingGroupIndex(null);
      return;
    }

    const newGroupNames = [...(result.groupNames || [])];
    newGroupNames[editingGroupIndex] = newName;

    const updatedResult: GroupResult = {
      ...result,
      groupNames: newGroupNames,
    };

    onUpdate?.(updatedResult);
    setEditingGroupIndex(null);
  };

  const handleCancelEditGroupName = () => {
    isCancellingRef.current = false;
    setEditingGroupIndex(null);
  };

  const handleStartCancel = () => {
    isCancellingRef.current = true;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveGroupName();
    } else if (e.key === 'Escape') {
      handleCancelEditGroupName();
    }
  };

  if (!result) {
    return (
      <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-gray-400 dark:text-gray-500" />
          </div>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">分组结果</h2>
        </div>
        <div className="h-64 flex items-center justify-center">
          <div className="text-center text-gray-400 dark:text-gray-500">
            <div className="text-5xl mb-3">🎯</div>
            <p>输入名单并开始抽签</p>
            <p className="text-sm mt-1">分组结果将显示在这里</p>
          </div>
        </div>
      </div>
    );
  }

  const handleCopy = async () => {
    const text = result.groups
      .map((group, index) => `${getGroupName(index)}：${group.join('、')}`)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportImage = async () => {
    if (!posterRef.current || isExporting) return;

    setIsExporting(true);
    try {
      const canvas = await html2canvas(posterRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });

      const link = document.createElement('a');
      link.download = `分组结果_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('导出图片失败:', error);
      alert('导出图片失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;

    const shareUrl = encodeShareUrl({
      type: 'single',
      data: result,
    });

    const success = await copyToClipboard(shareUrl);
    if (success) {
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } else {
      alert('分享链接生成失败，请重试');
    }
  };

  const handleSendEmail = async (email: string): Promise<{ success: boolean; message: string }> => {
    if (!result) {
      return { success: false, message: '没有可发送的分组结果' };
    }
    const htmlContent = formatGroupResultToHtml(result);
    const subject = generateEmailSubject('single');
    return await sendEmail(email, subject, htmlContent);
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">分组结果</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              共 {result.groups.length} 组 · {result.totalMembers} 人
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {onRedraw && (
            <button
              onClick={onRedraw}
              className="flex items-center gap-1 px-3 py-2 text-sm bg-gradient-to-r from-primary-500 to-orange-500 text-white hover:from-primary-600 hover:to-orange-600 rounded-lg transition-all shadow-sm hover:shadow-md"
            >
              <Shuffle className="w-4 h-4" />
              重新抽签
            </button>
          )}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制' : '复制'}
          </button>
          <button
            onClick={handleExportImage}
            disabled={isExporting}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? <Download className="w-4 h-4 animate-bounce" /> : <ImageIcon className="w-4 h-4" />}
            {isExporting ? '导出中...' : '导出图片'}
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            {shareCopied ? <Check className="w-4 h-4 text-green-500" /> : <Share2 className="w-4 h-4" />}
            {shareCopied ? '已复制' : '分享'}
          </button>
          <button
            onClick={() => setIsEmailModalOpen(true)}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            <Mail className="w-4 h-4" />
            发送邮箱
          </button>
          <button
            onClick={onSave}
            disabled={saved}
            className={`
              flex items-center gap-1 px-4 py-2 text-sm rounded-lg transition-all
              ${saved
                ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 cursor-default'
                : 'bg-primary-500 text-white hover:bg-primary-600'
              }
            `}
          >
            <Save className="w-4 h-4" />
            {saved ? '已保存' : '保存'}
          </button>
        </div>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {result.groups.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className="bg-gradient-to-r from-primary-50 to-orange-50 dark:from-primary-900/20 dark:to-orange-900/20 rounded-xl p-4 border border-primary-100 dark:border-primary-800/30 animate-fade-in-up transition-colors duration-300"
            style={{ animationDelay: `${groupIndex * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              {editingGroupIndex === groupIndex ? (
                <div className="flex items-center gap-2 flex-1">
                  <span className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs flex-shrink-0">
                    {groupIndex + 1}
                  </span>
                  <input
                    ref={editInputRef}
                    type="text"
                    value={editingGroupName}
                    onChange={(e) => setEditingGroupName(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={handleSaveGroupName}
                    className="flex-1 px-2 py-1 text-sm font-bold text-primary-600 dark:text-primary-400 bg-white dark:bg-gray-700 border border-primary-300 dark:border-primary-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400/50 min-w-0"
                  />
                  <button
                    onClick={handleSaveGroupName}
                    className="p-1 text-green-500 hover:bg-green-100 dark:hover:bg-green-900/30 rounded transition-colors"
                    title="保存"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onMouseDown={handleStartCancel}
                    onClick={handleCancelEditGroupName}
                    className="p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                    title="取消"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleStartEditGroupName(groupIndex)}
                  className="text-sm font-bold text-primary-600 dark:text-primary-400 flex items-center gap-2 hover:text-primary-700 dark:hover:text-primary-300 transition-colors group"
                >
                  <span className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs">
                    {groupIndex + 1}
                  </span>
                  <span>{getGroupName(groupIndex)}</span>
                  <Edit3 className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              )}
              <span className="text-xs text-gray-400 dark:text-gray-500">{group.length} 人</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {group.map((name, nameIndex) => (
                <span
                  key={nameIndex}
                  className="px-3 py-1.5 bg-white dark:bg-gray-700/50 rounded-full text-sm text-gray-700 dark:text-gray-200 shadow-sm border border-gray-100 dark:border-gray-600/30 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-default"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-center gap-2 pt-2 pb-1">
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制' : '复制结果'}
          </button>
          <button
            onClick={handleExportImage}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-gradient-to-r from-primary-500 to-orange-500 text-white hover:from-primary-600 hover:to-orange-600 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? <Download className="w-4 h-4 animate-bounce" /> : <ImageIcon className="w-4 h-4" />}
            {isExporting ? '导出中...' : '导出图片'}
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-500 text-white hover:bg-blue-600 rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            {shareCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            {shareCopied ? '链接已复制' : '分享链接'}
          </button>
          <button
            onClick={() => setIsEmailModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-purple-500 text-white hover:bg-purple-600 rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            <Mail className="w-4 h-4" />
            发送到邮箱
          </button>
          <button
            onClick={onSave}
            disabled={saved}
            className={`
              flex items-center gap-1.5 px-4 py-2 text-sm rounded-lg transition-all
              ${saved
                ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 cursor-default'
                : 'bg-gray-100 dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600/50'
              }
            `}
          >
            <Save className="w-4 h-4" />
            {saved ? '已保存' : '保存'}
          </button>
        </div>
      </div>

      <div
        ref={posterRef}
        className="fixed left-[-9999px] top-0 w-[600px] bg-gradient-to-br from-orange-50 via-white to-amber-50 p-8"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">🎲</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">抽签分组结果</h1>
          <p className="text-sm text-gray-500">
            共 {result.groups.length} 组 · {result.totalMembers} 人 · 每组 {result.groupSize} 人
          </p>
        </div>

        <div className="space-y-4">
          {result.groups.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="bg-gradient-to-r from-primary-50 to-orange-50 rounded-xl p-4 border border-primary-100"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-primary-600 flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary-500 text-white rounded-full flex items-center justify-center text-xs">
                    {groupIndex + 1}
                  </span>
                  {getGroupName(groupIndex)}
                </span>
                <span className="text-xs text-gray-400">{group.length} 人</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.map((name, nameIndex) => (
                  <span
                    key={nameIndex}
                    className="px-3 py-1.5 bg-white rounded-full text-sm text-gray-700 shadow-sm border border-gray-100"
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-gray-200 text-center">
          <p className="text-xs text-gray-400">
            生成时间：{new Date(result.createdAt).toLocaleString('zh-CN')}
          </p>
          <p className="text-xs text-gray-300 mt-1">🎲 抽签分组工具 · 让分组更有趣</p>
        </div>
      </div>

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        onSend={handleSendEmail}
        title="发送分组结果到邮箱"
      />
    </div>
  );
}
