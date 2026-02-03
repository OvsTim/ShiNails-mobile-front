import { useState, useCallback, useEffect } from 'react';

const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const DEFAULT_SECONDS = 60;

export const useTimeout = (initialSeconds = DEFAULT_SECONDS) => {
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);

  const stop = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setSecondsRemaining(initialSeconds);
  }, [initialSeconds]);

  const start = useCallback(() => {
    setSecondsRemaining(prev => (prev > 0 ? prev : initialSeconds));
    setIsRunning(true);
  }, [initialSeconds]);

  useEffect(() => {
    if (!isRunning || secondsRemaining <= 0) return;
    const id = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning, secondsRemaining]);

  const timeString = formatTime(secondsRemaining);

  return { timeString, secondsRemaining, isRunning, start, stop, reset };
};
