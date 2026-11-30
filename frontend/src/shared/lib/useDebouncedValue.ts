import { useEffect, useState } from "react";

/**
 * Возвращает значение, которое обновляется только после паузы во вводе.
 *
 * @param value текущее (часто меняющееся) значение
 * @param delayMs пауза в миллисекундах
 * @returns значение, «отстающее» от входного на `delayMs`
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebounced(value), delayMs);

    return () => clearTimeout(timerId);
  }, [value, delayMs]);

  return debounced;
}
