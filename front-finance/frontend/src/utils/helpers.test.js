import { describe, it, expect, vi } from 'vitest';
import { debounce, clamp, groupBy, omit, pick, filterAndSort, paginate } from './helpers';

describe('debounce', () => {
  it('calls the function after the delay', async () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 200);

    debounced('a');
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(200);
    expect(fn).toHaveBeenCalledWith('a');
    vi.useRealTimers();
  });

  it('only fires once when called multiple times within the delay', async () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 100);

    debounced(1);
    debounced(2);
    debounced(3);
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith(3);
    vi.useRealTimers();
  });
});

describe('clamp', () => {
  it('returns value when within range', () => expect(clamp(5, 1, 10)).toBe(5));
  it('returns min when below range', () => expect(clamp(-5, 0, 10)).toBe(0));
  it('returns max when above range', () => expect(clamp(20, 0, 10)).toBe(10));
  it('returns min when value equals min', () => expect(clamp(0, 0, 10)).toBe(0));
  it('returns max when value equals max', () => expect(clamp(10, 0, 10)).toBe(10));
});

describe('groupBy', () => {
  it('groups by a string key', () => {
    const data = [{ type: 'a' }, { type: 'b' }, { type: 'a' }];
    expect(groupBy(data, x => x.type)).toEqual({
      a: [{ type: 'a' }, { type: 'a' }],
      b: [{ type: 'b' }],
    });
  });

  it('returns empty object for empty array', () => {
    expect(groupBy([], x => x)).toEqual({});
  });

  it('handles single-item groups', () => {
    const result = groupBy([{ k: 1 }, { k: 2 }], x => x.k);
    expect(result[1]).toHaveLength(1);
    expect(result[2]).toHaveLength(1);
  });
});

describe('omit', () => {
  it('removes listed keys', () => {
    expect(omit({ a: 1, b: 2, c: 3 }, ['b', 'c'])).toEqual({ a: 1 });
  });

  it('does not mutate original object', () => {
    const obj = { a: 1, b: 2 };
    omit(obj, ['a']);
    expect(obj).toEqual({ a: 1, b: 2 });
  });

  it('returns full object when keys array is empty', () => {
    expect(omit({ a: 1 }, [])).toEqual({ a: 1 });
  });

  it('ignores keys that do not exist', () => {
    expect(omit({ a: 1 }, ['z'])).toEqual({ a: 1 });
  });
});

describe('pick', () => {
  it('picks only listed keys', () => {
    expect(pick({ a: 1, b: 2, c: 3 }, ['a', 'c'])).toEqual({ a: 1, c: 3 });
  });

  it('ignores keys not present in object', () => {
    expect(pick({ a: 1 }, ['a', 'z'])).toEqual({ a: 1 });
  });

  it('returns empty object when no keys match', () => {
    expect(pick({ a: 1 }, ['z'])).toEqual({});
  });

  it('does not mutate original object', () => {
    const obj = { a: 1, b: 2 };
    pick(obj, ['a']);
    expect(obj).toEqual({ a: 1, b: 2 });
  });
});

const ROWS = [
  { id: 1, condominio: 'Cond Alpha', cnpj: '11.111.111/0001-01', parecer: 'ELEGÍVEL' },
  { id: 2, condominio: 'Cond Beta', cnpj: '22.222.222/0002-02', parecer: 'INELEGÍVEL' },
  { id: 3, condominio: 'Vila Gama', cnpj: '33.333.333/0003-03', parecer: 'ELEGÍVEL' },
];

