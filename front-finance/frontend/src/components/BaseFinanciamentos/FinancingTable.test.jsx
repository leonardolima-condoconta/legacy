import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import FinancingTable from './FinancingTable';

const ROWS = [
  {
    id: 1,
    condominio: 'Condo Alpha',
    cnpj: '11.222.333/0001-40',
    uf: 'SP',
    unidades: 60,
    parecer: 'Aprovado',
    possui_rg: 'S',
    inadimplente_condoconta: false,
    aprovado: '200000',
    inadimplencia_pct_3m: '2',
    created_at: null,
  },
  {
    id: 2,
    condominio: 'Condo Beta',
    cnpj: '99.888.777/0001-00',
    uf: 'RJ',
    unidades: 30,
    parecer: 'Reprovado',
    possui_rg: 'N',
    inadimplente_condoconta: true,
    aprovado: null,
    inadimplencia_pct_3m: '12',
    created_at: null,
  },
];

const defaultProps = {
  rows: ROWS,
  condMap: {},
  infoMap: {},
  sindMap: {},
  loading: false,
  sortCol: 'id',
  sortDir: 'desc',
  onToggleSort: vi.fn(),
  expandedId: null,
  onToggleExpand: vi.fn(),
};

describe('FinancingTable', () => {
  it('shows loading state when loading is true', () => {
    render(<FinancingTable {...defaultProps} loading={true} />);
    expect(screen.getByText(/Carregando base de dados/)).toBeInTheDocument();
  });

  it('does not show loading text when loading is false', () => {
    render(<FinancingTable {...defaultProps} />);
    expect(screen.queryByText(/Carregando base de dados/)).not.toBeInTheDocument();
  });

  it('renders a row for each data item', () => {
    render(<FinancingTable {...defaultProps} />);
    expect(screen.getByText('Condo Alpha')).toBeInTheDocument();
    expect(screen.getByText('Condo Beta')).toBeInTheDocument();
  });

  it('renders the CNPJ for each row', () => {
    render(<FinancingTable {...defaultProps} />);
    expect(screen.getByText('11.222.333/0001-40')).toBeInTheDocument();
  });

  it('calls onToggleExpand with row id when a row is clicked', () => {
    const onToggleExpand = vi.fn();
    render(<FinancingTable {...defaultProps} onToggleExpand={onToggleExpand} />);
    fireEvent.click(screen.getByText('Condo Alpha').closest('tr'));
    expect(onToggleExpand).toHaveBeenCalledWith(1);
  });

  it('calls onToggleSort with column key when a sort header is clicked', () => {
    const onToggleSort = vi.fn();
    render(<FinancingTable {...defaultProps} onToggleSort={onToggleSort} />);
    fireEvent.click(screen.getByText('Condomínio'));
    expect(onToggleSort).toHaveBeenCalledWith('condominio');
  });

  it('shows sort indicator (▼) on the active sort column in desc order', () => {
    render(<FinancingTable {...defaultProps} sortCol="id" sortDir="desc" />);
    expect(screen.getByText('▼')).toBeInTheDocument();
  });

  it('shows sort indicator (▲) on the active sort column in asc order', () => {
    render(<FinancingTable {...defaultProps} sortCol="id" sortDir="asc" />);
    expect(screen.getByText('▲')).toBeInTheDocument();
  });

  it('does not show DrillDown when expandedId is null', () => {
    render(<FinancingTable {...defaultProps} expandedId={null} />);
    expect(screen.queryByText('Informações Gerais')).not.toBeInTheDocument();
  });

  it('shows DrillDown for the expanded row', () => {
    render(<FinancingTable {...defaultProps} expandedId={1} />);
    expect(screen.getByText('Informações Gerais')).toBeInTheDocument();
  });

  it('only expands the matching row', () => {
    render(<FinancingTable {...defaultProps} expandedId={1} />);
    const sections = screen.getAllByText('Informações Gerais');
    expect(sections).toHaveLength(1);
  });

  it('renders em-dash for aprovado when value is null', () => {
    render(<FinancingTable {...defaultProps} />);
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });

  it('renders formatted BRL for aprovado when value is present', () => {
    render(<FinancingTable {...defaultProps} />);
    expect(screen.getByText(/200\.000/)).toBeInTheDocument();
  });

  it('renders an empty tbody when rows is empty', () => {
    const { container } = render(<FinancingTable {...defaultProps} rows={[]} />);
    const dataRows = container.querySelectorAll('tbody tr');
    expect(dataRows.length).toBe(0);
  });

  it('colours Serasa dot red when infoMap has a positive serasa_cnpj', () => {
    const infoMap = { 1: { serasa_cnpj: '5000', scr_cnpj: null, scr_cnpj_vencido: 0, saldo_total: 10000 } };
    const { container } = render(
      <FinancingTable {...defaultProps} rows={[ROWS[0]]} infoMap={infoMap} />
    );
    // Dot with red background (#dc2626) should appear for Serasa
    const redDots = Array.from(container.querySelectorAll('span[style]')).filter(el =>
      el.style.background === 'rgb(220, 38, 38)'
    );
    expect(redDots.length).toBeGreaterThan(0);
  });

  it('colours SCR dot red when scr_cnpj_vencido > 0', () => {
    const infoMap = { 1: { serasa_cnpj: null, scr_cnpj: null, scr_cnpj_vencido: 1000, saldo_total: 10000 } };
    const { container } = render(
      <FinancingTable {...defaultProps} rows={[ROWS[0]]} infoMap={infoMap} />
    );
    const redDots = Array.from(container.querySelectorAll('span[style]')).filter(el =>
      el.style.background === 'rgb(220, 38, 38)'
    );
    expect(redDots.length).toBeGreaterThan(0);
  });
});
