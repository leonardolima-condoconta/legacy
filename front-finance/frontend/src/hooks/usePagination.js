import { useState, useEffect, useMemo } from 'react';
import { paginate } from '../utils/helpers';

export function usePagination(items, pageSize = 20) {
  const [page, setPage] = useState(0);

  useEffect(() => {
    setPage(0);
  }, [items]);

  const { paged, totalPages } = useMemo(
    () => paginate(items, page, pageSize),
    [items, page, pageSize]
  );

  const goFirst = () => setPage(0);
  const goPrev = () => setPage(p => Math.max(0, p - 1));
  const goNext = () => setPage(p => Math.min(totalPages - 1, p + 1));
  const goLast = () => setPage(totalPages - 1);
  const goTo = p => setPage(Math.max(0, Math.min(totalPages - 1, p)));

  return { page, totalPages, paged, goFirst, goPrev, goNext, goLast, goTo };
}
