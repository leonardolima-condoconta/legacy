import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DataTable from './DataTable';

const COLUMNS = [
  { key: 'name', label: 'Name', align: 'left' },
  { key: 'age', label: 'Age' },
  { key: 'score', label: 'Score', render: v => `${v}pts` },
];

const DATA = [
  { id: 1, name: 'Alice', age: 30, score: 90 },
  { id: 2, name: 'Bob', age: 25, score: 70 },
  { id: 3, name: 'Carol', age: 35, score: 85 },
];

describe('DataTable', () => {
  it('renders column headers', () => {
    render(<DataTable data={DATA} columns={COLUMNS} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Age')).toBeInTheDocument();
    expect(screen.getByText('Score')).toBeInTheDocument();
  });

  it('renders all rows', () => {
    render(<DataTable data={DATA} columns={COLUMNS} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    expect(screen.getByText('Carol')).toBeInTheDocument();
  });

  it('applies custom render function', () => {
    render(<DataTable data={DATA} columns={COLUMNS} />);
    expect(screen.getByText('90pts')).toBeInTheDocument();
    expect(screen.getByText('70pts')).toBeInTheDocument();
  });

  it('shows em-dash for null values', () => {
    const data = [{ id: 1, name: null, age: 20, score: 0 }];
    render(<DataTable data={data} columns={COLUMNS} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('renders empty table without crashing', () => {
    const { container } = render(<DataTable data={[]} columns={COLUMNS} />);
    const rows = container.querySelectorAll('tbody tr');
    expect(rows.length).toBe(0);
  });

  it('sorts ascending when header clicked', () => {
    render(<DataTable data={DATA} columns={COLUMNS} sortable />);
    fireEvent.click(screen.getByText('Age'));
    const cells = screen.getAllByRole('cell');
    // First data row should now be Bob (age 25)
    expect(cells[0].textContent).toBe('Bob');
  });

  it('sorts descending on second click of same header', () => {
    render(<DataTable data={DATA} columns={COLUMNS} sortable />);
    fireEvent.click(screen.getByText('Age'));
    fireEvent.click(screen.getByText('Age'));
    const cells = screen.getAllByRole('cell');
    // First data row should now be Carol (age 35)
    expect(cells[0].textContent).toBe('Carol');
  });

  it('shows ascending ▲ indicator on first click', () => {
    render(<DataTable data={DATA} columns={COLUMNS} sortable />);
    fireEvent.click(screen.getByText('Age'));
    expect(screen.getByText('▲')).toBeInTheDocument();
  });

  it('shows descending ▼ indicator on second click of same column', () => {
    render(<DataTable data={DATA} columns={COLUMNS} sortable />);
    fireEvent.click(screen.getByText('Age'));
    fireEvent.click(screen.getByText('Age'));
    expect(screen.getByText('▼')).toBeInTheDocument();
  });

  it('calls onRowClick with the clicked row', () => {
    const handler = vi.fn();
    render(<DataTable data={DATA} columns={COLUMNS} onRowClick={handler} />);
    fireEvent.click(screen.getByText('Alice'));
    expect(handler).toHaveBeenCalledWith(DATA[0]);
  });

  it('does not sort when sortable is false', () => {
    render(<DataTable data={DATA} columns={COLUMNS} sortable={false} />);
    fireEvent.click(screen.getByText('Age'));
    const cells = screen.getAllByRole('cell');
    // Order should remain Alice, Bob, Carol (original)
    expect(cells[0].textContent).toBe('Alice');
  });

  it('passes full row as second argument to render function', () => {
    const columns = [
      { key: 'name', label: 'Name' },
      {
        key: 'score',
        label: 'Score',
        render: (val, row) => `${row.name}:${val}`,
      },
    ];
    render(<DataTable data={DATA} columns={columns} />);
    expect(screen.getByText('Alice:90')).toBeInTheDocument();
    expect(screen.getByText('Bob:70')).toBeInTheDocument();
  });
});
