import { useState, useMemo } from 'react';
import { filterAndSort } from '../utils/helpers';

export function useFilters(rows) {
  const [search, setSearch] = useState('');
  const [filterParecer, setFilterParecer] = useState('Todos');
  const [sortCol, setSortCol] = useState('id');
  const [sortDir, setSortDir] = useState('desc');

  const filtered = useMemo(
    () => filterAndSort(rows, { search, filterParecer, sortCol, sortDir }),
    [rows, search, filterParecer, sortCol, sortDir]
  );

  const toggleSort = col => {
    if (sortCol === col) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortCol(col);
      setSortDir('asc');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilterParecer('Todos');
  };

  const hasActiveFilters = search !== '' || filterParecer !== 'Todos';

  return {
    search,
    setSearch,
    filterParecer,
    setFilterParecer,
    sortCol,
    sortDir,
    toggleSort,
    filtered,
    clearFilters,
    hasActiveFilters,
  };
}
