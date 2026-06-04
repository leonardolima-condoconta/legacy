import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import DrillDown from './DrillDown';

const BASE_ROW = {
  id: 1,
  condominio: 'Condomínio Teste',
  cnpj: '12.345.678/0001-00',
  uf: 'SP',
  unidades: 60,
  possui_rg: 'S',
  inadimplente_condoconta: false,
  taxa_media: null,
  finalidade: 'Reforma',
  solicitado: '200000',
  aprovado: '180000',
  declinado: null,
  carencia: 30,
  financiamento_receita: '2.5',
  parecer_credito: null,
  receita_ordinaria_media: '40000',
  despesas_media: '30000',
  inadimplencia_abs_3m: '2000',
  inadimplencia_abs_12m: '8000',
  implantacao_condominio: null,
  created_at: null,
};

const BASE_INFO = {
  financiamento_id: 1,
  serasa_cnpj: null,
  scr_cnpj: null,
  scr_cnpj_vencido: 0,
  divida_ativa_risco: null,
  vadu_cnpj_polo_passivo: null,
  saldo_total: 10000,
  saldo_ordinarias: 5000,
};

const BASE_SIND = {
  financiamento_id: 1,
  nome: 'João Silva',
  cpf: '123.456.789-00',
  serasa_cpf: null,
  scr_cpf: null,
  scr_cpf_vencido: 0,
  vadu_cpf_polo_passivo: null,
  rfb_sindico: 'Regular',
  endividamento_receita: 0.2,
};

describe('DrillDown', () => {
  it('renders the general info section', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Informações Gerais')).toBeInTheDocument();
  });

  it('renders condominio name', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Condomínio Teste')).toBeInTheDocument();
  });

  it('renders UF', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('SP')).toBeInTheDocument();
  });

  it('does not render parecer_credito section when it is null', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.queryByText('Parecer de Crédito')).not.toBeInTheDocument();
  });

  it('renders parecer_credito section when present', () => {
    const row = { ...BASE_ROW, parecer_credito: 'Aprovado com restrições.' };
    render(<DrillDown row={row} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Parecer de Crédito')).toBeInTheDocument();
    expect(screen.getByText('Aprovado com restrições.')).toBeInTheDocument();
  });

  it('renders compliance CNPJ section', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Compliance CNPJ')).toBeInTheDocument();
  });

  it('renders sindico name in compliance CPF section header', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText(/João Silva/)).toBeInTheDocument();
  });

  it('renders em-dash in CPF header when sind is null', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={null} />);
    expect(screen.getByText(/Compliance CPF — —/)).toBeInTheDocument();
  });

  it('renders receitas e despesas section', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Receitas e Despesas')).toBeInTheDocument();
  });

  it('does not render condições table when cond is null', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.queryByText('Condições por Prazo')).not.toBeInTheDocument();
  });

  it('renders condições table when cond is provided', () => {
    const cond = {
      financiamento_id: 1,
      pmt_12: 9000,
      cet_12x: 0.02,
      pmt_receita_12: 0.22,
      valor_financiado_12: 108000,
      pmt_24: 5000,
      cet_24x: 0.02,
      pmt_receita_24: 0.12,
      valor_financiado_24: 120000,
      pmt_36: 3500,
      cet_36x: 0.02,
      pmt_receita_36: 0.09,
      valor_financiado_36: 126000,
      pmt_48: 2800,
      cet_48x: 0.02,
      pmt_receita_48: 0.07,
      valor_financiado_48: 134400,
      pmt_60: 2400,
      cet_60x: 0.02,
      pmt_receita_60: 0.06,
      valor_financiado_60: 144000,
    };
    render(<DrillDown row={BASE_ROW} cond={cond} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Condições por Prazo')).toBeInTheDocument();
    expect(screen.getByText('12m')).toBeInTheDocument();
    expect(screen.getByText('60m')).toBeInTheDocument();
  });

  it('renders Financiamento/Receita with x suffix', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('2.5x')).toBeInTheDocument();
  });

  it('renders em-dash for Financiamento/Receita when missing', () => {
    const row = { ...BASE_ROW, financiamento_receita: null };
    render(<DrillDown row={row} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    const emDashes = screen.getAllByText('—');
    expect(emDashes.length).toBeGreaterThan(0);
  });

  it('renders SIM for inadimplente_condoconta when true', () => {
    const row = { ...BASE_ROW, inadimplente_condoconta: true };
    render(<DrillDown row={row} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('SIM')).toBeInTheDocument();
  });

  it('renders NÃO for inadimplente_condoconta when false', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('NÃO')).toBeInTheDocument();
  });

  it('renders Declinado row when declinado > 0', () => {
    const row = { ...BASE_ROW, declinado: '50000' };
    render(<DrillDown row={row} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText('Declinado')).toBeInTheDocument();
  });

  it('does not render Declinado row when declinado is null', () => {
    render(<DrillDown row={BASE_ROW} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.queryByText('Declinado')).not.toBeInTheDocument();
  });

  it('renders formatted taxa_media when present', () => {
    const row = { ...BASE_ROW, taxa_media: '1500' };
    render(<DrillDown row={row} cond={null} info={BASE_INFO} sind={BASE_SIND} />);
    expect(screen.getByText(/1\.500/)).toBeInTheDocument();
  });
});
