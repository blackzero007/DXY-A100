import { useSoundStore } from '@/store/useSoundStore';

export function useSound() {
  const soundEnabled = useSoundStore(state => state.soundEnabled);
  const toggleSound = useSoundStore(state => state.toggleSound);
  const playRollingSound = useSoundStore(state => state.playRollingSound);
  const stopRollingSound = useSoundStore(state => state.stopRollingSound);
  const playCelebrateSound = useSoundStore(state => state.playCelebrateSound);
  const playClickSound = useSoundStore(state => state.playClickSound);

  return {
    soundEnabled,
    toggleSound,
    playRollingSound,
    stopRollingSound,
    playCelebrateSound,
    playClickSound,
  };
}
