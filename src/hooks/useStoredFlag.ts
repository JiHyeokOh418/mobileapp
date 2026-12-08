import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

/**
 * 기기에 저장되는 켜짐/꺼짐 값 하나 (예: 마이룸 마음이 카드 접힘).
 * 불러오기 전에는 defaultValue 를 쓰고, 저장·불러오기에 실패해도 화면은 그대로 동작한다.
 */
export function useStoredFlag(key: string, defaultValue: boolean) {
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then((stored) => {
        if (!cancelled && stored !== null) setValue(stored === 'true');
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key]);

  const update = useCallback(
    (next: boolean) => {
      setValue(next);
      AsyncStorage.setItem(key, String(next)).catch(() => {});
    },
    [key],
  );

  return [value, update] as const;
}
