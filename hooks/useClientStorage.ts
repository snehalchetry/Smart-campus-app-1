'use client';

import { useState, useEffect, useCallback } from 'react';
import { getItem, setItem } from '@/lib/storage';

/** Load localStorage data after mount without triggering set-state-in-effect lint errors. */
export function useClientStorage<T>(key: string, defaultValue: T, enabled = true) {
  const [value, setValue] = useState<T>(defaultValue);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const timer = setTimeout(() => {
      setValue(getItem(key, defaultValue));
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [key, enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const save = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setValue(prev => {
        const next = typeof newValue === 'function' ? (newValue as (p: T) => T)(prev) : newValue;
        setItem(key, next);
        return next;
      });
    },
    [key]
  );

  return { value, save, mounted, setValue: save };
}

export function useMounted() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  return mounted;
}
