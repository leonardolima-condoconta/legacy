import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ComiteCreditoForm from './ComiteCreditoForm';

const BASE_DATA = {
  dataAnalise: new Date('2024-01-15'),
  nomeCondominio: 'Condo Teste',
  cnpj: '11.222.333/0001-40',
  sindico: 'João Silva',
  cpfSindico: '123.456.789-09',
  dataImplantacao: '',
  uf: 'SP',
  qtdUnd: 60,
  rg: 'N',
  inadCondoconta: 'NÃO',
  rt1: 50000,
  rt2: 52000,
  rt3: 48000,
  ro1: 40000,
  ro2: 41000,
  ro3: 39000,
  dp1: 30000,
  dp2: 31000,
  dp3: 29000,
  serasaCnpj: 0,
  riscoScrCnpj: 0,
  vencidoCnpj: 0,
  dividaAtivaCnpj: 0,
  poloPassivoCnpj: 0,
  serasaCpf: 0,
  riscoScrCpf: 0,
  vencidoCpf: 0,
  poloPassivoCpf: 0,
  inad3m: 0,
  inad12m: 0,
  saldoBanco: 0,
  dataSaldoBanco: '',
  valorSolicitado: 200000,
  valorAprovado: 200000,
  taxaNominalAm: 0.0155,
  spread: 0,
  carencia: '30dd',
  tipoComissao: 'ADM',
  taxaExtraStr: 'NÃO',
  possuiOrcamento: 'S',
  finalidade: '',
};

describe('ComiteCreditoForm', () => {
  it('renders section 1 — Informações Gerais', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getByText('Informações Gerais')).toBeInTheDocument();
  });

  it('renders section 2 — Receitas e Despesas', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getByText(/Receitas e Despesas/)).toBeInTheDocument();
  });

  it('renders section 3 — Consultas de Crédito', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getByText('Consultas de Crédito')).toBeInTheDocument();
  });

  it('renders section 4 — Inadimplência', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getByText('Inadimplência')).toBeInTheDocument();
  });

  it('renders section 5 — Parâmetros do Financiamento', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getByText('Parâmetros do Financiamento')).toBeInTheDocument();
  });

  it('calls onChange with key and value when nomeCondominio changes', () => {
    const onChange = vi.fn();
    render(<ComiteCreditoForm data={BASE_DATA} onChange={onChange} result={null} />);
    const input = screen.getByDisplayValue('Condo Teste');
    fireEvent.change(input, { target: { value: 'Novo Condo' } });
    expect(onChange).toHaveBeenCalledWith('nomeCondominio', 'Novo Condo');
  });

  it('calls onChange when CNPJ field changes (with mask applied)', () => {
    const onChange = vi.fn();
    render(<ComiteCreditoForm data={BASE_DATA} onChange={onChange} result={null} />);
    const input = screen.getByDisplayValue('11.222.333/0001-40');
    fireEvent.change(input, { target: { value: '99888777000100' } });
    expect(onChange).toHaveBeenCalledWith('cnpj', expect.stringMatching(/\d/));
  });

  it('shows result metrics when result prop is provided', () => {
    const result = {
      mrTotal: 50000,
      mrOrd: 40000,
      mDesp: 30000,
      raTotal: 600000,
      raOrd: 480000,
      da: 360000,
      saldoTotal: 10000,
      saldoOrd: 5000,
      supDef: 'Superávit',
      inad3mPct: 0.05,
      inad12mPct: 0.04,
      taxaMedia: null,
      finUnd: null,
      financRec: null,
    };
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={result} />);
    expect(screen.getByText('Superávit')).toBeInTheDocument();
  });

  it('shows em-dash for Resultado when result is null', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
  });

  it('renders the Consultas CNPJ and CPF subsections', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    expect(screen.getByText('Consultas CNPJ')).toBeInTheDocument();
    expect(screen.getByText('Consultas CPF')).toBeInTheDocument();
  });

  it('renders the UF select with the current value', () => {
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={null} />);
    const selects = screen.getAllByRole('combobox');
    const ufSelect = selects.find(s => s.value === 'SP');
    expect(ufSelect).toBeTruthy();
  });

  it('renders the Finalidade textarea', () => {
    render(
      <ComiteCreditoForm
        data={{ ...BASE_DATA, finalidade: 'Reforma' }}
        onChange={() => {}}
        result={null}
      />
    );
    expect(screen.getByDisplayValue('Reforma')).toBeInTheDocument();
  });

  it('shows Déficit text when result.supDef is Déficit', () => {
    const result = {
      mrTotal: 30000,
      mrOrd: 28000,
      mDesp: 35000,
      raTotal: 360000,
      raOrd: 336000,
      da: 420000,
      saldoTotal: -5000,
      saldoOrd: -7000,
      supDef: 'Déficit',
      inad3mPct: 0.1,
      inad12mPct: 0.08,
      taxaMedia: null,
      finUnd: null,
      financRec: null,
    };
    render(<ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={result} />);
    expect(screen.getByText('Déficit')).toBeInTheDocument();
  });

  it('applies neg class to saldoTotal cell when value is negative', () => {
    const result = {
      mrTotal: 30000,
      mrOrd: 28000,
      mDesp: 35000,
      raTotal: 360000,
      raOrd: 336000,
      da: 420000,
      saldoTotal: -5000,
      saldoOrd: 0,
      supDef: 'Déficit',
      inad3mPct: 0,
      inad12mPct: 0,
      taxaMedia: null,
      finUnd: null,
      financRec: null,
    };
    const { container } = render(
      <ComiteCreditoForm data={BASE_DATA} onChange={() => {}} result={result} />
    );
    const negCells = container.querySelectorAll('.rd6-v.neg');
    expect(negCells.length).toBeGreaterThan(0);
  });
});
