import React, { useState, useMemo } from 'react';

export default function DataTable({ data = [], columns = [], sortable = true, onRowClick = null }) {
  const [sortConfig, setSortConfig] = useState(null);

  const sortedData = useMemo(() => {
    if (!sortConfig) return data;
    const { key, direction } = sortConfig;
    return [...data].sort((a, b) => {
      let va = a[key],
        vb = b[key];
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va == null) va = '';
      if (vb == null) vb = '';
      if (va < vb) return direction === 'asc' ? -1 : 1;
      if (va > vb) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const handleSort = col => {
    if (!sortable) return;
    setSortConfig(prev =>
      prev?.key === col && prev?.direction === 'asc'
        ? { key: col, direction: 'desc' }
        : { key: col, direction: 'asc' }
    );
  };

  return (
    <table className="results">
      <thead>
        <tr>
          {columns.map(col => (
            <th
              key={col.key}
              onClick={() => handleSort(col.key)}
              style={{
                cursor: sortable ? 'pointer' : 'default',
                textAlign: col.align || 'right',
                userSelect: 'none',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                {col.label}
                {sortable && sortConfig?.key === col.key && (
                  <span style={{ fontSize: 10 }}>{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                )}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedData.map((row, idx) => (
          <tr
            key={row.id ?? idx}
            onClick={() => onRowClick?.(row)}
            style={onRowClick ? { cursor: 'pointer' } : undefined}
          >
            {columns.map(col => (
              <td key={col.key} style={{ textAlign: col.align || 'right' }}>
                {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
