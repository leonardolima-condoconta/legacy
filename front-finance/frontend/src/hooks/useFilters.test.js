import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useFilters } from './useFilters';

const ROWS = [
  { id: 1, condominio: 'Cond Alpha', cnpj: '11.111.111/0001-01', parecer: 'ELEGÍVEL' },
  { id: 2, condominio: 'Cond Beta', cnpj: '22.222.222/0002-02', parecer: 'INELEGÍVEL' },
  { id: 3, condominio: 'Vila Gama', cnpj: '33.333.333/0003-03', parecer: 'ELEGÍVEL' },
];

describe('useFilters', () => {
  it('returns all rows sorted by id desc by default', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    expect(result.current.filtered).toHaveLength(3);
    expect(result.current.filtered[0].id).toBe(3);
  });

  it('filters rows by search string', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    act(() => result.current.setSearch('alpha'));
    expect(result.current.filtered).toHaveLength(1);
    expect(result.current.filtered[0].id).toBe(1);
  });

  it('filters rows by parecer', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    act(() => result.current.setFilterParecer('ELEGÍVEL'));
    expect(result.current.filtered).toHaveLength(2);
    expect(result.current.filtered.every(r => r.parecer === 'ELEGÍVEL')).toBe(true);
  });

  it('clearFilters resets search and parecer', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    act(() => {
      result.current.setSearch('alpha');
      result.current.setFilterParecer('ELEGÍVEL');
    });
    act(() => result.current.clearFilters());
    expect(result.current.search).toBe('');
    expect(result.current.filterParecer).toBe('Todos');
    expect(result.current.filtered).toHaveLength(3);
  });

  it('hasActiveFilters is false by default', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it('hasActiveFilters is true when search is set', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    act(() => result.current.setSearch('x'));
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it('hasActiveFilters is true when parecer filter is set', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    act(() => result.current.setFilterParecer('ELEGÍVEL'));
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it('toggleSort changes sort column', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    expect(result.current.sortCol).toBe('id');
    act(() => result.current.toggleSort('condominio'));
    expect(result.current.sortCol).toBe('condominio');
    expect(result.current.sortDir).toBe('asc');
  });

  it('toggleSort flips direction on same column', () => {
    const { result } = renderHook(() => useFilters(ROWS));
    act(() => result.current.toggleSort('id'));
    expect(result.current.sortDir).toBe('asc');
    act(() => result.current.toggleSort('id'));
    expect(result.current.sortDir).toBe('desc');
  });
});
