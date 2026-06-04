import React, { useState, useCallback } from 'react';
import { PARECERES } from '../../utils/constants';
import { debounce } from '../../utils/helpers';

const SearchIcon = () => (
  <svg
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export default function SearchFilters({
  search,
  onSearch,
  parecer,
  onParecer,
  onClear,
  hasActive,
  resultCount,
}) {
  const [localSearch, setLocalSearch] = useState(search);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(debounce(onSearch, 300), [onSearch]);

  const handleSearchChange = e => {
    setLocalSearch(e.target.value);
    debouncedSearch(e.target.value);
  };

  const handleClear = () => {
    setLocalSearch('');
    onClear();
  };

  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 16, alignItems: 'center' }}>
      <div style={{ position: 'relative', flex: 1, maxWidth: 400 }}>
        <span
          style={{
            position: 'absolute',
            left: 10,
            top: '50%',
            transform: 'translateY(-50%)',
            opacity: 0.4,
          }}
        >
          <SearchIcon />
        </span>
        <input
          type="text"
          placeholder="Buscar por CNPJ, nome ou Nº"
          value={localSearch}
          onChange={handleSearchChange}
          style={{
            width: '100%',
            height: 36,
            paddingLeft: 32,
            border: '1px solid var(--border-strong)',
            borderRadius: 6,
            fontSize: 13,
            fontFamily: 'inherit',
          }}
        />
      </div>
      <select
        value={parecer}
        onChange={e => onParecer(e.target.value)}
        style={{
          height: 36,
          border: '1px solid var(--border-strong)',
          borderRadius: 6,
          fontSize: 13,
          padding: '0 10px',
          fontFamily: 'inherit',
          minWidth: 160,
        }}
      >
        {PARECERES.map(p => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      {hasActive && (
        <button
          onClick={handleClear}
          style={{
            height: 36,
            border: '1px solid var(--border-strong)',
            borderRadius: 6,
            fontSize: 12,
            padding: '0 12px',
            fontFamily: 'inherit',
            cursor: 'pointer',
            background: '#fff',
            color: 'var(--red)',
          }}
        >
          ✕ Limpar
        </button>
      )}
      <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-3)' }}>
        {resultCount} resultado{resultCount !== 1 ? 's' : ''}
      </span>
    </div>
  );
}
