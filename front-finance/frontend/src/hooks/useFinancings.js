import { useState, useEffect, useCallback } from 'react';
import { listFinanciamentos, deleteFinanciamento } from '../services/api/financiamentos';

export function useFinancings(params = {}) {
  const [data, setData] = useState({ items: [], total: 0, page: 1, size: 20 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listFinanciamentos(params);
      setData(result);
    } catch (e) {
      console.error('useFinancings error:', e);
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const remove = useCallback(async (id) => {
    await deleteFinanciamento(id);
    await fetchData();
  }, [fetchData]);

  return { rows: data.items, total: data.total, loading, error, refetch: fetchData, remove };
}