describe('filterAndSort', () => {
  it('returns all rows unsorted when no filters applied and default sort', () => {
    const result = filterAndSort(ROWS, {});
    expect(result).toHaveLength(3);
  });

  it('sorts by id desc by default', () => {
    const result = filterAndSort(ROWS, {});
    expect(result[0].id).toBe(3);
    expect(result[2].id).toBe(1);
  });

  it('sorts by id asc when sortDir is asc', () => {
    const result = filterAndSort(ROWS, { sortDir: 'asc', sortCol: 'id' });
    expect(result[0].id).toBe(1);
    expect(result[2].id).toBe(3);
  });

  it('filters by condominio name (case-insensitive)', () => {
    const result = filterAndSort(ROWS, { search: 'alpha' });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
  });

  it('filters by cnpj substring', () => {
    const result = filterAndSort(ROWS, { search: '22.222' });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(2);
  });

  it('filters by id string match', () => {
    const result = filterAndSort(ROWS, { search: '3' });
    expect(result.some(r => r.id === 3)).toBe(true);
  });

  it('filters by parecer', () => {
    const result = filterAndSort(ROWS, { filterParecer: 'ELEGÍVEL' });
    expect(result).toHaveLength(2);
    expect(result.every(r => r.parecer === 'ELEGÍVEL')).toBe(true);
  });

  it('combines search and parecer filter', () => {
    const result = filterAndSort(ROWS, { search: 'cond', filterParecer: 'ELEGÍVEL' });
    expect(result).toHaveLength(1);
    expect(result[0].condominio).toBe('Cond Alpha');
  });

  it('returns empty array when no rows match', () => {
    const result = filterAndSort(ROWS, { search: 'xyz' });
    expect(result).toHaveLength(0);
  });

  it('does not mutate the original rows array', () => {
    const copy = [...ROWS];
    filterAndSort(ROWS, { sortDir: 'asc', sortCol: 'id' });
    expect(ROWS).toEqual(copy);
  });

  it('sorts by string column alphabetically', () => {
    const result = filterAndSort(ROWS, { sortCol: 'condominio', sortDir: 'asc' });
    expect(result[0].condominio).toBe('Cond Alpha');
    expect(result[2].condominio).toBe('Vila Gama');
  });

  it('sorts rows with null column values without crashing (null treated as empty string)', () => {
    const rows = [
      { id: 1, condominio: null, cnpj: '', parecer: 'Todos' },
      { id: 2, condominio: 'Alpha', cnpj: '', parecer: 'Todos' },
    ];
    const result = filterAndSort(rows, { sortCol: 'condominio', sortDir: 'asc' });
    // null sorts before 'Alpha' when treated as ''
    expect(result[0].id).toBe(1);
    expect(result[1].id).toBe(2);
  });
});

const ITEMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

describe('paginate', () => {
  it('returns the first page slice', () => {
    const { paged } = paginate(ITEMS, 0, 3);
    expect(paged).toEqual([1, 2, 3]);
  });

  it('returns the second page slice', () => {
    const { paged } = paginate(ITEMS, 1, 3);
    expect(paged).toEqual([4, 5, 6]);
  });

  it('returns a partial last page', () => {
    const { paged } = paginate(ITEMS, 3, 3);
    expect(paged).toEqual([10]);
  });

  it('calculates totalPages correctly', () => {
    expect(paginate(ITEMS, 0, 3).totalPages).toBe(4);
    expect(paginate(ITEMS, 0, 5).totalPages).toBe(2);
    expect(paginate(ITEMS, 0, 10).totalPages).toBe(1);
  });

  it('clamps page below 0 to 0', () => {
    const { safePage, paged } = paginate(ITEMS, -1, 3);
    expect(safePage).toBe(0);
    expect(paged).toEqual([1, 2, 3]);
  });

  it('clamps page beyond last to last page', () => {
    const { safePage } = paginate(ITEMS, 99, 3);
    expect(safePage).toBe(3);
  });

  it('handles empty array without dividing by zero', () => {
    const { totalPages, paged } = paginate([], 0, 10);
    expect(totalPages).toBe(1);
    expect(paged).toEqual([]);
  });

  it('does not mutate original array', () => {
    const arr = [1, 2, 3];
    paginate(arr, 0, 2);
    expect(arr).toEqual([1, 2, 3]);
  });
});
