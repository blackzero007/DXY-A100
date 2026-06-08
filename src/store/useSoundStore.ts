import { create } from 'zustand';
import { soundManager } from '@/utils/soundManager';

const SOUND_STORAGE_KEY = 'sound_enabled';

interface SoundState {
  soundEnabled: boolean;
  toggleSound: () => void;
  playRollingSound: () => void;
  stopRollingSound: () => void;
  playCelebrateSound: () => void;
  playClickSound: () => void;
}

const getInitialSoundEnabled = (): boolean => {
  try {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY);
    return saved !== null ? saved === 'true' : true;
  } catch {
    return true;
  }
};

export const useSoundStore = create<SoundState>((set, get) => ({
  soundEnabled: getInitialSoundEnabled(),

  toggleSound: () => {
    set(state => {
      const newValue = !state.soundEnabled;
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(newValue));
      } catch {
        // ignore storage errors
      }
      if (newValue) {
        soundManager.playClickSound();
      }
      return { soundEnabled: newValue };
    });
  },

  playRollingSound: () => {
    if (get().soundEnabled) {
      soundManager.playRollingSound();
    }
  },

  stopRollingSound: () => {
    soundManager.stopRollingSound();
  },

  playCelebrateSound: () => {
    if (get().soundEnabled) {
      soundManager.playCelebrateSound();
    }
  },

  playClickSound: () => {
    if (get().soundEnabled) {
      soundManager.playClickSound();
    }
  },
}));
