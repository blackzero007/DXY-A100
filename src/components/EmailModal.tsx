import { useState, useEffect, useRef } from 'react';
import { X, Mail, Send, Check, AlertCircle, Loader2 } from 'lucide-react';
import { isEmailConfigured } from '@/utils/email';

interface EmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (email: string) => Promise<{ success: boolean; message: string }>;
  title?: string;
}

export function EmailModal({ isOpen, onClose, onSend, title = '发送到邮箱' }: EmailModalProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [emailError, setEmailError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const configured = isEmailConfigured();

  useEffect(() => {
    if (isOpen) {
      setEmail('');
      setStatus('idle');
      setMessage('');
      setEmailError('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const validateEmail = (value: string): boolean => {
    if (!value.trim()) {
      setEmailError('请输入邮箱地址');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value.trim())) {
      setEmailError('请输入有效的邮箱地址');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      return;
    }

    if (!configured) {
      setStatus('error');
      setMessage('邮件服务未配置，请先配置 EmailJS 环境变量');
      return;
    }

    setStatus('sending');
    setMessage('');

    try {
      const result = await onSend(email.trim());
      if (result.success) {
        setStatus('success');
        setMessage(result.message);
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setStatus('error');
        setMessage(result.message);
      }
    } catch {
      setStatus('error');
      setMessage('发送失败，请稍后重试');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{title}</h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                将分组结果发送到指定邮箱
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          {!configured && (
            <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-xl">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                    邮件服务未配置
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                    请在 .env 文件中配置 EmailJS 相关环境变量后使用此功能
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              收件人邮箱
            </label>
            <input
              ref={inputRef}
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) validateEmail(e.target.value);
              }}
              placeholder="请输入收件人邮箱地址"
              disabled={status === 'sending' || status === 'success'}
              className={`
                w-full px-4 py-3 rounded-xl border transition-all
                focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent
                ${emailError
                  ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20'
                  : 'border-gray-200 dark:border-gray-600/50 bg-white dark:bg-gray-900/50'
                }
                text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            />
            {emailError && (
              <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {emailError}
              </p>
            )}
          </div>

          {status === 'success' && (
            <div className="mb-5 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30 rounded-xl">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-500 dark:text-green-400" />
                <p className="text-sm font-medium text-green-700 dark:text-green-300">
                  {message}
                </p>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="mb-5 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 rounded-xl">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium text-red-700 dark:text-red-300">
                  {message}
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={status === 'sending'}
              className="flex-1 px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700/50 hover:bg-gray-200 dark:hover:bg-gray-600/50 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={status === 'sending' || status === 'success' || !configured}
              className="flex-1 px-4 py-3 text-sm font-medium text-white bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {status === 'sending' ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  发送中...
                </>
              ) : status === 'success' ? (
                <>
                  <Check className="w-4 h-4" />
                  发送成功
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  发送邮件
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
