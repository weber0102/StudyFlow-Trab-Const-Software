import { useCallback, useEffect, useRef, useState } from "react";

export function useResource(loader, enabled = true, initialValue = null) {
  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const sequence = useRef(0);
  const reload = useCallback(
    async (signal) => {
      const current = ++sequence.current;
      setLoading(true);
      setError(null);
      try {
        const result = await loader(signal);
        if (current === sequence.current) setData(result);
        return result;
      } catch (failure) {
        if (!signal?.aborted && current === sequence.current) setError(failure);
        return undefined;
      } finally {
        if (current === sequence.current) setLoading(false);
      }
    },
    [loader],
  );
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    reload(controller.signal);
    return () => {
      ++sequence.current;
      controller.abort();
    };
  }, [enabled, reload]);
  const update = useCallback((next) => {
    ++sequence.current;
    setLoading(false);
    setData(next);
  }, []);
  return { data, loading, error, reload: () => reload(), update };
}
