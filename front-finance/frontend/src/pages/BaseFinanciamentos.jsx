import React, { useState } from 'react';
import { Sidebar, Topbar, Pagination } from '../components/Shared';
import { SearchFilters, FinancingTable } from '../components/BaseFinanciamentos';
import { useFinancings } from '../hooks/useFinancings';
import { useFilters } from '../hooks/useFilters';
import { usePagination } from '../hooks/usePagination';

const PAGE_SIZE = 20;

export default function BaseFinanciamentos() {
  const { rows, condMap, infoMap, sindMap, loading } = useFinancings();

  const {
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
  } = useFilters(rows);

  const { page, totalPages, paged, goFirst, goPrev, goNext, goLast, goTo } = usePagination(
    filtered,
    PAGE_SIZE
  );

  const [expandedId, setExpandedId] = useState(null);
  const handleToggleExpand = id => setExpandedId(prev => (prev === id ? null : id));

  return (
    <div className="app">
      <Sidebar activePage="base" />
      <div className="main">
        <Topbar />
        <div className="page">
          <div className="page-header">
            <h1 className="page-title">Base de Financiamentos</h1>
            <p className="page-sub">
              Acompanhe todas as análises de crédito realizadas — {rows.length} registros
            </p>
          </div>

          <SearchFilters
            search={search}
            onSearch={setSearch}
            parecer={filterParecer}
            onParecer={setFilterParecer}
            onClear={clearFilters}
            hasActive={hasActiveFilters}
            resultCount={filtered.length}
          />

          <FinancingTable
            rows={paged}
            condMap={condMap}
            infoMap={infoMap}
            sindMap={sindMap}
            loading={loading}
            sortCol={sortCol}
            sortDir={sortDir}
            onToggleSort={toggleSort}
            expandedId={expandedId}
            onToggleExpand={handleToggleExpand}
          />

          <Pagination
            page={page}
            totalPages={totalPages}
            itemCount={filtered.length}
            pageSize={PAGE_SIZE}
            onFirst={goFirst}
            onPrev={goPrev}
            onNext={goNext}
            onLast={goLast}
            onPage={goTo}
          />
        </div>
      </div>
    </div>
  );
}
