import { useCallback, useEffect, useRef } from 'react';

export function useAudio() {
  const correctRef = useRef<HTMLAudioElement | null>(null);
  const wrongRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const correct = new Audio('/sounds/correct.mp3');
    correct.preload = 'auto';
    correct.volume = 0.05;
    correctRef.current = correct;

    const wrong = new Audio('/sounds/wrong.mp3');
    wrong.preload = 'auto';
    wrong.volume = 0.05;
    wrongRef.current = wrong;

    return () => {
      correct.pause();
      wrong.pause();
      correctRef.current = null;
      wrongRef.current = null;
    };
  }, []);

  const playSound = useCallback((base: HTMLAudioElement | null) => {
    if (!base) return;
    base.currentTime = 0;
    void base.play().catch(() => {
      // Ignore browser autoplay restrictions
    });
  }, []);

  const playCorrect = useCallback(() => {
    playSound(correctRef.current);
  }, [playSound]);

  const playWrong = useCallback(() => {
    playSound(wrongRef.current);
  }, [playSound]);

  return { playCorrect, playWrong };
}
