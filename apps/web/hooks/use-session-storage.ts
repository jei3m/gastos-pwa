import { useCallback, useState } from 'react';

export function useSessionStorage<T>(
  key: string,
  initialValue: T | (() => T)
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    const getInitialValue = () =>
      initialValue instanceof Function
        ? initialValue()
        : initialValue;

    try {
      const item = window.sessionStorage.getItem(key);
      return item === null
        ? getInitialValue()
        : (JSON.parse(item) as T);
    } catch (error) {
      console.error(error);
      return getInitialValue();
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      const nextValue =
        value instanceof Function
          ? value(storedValue)
          : value;

      setStoredValue(nextValue);

      try {
        window.sessionStorage.setItem(
          key,
          JSON.stringify(nextValue)
        );
      } catch (error) {
        console.error(error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue];
}

export default useSessionStorage;
