import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { usePagination } from './usePagination';

const ITEMS = Array.from({ length: 25 }, (_, i) => i + 1); // [1..25]

describe('usePagination', () => {
  it('starts on page 0', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    expect(result.current.page).toBe(0);
  });

  it('calculates totalPages correctly', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    expect(result.current.totalPages).toBe(3); // 25 items / 10 per page
  });

  it('returns the first page of items', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    expect(result.current.paged).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('goNext advances to page 1', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goNext());
    expect(result.current.page).toBe(1);
    expect(result.current.paged).toEqual([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  });

  it('goLast jumps to the last page', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goLast());
    expect(result.current.page).toBe(2);
    expect(result.current.paged).toEqual([21, 22, 23, 24, 25]);
  });

  it('goFirst returns to page 0 from any page', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goLast());
    act(() => result.current.goFirst());
    expect(result.current.page).toBe(0);
  });

  it('goPrev does not go below page 0', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goPrev());
    expect(result.current.page).toBe(0);
  });

  it('goNext does not go past the last page', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goLast());
    act(() => result.current.goNext());
    expect(result.current.page).toBe(2);
  });

  it('goTo navigates to a specific page', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goTo(2));
    expect(result.current.page).toBe(2);
  });

  it('goTo clamps out-of-range values', () => {
    const { result } = renderHook(() => usePagination(ITEMS, 10));
    act(() => result.current.goTo(99));
    expect(result.current.page).toBe(2);
    act(() => result.current.goTo(-5));
    expect(result.current.page).toBe(0);
  });

  it('resets to page 0 when items reference changes', () => {
    let items = ITEMS;
    const { result, rerender } = renderHook(() => usePagination(items, 10));
    act(() => result.current.goTo(2));
    expect(result.current.page).toBe(2);
    items = [...ITEMS, 26]; // new reference
    rerender();
    expect(result.current.page).toBe(0);
  });
});
