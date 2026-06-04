import { describe, it, expect } from 'vitest';
import { execToRows } from './queries';

describe('execToRows', () => {
  it('returns empty array when result is empty', () => {
    expect(execToRows([])).toEqual([]);
  });

  it('returns empty array when result[0] is undefined', () => {
    expect(execToRows([undefined])).toEqual([]);
  });

  it('maps columns and values into objects', () => {
    const result = [
      {
        columns: ['id', 'name', 'value'],
        values: [
          [1, 'alpha', 100],
          [2, 'beta', 200],
        ],
      },
    ];
    expect(execToRows(result)).toEqual([
      { id: 1, name: 'alpha', value: 100 },
      { id: 2, name: 'beta', value: 200 },
    ]);
  });

  it('handles a single row', () => {
    const result = [{ columns: ['id', 'label'], values: [[42, 'hello']] }];
    expect(execToRows(result)).toEqual([{ id: 42, label: 'hello' }]);
  });

  it('handles null values in rows', () => {
    const result = [{ columns: ['id', 'notes'], values: [[1, null]] }];
    expect(execToRows(result)).toEqual([{ id: 1, notes: null }]);
  });

  it('preserves numeric, string, and boolean column values', () => {
    const result = [{ columns: ['n', 's', 'b'], values: [[0, '', false]] }];
    expect(execToRows(result)).toEqual([{ n: 0, s: '', b: false }]);
  });
});
