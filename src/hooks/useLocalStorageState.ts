import {useEffect, useState} from 'react';

export function useLocalStorageState<T>(
  key: string,
  defaultValue: T,
  merge?: (stored: Partial<T>, fallback: T) => T
): [T, React.Dispatch<React.SetStateAction<T>>, () => void] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return defaultValue;
      const parsed = JSON.parse(raw) as Partial<T>;
      if (merge) {
        return merge(parsed, defaultValue);
      }
      return {...defaultValue, ...parsed};
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [key, state]);

  const reset = () => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
    setState(defaultValue);
  };

  return [state, setState, reset];
}
