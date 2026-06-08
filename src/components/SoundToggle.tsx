import { Volume2, VolumeX } from 'lucide-react';
import { useSound } from '@/hooks/useSound';

interface SoundToggleProps {
  isDark?: boolean;
}

export function SoundToggle({ isDark }: SoundToggleProps) {
  const { soundEnabled, toggleSound } = useSound();

  return (
    <button
      onClick={toggleSound}
      className={`p-2.5 rounded-xl transition-all duration-300 ${
        isDark
          ? 'bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 hover:text-white'
          : 'bg-white hover:bg-gray-50 text-gray-500 hover:text-gray-700 shadow-md hover:shadow-lg'
      }`}
      aria-label={soundEnabled ? '关闭音效' : '开启音效'}
      title={soundEnabled ? '关闭音效' : '开启音效'}
    >
      {soundEnabled ? (
        <Volume2 className="w-4 h-4" />
      ) : (
        <VolumeX className="w-4 h-4" />
      )}
    </button>
  );
}
