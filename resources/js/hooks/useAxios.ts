import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface UseAxiosResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

const useAxios = <T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[]
): UseAxiosResult<T> => {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  const reload = useCallback(() => {
    setReloadCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    fetcher(controller.signal)
      .then((result) => {
        setData(result);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (axios.isCancel(err)) return;

        const message = err instanceof Error ? err.message : 'Erro desconhecido.';
        setError(message);
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadCount, ...deps]);

  return { data, isLoading, error, reload };
};

export default useAxios;
