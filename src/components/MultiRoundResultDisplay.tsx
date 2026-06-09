import { useState, useRef } from 'react';
import { Save, Copy, Check, Layers, Download, FileText, Share2, Mail, Shuffle } from 'lucide-react';
import html2canvas from 'html2canvas';
import type { MultiRoundResult } from '@/types';
import { encodeShareUrl, copyToClipboard } from '@/utils/share';
import { formatMultiRoundResultToHtml, sendEmail, generateEmailSubject } from '@/utils/email';
import { EmailModal } from './EmailModal';

interface MultiRoundResultDisplayProps {
  result: MultiRoundResult | null;
  onSave: () => void;
  saved?: boolean;
  onRedraw?: () => void;
}

export function MultiRoundResultDisplay({ result, onSave, saved = false, onRedraw }: MultiRoundResultDisplayProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);
  const [allCopied, setAllCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const posterRef = useRef<HTMLDivElement>(null);
  const allPosterRef = useRef<HTMLDivElement>(null);

  if (!result) {
    return null;
  }

  const currentRound = result.rounds[activeTab];

  const getGroupName = (round: typeof currentRound, groupIndex: number): string => {
    if (round?.groupNames?.[groupIndex]) {
      return round.groupNames[groupIndex];
    }
    return `第 ${groupIndex + 1} 组`;
  };

  const handleCopyCurrent = async () => {
    const text = currentRound.groups
      .map((group, index) => `${getGroupName(currentRound, index)}：${group.join('、')}`)
      .join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyAll = async () => {
    const text = result.rounds
      .map((round, roundIndex) => {
        const groupsText = round.groups
          .map((group, groupIndex) => `  ${getGroupName(round, groupIndex)}：${group.join('、')}`)
          .join('\n');
        return `【第${roundIndex + 1}轮】\n${groupsText}`;
      })
      .join('\n\n');
    await navigator.clipboard.writeText(text);
    setAllCopied(true);
    setTimeout(() => setAllCopied(false), 2000);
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
      link.download = `分组结果_第${activeTab + 1}轮_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('导出图片失败:', error);
      alert('导出图片失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAllText = () => {
    if (isExportingAll) return;
    setIsExportingAll(true);

    try {
      const content = result.rounds
        .map((round, roundIndex) => {
          const groupsText = round.groups
            .map((group, groupIndex) => `${getGroupName(round, groupIndex)}：${group.join('、')}`)
            .join('\n');
          return `========== 第${roundIndex + 1}轮 ==========\n${groupsText}`;
        })
        .join('\n\n');

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const link = document.createElement('a');
      link.download = `多轮分组结果_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.txt`;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败，请重试');
    } finally {
      setIsExportingAll(false);
    }
  };

  const handleShare = async () => {
    if (!result) return;

    const shareUrl = encodeShareUrl({
      type: 'multi',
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
    const htmlContent = formatMultiRoundResultToHtml(result);
    const subject = generateEmailSubject('multi');
    return await sendEmail(email, subject, htmlContent);
  };

  return (
    <div className="bg-white dark:bg-gray-800/50 dark:backdrop-blur-sm rounded-2xl shadow-lg p-6 border border-gray-100 dark:border-gray-700/50 transition-colors duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center">
            <Layers className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100">多轮分组结果</h2>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              共 {result.totalRounds} 轮 · {result.totalMembers} 人 · 每轮 {result.rounds[0]?.groups.length || 0} 组
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {onRedraw && (
            <button
              onClick={onRedraw}
              className="flex items-center gap-1 px-3 py-2 text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 rounded-lg transition-all shadow-sm hover:shadow-md"
            >
              <Shuffle className="w-4 h-4" />
              重新抽签
            </button>
          )}
          <button
            onClick={handleCopyAll}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            {allCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {allCopied ? '已复制' : '复制全部'}
          </button>
          <button
            onClick={handleExportAllText}
            disabled={isExportingAll}
            className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileText className="w-4 h-4" />
            导出全部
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

      <div className="mb-4">
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-700/50 rounded-xl p-1 overflow-x-auto">
          {result.rounds.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`flex-shrink-0 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === index
                  ? 'bg-white dark:bg-gray-600 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              第 {index + 1} 轮
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
        {currentRound && currentRound.groups.map((group, groupIndex) => (
          <div
            key={groupIndex}
            className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-100 dark:border-purple-800/30 animate-fade-in-up transition-colors duration-300"
            style={{ animationDelay: `${groupIndex * 80}ms` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-purple-600 dark:text-purple-400 flex items-center gap-2">
                <span className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs">
                  {groupIndex + 1}
                </span>
                {getGroupName(currentRound, groupIndex)}
              </span>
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
            onClick={handleCopyCurrent}
            className="flex items-center gap-1.5 px-4 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制' : '复制本轮'}
          </button>
          <button
            onClick={handleExportImage}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? <Download className="w-4 h-4 animate-bounce" /> : <Download className="w-4 h-4" />}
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
            className="flex items-center gap-1.5 px-4 py-2 text-sm bg-indigo-500 text-white hover:bg-indigo-600 rounded-lg transition-all shadow-md hover:shadow-lg"
          >
            <Mail className="w-4 h-4" />
            发送到邮箱
          </button>
        </div>
      </div>

      <div
        ref={posterRef}
        className="fixed left-[-9999px] top-0 w-[600px] bg-gradient-to-br from-purple-50 via-white to-pink-50 p-8"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">🎲</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">多轮抽签结果 - 第{activeTab + 1}轮</h1>
          <p className="text-sm text-gray-500">
            共 {currentRound?.groups.length || 0} 组 · {currentRound?.totalMembers || 0} 人 · 每组 {currentRound?.groupSize || 0} 人
          </p>
        </div>

        <div className="space-y-4">
          {currentRound?.groups.map((group, groupIndex) => (
            <div
              key={groupIndex}
              className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-purple-600 flex items-center gap-2">
                  <span className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs">
                    {groupIndex + 1}
                  </span>
                  {getGroupName(currentRound, groupIndex)}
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

      <div
        ref={allPosterRef}
        className="fixed left-[-9999px] top-0 w-[600px] bg-gradient-to-br from-purple-50 via-white to-pink-50 p-8"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl shadow-lg mb-4">
            <span className="text-3xl">🎲</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">多轮抽签结果</h1>
          <p className="text-sm text-gray-500">
            共 {result.totalRounds} 轮 · {result.totalMembers} 人
          </p>
        </div>
        {result.rounds.map((round, roundIndex) => (
          <div key={roundIndex} className="mb-6">
            <h2 className="text-lg font-bold text-gray-700 mb-3">第 {roundIndex + 1} 轮</h2>
            <div className="space-y-3">
              {round.groups.map((group, groupIndex) => (
                <div
                  key={groupIndex}
                  className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-purple-600 flex items-center gap-2">
                      <span className="w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs">
                        {groupIndex + 1}
                      </span>
                      {getGroupName(round, groupIndex)}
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
          </div>
        ))}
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
        title="发送多轮分组结果到邮箱"
      />
    </div>
  );
}
