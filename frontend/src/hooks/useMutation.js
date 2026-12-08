import { useRef, useState } from "react";

export function useMutation() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const run = async (operation) => {
    if (lock.current) return undefined;
    lock.current = true;
    setPending(true);
    setError(null);
    try {
      return await operation();
    } catch (failure) {
      setError(failure);
      return undefined;
    } finally {
      lock.current = false;
      setPending(false);
    }
  };
  return { pending, error, run, clearError: () => setError(null) };
}
