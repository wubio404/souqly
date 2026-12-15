import { useEffect, useRef } from 'react';

export default function useRefreshOnFocus(refreshFn, throttleMs = 1200) {
  const fnRef = useRef(refreshFn);
  const lastRef = useRef(0);

  useEffect(() => {
    fnRef.current = refreshFn;
  }, [refreshFn]);

  useEffect(() => {
    const trigger = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') return;
      const now = Date.now();
      if (now - lastRef.current < throttleMs) return;
      lastRef.current = now;
      fnRef.current?.();
    };

    window.addEventListener('focus', trigger);
    document.addEventListener('visibilitychange', trigger);
    return () => {
      window.removeEventListener('focus', trigger);
      document.removeEventListener('visibilitychange', trigger);
    };
  }, [throttleMs]);
}
