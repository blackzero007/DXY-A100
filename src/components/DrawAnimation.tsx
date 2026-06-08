import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { useSound } from '@/hooks/useSound';
import type { AnimationSpeed } from './GroupSettings';

interface DrawAnimationProps {
  members: string[];
  groups: string[][];
  isDrawing: boolean;
  onComplete: () => void;
  animationSpeed?: AnimationSpeed;
}

export function DrawAnimation({ members, groups, isDrawing, onComplete, animationSpeed = 'medium' }: DrawAnimationProps) {
  const [currentName, setCurrentName] = useState('');
  const [revealedGroups, setRevealedGroups] = useState<string[][]>([]);
  const [phase, setPhase] = useState<'idle' | 'rolling' | 'revealing' | 'done'>('idle');
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const phaseRef = useRef(phase);
  const membersRef = useRef(members);
  const { playRollingSound, stopRollingSound, playCelebrateSound } = useSound();
  const startRevealRef = useRef<() => void>(() => {});
  const playCelebrateSoundRef = useRef(playCelebrateSound);
  const stopRollingSoundRef = useRef(stopRollingSound);
  const playRollingSoundRef = useRef(playRollingSound);

  const { rollDuration, revealInterval } = useMemo(() => {
    switch (animationSpeed) {
      case 'slow':
        return { rollDuration: 3000, revealInterval: 600 };
      case 'fast':
        return { rollDuration: 1000, revealInterval: 200 };
      case 'medium':
      default:
        return { rollDuration: 2000, revealInterval: 400 };
    }
  }, [animationSpeed]);

  const rollDurationRef = useRef(rollDuration);
  const revealIntervalRef = useRef(revealInterval);

  useEffect(() => {
    rollDurationRef.current = rollDuration;
  }, [rollDuration]);

  useEffect(() => {
    revealIntervalRef.current = revealInterval;
  }, [revealInterval]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    membersRef.current = members;
  }, [members]);

  useEffect(() => {
    playCelebrateSoundRef.current = playCelebrateSound;
  }, [playCelebrateSound]);

  useEffect(() => {
    stopRollingSoundRef.current = stopRollingSound;
  }, [stopRollingSound]);

  useEffect(() => {
    playRollingSoundRef.current = playRollingSound;
  }, [playRollingSound]);

  const revealGroup = useCallback((index: number) => {
    if (index >= groups.length) {
      setPhase('done');
      playCelebrateSoundRef.current();
      timeoutRef.current = window.setTimeout(() => {
        onComplete();
      }, 500);
      return;
    }

    timeoutRef.current = window.setTimeout(() => {
      setRevealedGroups(prev => [...prev, groups[index]]);
      revealGroup(index + 1);
    }, revealIntervalRef.current);
  }, [groups, onComplete]);

  const startReveal = useCallback(() => {
    setPhase('revealing');
    setCurrentName('');
    stopRollingSoundRef.current();
    revealGroup(0);
  }, [revealGroup]);

  useEffect(() => {
    startRevealRef.current = startReveal;
  }, [startReveal]);

  useEffect(() => {
    if (isDrawing && phaseRef.current === 'idle') {
      setPhase('rolling');
      setRevealedGroups([]);
      playRollingSoundRef.current();

      let index = 0;
      const duration = rollDurationRef.current;
      const interval = 50;
      const iterations = Math.floor(duration / interval);
      let count = 0;

      intervalRef.current = window.setInterval(() => {
        const currentMembers = membersRef.current;
        index = Math.floor(Math.random() * currentMembers.length);
        setCurrentName(currentMembers[index]);
        count++;

        if (count >= iterations) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          startRevealRef.current();
        }
      }, interval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [isDrawing]);

  useEffect(() => {
    if (!isDrawing && phase !== 'idle') {
      setPhase('idle');
      setRevealedGroups([]);
      setCurrentName('');
      stopRollingSound();
    }
  }, [isDrawing, phase, stopRollingSound]);

  if (!isDrawing && phase === 'idle') {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 max-w-lg w-full mx-4 animate-bounce-in transition-colors duration-300">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
            <Sparkles className="w-8 h-8 text-white" />
          </div>

          {phase === 'rolling' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">🎲 抽签中...</h3>
              <div className="h-20 flex items-center justify-center overflow-hidden">
                <div className="text-4xl font-bold bg-gradient-to-r from-primary-500 to-primary-600 bg-clip-text text-transparent">
                  {currentName}
                </div>
              </div>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-4">正在随机打乱顺序...</p>
            </div>
          )}

          {phase === 'revealing' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-6">🎉 分组结果</h3>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {revealedGroups.map((group, groupIndex) => (
                  <div
                    key={groupIndex}
                    className="bg-gradient-to-r from-primary-50 to-orange-50 dark:from-primary-900/30 dark:to-orange-900/30 rounded-xl p-4 border border-primary-100 dark:border-primary-800/30 animate-fade-in-up transition-colors duration-300"
                    style={{ animationDelay: `${groupIndex * 100}ms` }}
                  >
                    <div className="text-sm font-bold text-primary-600 dark:text-primary-400 mb-2">
                      第 {groupIndex + 1} 组
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.map((name, nameIndex) => (
                        <span
                          key={nameIndex}
                          className="px-3 py-1 bg-white dark:bg-gray-700/50 rounded-full text-sm text-gray-700 dark:text-gray-200 shadow-sm border border-gray-100 dark:border-gray-600/30 transition-colors duration-300"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === 'done' && (
            <div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">🎊 分组完成！</h3>
              <p className="text-gray-500 dark:text-gray-400">共 {groups.length} 组，{members.length} 人</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
