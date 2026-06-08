import { useState, useEffect, useCallback } from 'react';
import { soundManager } from '@/utils/soundManager';

const SOUND_STORAGE_KEY = 'sound_enabled';

export function useSound() {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY);
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled(prev => {
      const newValue = !prev;
      if (newValue) {
        soundManager.playClickSound();
      }
      return newValue;
    });
  }, []);

  const playRollingSound = useCallback(() => {
    if (soundEnabled) {
      soundManager.playRollingSound();
    }
  }, [soundEnabled]);

  const stopRollingSound = useCallback(() => {
    soundManager.stopRollingSound();
  }, []);

  const playCelebrateSound = useCallback(() => {
    if (soundEnabled) {
      soundManager.playCelebrateSound();
    }
  }, [soundEnabled]);

  const playClickSound = useCallback(() => {
    if (soundEnabled) {
      soundManager.playClickSound();
    }
  }, [soundEnabled]);

  return {
    soundEnabled,
    toggleSound,
    playRollingSound,
    stopRollingSound,
    playCelebrateSound,
    playClickSound,
  };
}
