import { useState, useEffect, useCallback } from 'react';

export const useFetch = (fetchFn, deps = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetchFn();
      setData(res.data);
      setError(null);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data?.error || err.message || err.toString();
      setError(typeof errMsg === 'object' ? JSON.stringify(errMsg) : errMsg);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch };
};

export const usePolling = (fetchFn, interval = 30000, deps = []) => {
  const result = useFetch(fetchFn, deps);
  useEffect(() => {
    const id = setInterval(result.refetch, interval);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interval]);
  return result;
};
