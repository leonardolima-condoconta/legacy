import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SearchFilters from './SearchFilters';

const defaultProps = {
  search: '',
  onSearch: vi.fn(),
  parecer: 'Todos',
  onParecer: vi.fn(),
  onClear: vi.fn(),
  hasActive: false,
  resultCount: 10,
};

describe('SearchFilters', () => {
  it('renders a search input with the correct placeholder', () => {
    render(<SearchFilters {...defaultProps} />);
    expect(screen.getByPlaceholderText('Buscar por CNPJ, nome ou Nº')).toBeInTheDocument();
  });

  it('renders the parecer select', () => {
    render(<SearchFilters {...defaultProps} />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('renders all PARECERES as options in the select', () => {
    render(<SearchFilters {...defaultProps} />);
    expect(screen.getByRole('option', { name: 'Todos' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Aprovado' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Reprovado' })).toBeInTheDocument();
  });

  it('shows the current parecer as selected value', () => {
    render(<SearchFilters {...defaultProps} parecer="Aprovado" />);
    expect(screen.getByRole('combobox')).toHaveValue('Aprovado');
  });

  it('calls onParecer when select changes', () => {
    const onParecer = vi.fn();
    render(<SearchFilters {...defaultProps} onParecer={onParecer} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'Reprovado' } });
    expect(onParecer).toHaveBeenCalledWith('Reprovado');
  });

  it('updates local search input immediately on change', () => {
    render(<SearchFilters {...defaultProps} />);
    const input = screen.getByPlaceholderText('Buscar por CNPJ, nome ou Nº');
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(input).toHaveValue('abc');
  });

  it('calls onSearch (debounced) when input changes', () => {
    vi.useFakeTimers();
    const onSearch = vi.fn();
    render(<SearchFilters {...defaultProps} onSearch={onSearch} />);
    const input = screen.getByPlaceholderText('Buscar por CNPJ, nome ou Nº');
    fireEvent.change(input, { target: { value: 'test' } });
    act(() => vi.advanceTimersByTime(350));
    expect(onSearch).toHaveBeenCalledWith('test');
    vi.useRealTimers();
  });

  it('does not show clear button when hasActive is false', () => {
    render(<SearchFilters {...defaultProps} hasActive={false} />);
    expect(screen.queryByText('✕ Limpar')).not.toBeInTheDocument();
  });

  it('shows clear button when hasActive is true', () => {
    render(<SearchFilters {...defaultProps} hasActive={true} />);
    expect(screen.getByText('✕ Limpar')).toBeInTheDocument();
  });

  it('calls onClear and resets search when clear button is clicked', () => {
    const onClear = vi.fn();
    render(<SearchFilters {...defaultProps} hasActive={true} onClear={onClear} />);
    const input = screen.getByPlaceholderText('Buscar por CNPJ, nome ou Nº');
    fireEvent.change(input, { target: { value: 'something' } });
    fireEvent.click(screen.getByText('✕ Limpar'));
    expect(onClear).toHaveBeenCalled();
    expect(input).toHaveValue('');
  });

  it('displays the result count', () => {
    render(<SearchFilters {...defaultProps} resultCount={5} />);
    expect(screen.getByText('5 resultados')).toBeInTheDocument();
  });

  it('uses singular "resultado" when count is 1', () => {
    render(<SearchFilters {...defaultProps} resultCount={1} />);
    expect(screen.getByText('1 resultado')).toBeInTheDocument();
  });

  it('shows 0 resultados when count is 0', () => {
    render(<SearchFilters {...defaultProps} resultCount={0} />);
    expect(screen.getByText('0 resultados')).toBeInTheDocument();
  });
});
