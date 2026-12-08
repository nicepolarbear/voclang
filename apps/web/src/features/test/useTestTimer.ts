import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch, type SafeUser } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function useTestTimer(active: boolean) {
  const { isAuthenticated, updateUser } = useAuth();
  const [isAfk, setIsAfk] = useState(false);

  const isAfkRef = useRef(false);
  const accumulatedMsRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const flushingRef = useRef(false);

  const syncElapsed = useCallback(() => {
    if (lastTickRef.current === null) return;
    const now = Date.now();
    if (!isAfkRef.current && document.visibilityState === 'visible') {
      accumulatedMsRef.current += Math.max(0, now - lastTickRef.current);
    }
    lastTickRef.current = now;
  }, []);

  const resetAfk = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  const resumeFromAfk = useCallback(() => {
    lastActivityRef.current = Date.now();
    lastTickRef.current = Date.now();
    isAfkRef.current = false;
    setIsAfk(false);
  }, []);

  const flushTime = useCallback(async () => {
    if (flushingRef.current) return;
    syncElapsed();
    const seconds = Math.floor(accumulatedMsRef.current / 1000);
    if (seconds <= 0 || !isAuthenticated) {
      if (!isAuthenticated) {
        accumulatedMsRef.current = 0;
      }
      return;
    }

    const sentMs = seconds * 1000;
    flushingRef.current = true;
    accumulatedMsRef.current -= sentMs;
    try {
      const updatedUser = await apiFetch<SafeUser>('/stats/time', {
        method: 'POST',
        body: JSON.stringify({
          timeToAdd: seconds,
          clientDate: formatLocalDate(new Date()),
        }),
      });
      updateUser(updatedUser);
    } catch {
      // Restore unsent milliseconds so time isn't lost on transient failures
      accumulatedMsRef.current += sentMs;
    } finally {
      flushingRef.current = false;
    }
  }, [isAuthenticated, syncElapsed, updateUser]);

  const flushRef = useRef(flushTime);
  flushRef.current = flushTime;

  useEffect(() => {
    if (!active) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();
    lastActivityRef.current = Date.now();

    const interval = window.setInterval(() => {
      syncElapsed();
      if (!isAfkRef.current && Date.now() - lastActivityRef.current >= 60_000) {
        isAfkRef.current = true;
        setIsAfk(true);
      }
    }, 1000);

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        syncElapsed();
        void flushRef.current();
      } else {
        lastTickRef.current = Date.now();
        lastActivityRef.current = Date.now();
      }
    };

    const onPageHide = () => {
      void flushRef.current();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
      void flushRef.current();
    };
  }, [active, syncElapsed]);

  return { isAfk, resetAfk, resumeFromAfk, flushTime };
}
